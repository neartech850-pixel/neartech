-- Visitors identify by name; email updates require an explicit, verified opt-in.
alter table public.neartech_ai_customer_conversations
  add column email_opt_in_at timestamptz,
  add column email_verified_at timestamptz,
  add column email_notifications_enabled boolean not null default false,
  add column email_revision bigint not null default 0;

create table nearchat_private.email_challenges (
  conversation_id uuid primary key references public.neartech_ai_customer_conversations(id) on delete cascade,
  request_id uuid not null,
  email text not null,
  code_hash text not null check(char_length(code_hash)=64),
  requested_at timestamptz not null default clock_timestamp(),
  expires_at timestamptz not null,
  sent_at timestamptz,
  attempts integer not null default 0
);
create table nearchat_private.email_outbox (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.neartech_ai_customer_conversations(id) on delete cascade,
  message_id uuid references public.neartech_ai_customer_messages(id) on delete cascade,
  kind text not null check(kind in ('subscribed','reply')),
  recipient text not null,
  email_revision bigint not null,
  state text not null default 'pending' check(state in ('pending','running','sent','cancelled','failed')),
  attempts integer not null default 0,
  run_token uuid,
  lease_expires_at timestamptz,
  next_attempt_at timestamptz not null default clock_timestamp(),
  created_at timestamptz not null default clock_timestamp(),
  sent_at timestamptz
);
create unique index nearchat_email_reply_once on nearchat_private.email_outbox(message_id,email_revision) where message_id is not null;
create unique index nearchat_email_subscribed_once on nearchat_private.email_outbox(conversation_id,email_revision) where kind='subscribed';
create index nearchat_email_pending on nearchat_private.email_outbox(state,next_attempt_at);
revoke all on nearchat_private.email_challenges, nearchat_private.email_outbox from public, anon, authenticated;

create or replace function nearchat_private.snapshot(p_id uuid, p_after bigint default null, p_before bigint default null, p_admin uuid default null)
returns jsonb language plpgsql set search_path = '' as $$
declare c jsonb; msgs jsonb; oldest bigint; latest bigint; job record;
begin
  select jsonb_build_object('id', x.id, 'guest_name', x.guest_name, 'guest_email', x.guest_email,
    'email_notifications_enabled', x.email_notifications_enabled, 'email_verified_at', x.email_verified_at, 'email_revision', x.email_revision,
    'email_pending', exists(select 1 from nearchat_private.email_challenges e where e.conversation_id=x.id and e.sent_at is not null and e.expires_at>clock_timestamp()),
    'pending_email', (select e.email from nearchat_private.email_challenges e where e.conversation_id=x.id and e.sent_at is not null and e.expires_at>clock_timestamp()),
    'profile_complete', x.guest_identified_at is not null and char_length(x.guest_name) >= 2, 'guest_identified_at', x.guest_identified_at, 'status', x.status,
    'assigned_admin_id', x.assigned_admin_id, 'assigned_admin_name', a.display_name,
    'claim_version', x.claim_version, 'control_version', x.control_version, 'lease_expires_at', x.lease_expires_at,
    'created_at', x.created_at, 'closed_at', x.closed_at, 'message_seq', x.message_seq,
    'unread_count', (select count(*) from public.neartech_ai_customer_messages m where m.conversation_id = x.id
      and m.sender in ('ai', 'admin') and m.seq > x.visitor_read_seq)) into c
    from public.neartech_ai_customer_conversations x left join public.neartech_chat_admins a on a.user_id = x.assigned_admin_id where x.id = p_id;
  select coalesce(jsonb_agg(to_jsonb(t) order by t.seq), '[]'::jsonb), min(t.seq), max(t.seq) into msgs, oldest, latest from (
    select m.id, m.sender, m.content, m.created_at, m.seq, m.client_message_id, m.sender_admin_id, a.display_name as admin_name
    from public.neartech_ai_customer_messages m left join public.neartech_chat_admins a on a.user_id = m.sender_admin_id
    where m.conversation_id = p_id and (p_after is null or m.seq > p_after) and (p_before is null or m.seq < p_before)
    order by case when p_after is not null then m.seq end asc, m.seq desc limit 50
  ) t;
  select j.* into job from public.neartech_chat_ai_jobs j
    join public.neartech_ai_customer_conversations x on x.id = j.conversation_id and x.control_version = j.control_version
    where j.conversation_id = p_id order by j.created_at desc limit 1;
  return jsonb_build_object('conversation', c, 'status', c->>'status', 'messages', msgs,
    'has_older', exists(select 1 from public.neartech_ai_customer_messages where conversation_id = p_id and seq < oldest),
    'has_newer', exists(select 1 from public.neartech_ai_customer_messages where conversation_id = p_id and seq > latest),
    'ai_state', case when c->>'status' = 'ai' then job.state else null end,
    'ai_job', case when c->>'status' = 'ai' and (job.state = 'pending' or (job.state = 'running' and job.lease_expires_at < clock_timestamp())) then job.message_id else null end,
    'server_time', clock_timestamp());
end $$;


-- Preserve the original authorization, exclusive claims, leases and AI fences.
create or replace function public.nearchat_dispatch(p_action text, p_actor uuid default null, p_input jsonb default '{}')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  c public.neartech_ai_customer_conversations%rowtype;
  staff public.neartech_chat_admins%rowtype;
  j public.neartech_chat_ai_jobs%rowtype;
  cid uuid; mid uuid; client_id uuid; version bigint; message_text text; visitor_name text; visitor_email text; result jsonb; rows jsonb; counts jsonb;
  total int; page_num int; after_seq bigint; before_seq bigint; is_guest boolean; wants_admin boolean;
begin
  is_guest := p_action in ('start', 'identify', 'poll', 'send', 'request_admin', 'read', 'retry_ai');
  if not is_guest and p_action not in ('ai_acquire', 'ai_complete', 'ai_fail') then
    if p_actor is null then return jsonb_build_object('error', 'Login admin diperlukan.', 'code', 401); end if;
    select * into staff from public.neartech_chat_admins where user_id = p_actor and is_active for share;
    if not found then return jsonb_build_object('error', 'Akun ini tidak memiliki akses admin chat.', 'code', 403); end if;
    if p_action = 'access' then
      return jsonb_build_object('admin', jsonb_build_object('id', staff.user_id, 'display_name', staff.display_name));
    end if;
  end if;

  if p_action in ('list', 'history') then
    perform nearchat_private.expire_leases();
    page_num := greatest(0, least(coalesce((p_input->>'page')::int, 0), 100000));
    select jsonb_object_agg(status, n) into counts from (
      select s.status, count(x.id) n from (values('ai'),('waiting_admin'),('admin_active'),('closed')) s(status)
      left join public.neartech_ai_customer_conversations x on x.status = s.status and x.channel = 'website' group by s.status
    ) t;
    with filtered as (
      select x.*, a.display_name as assigned_admin_name,
        (select count(*) from public.neartech_ai_customer_messages m where m.conversation_id = x.id and m.sender = 'user'
          and m.seq > coalesce(r.last_read_seq, 0)) as unread_count
      from public.neartech_ai_customer_conversations x
      left join public.neartech_chat_admins a on a.user_id = x.assigned_admin_id
      left join public.neartech_chat_read_cursors r on r.conversation_id = x.id and r.admin_id = p_actor
      where x.channel = 'website'
        and (case when p_action = 'history' then x.status = 'closed' else x.status <> 'closed' end)
        and (coalesce(p_input->>'status','') = '' or x.status = p_input->>'status')
        and (coalesce(p_input->>'admin_id','') = '' or x.assigned_admin_id = (p_input->>'admin_id')::uuid or x.closed_by_admin_id = (p_input->>'admin_id')::uuid)
        and (coalesce(p_input->>'from','') = '' or x.created_at >= (p_input->>'from')::timestamptz)
        and (coalesce(p_input->>'to','') = '' or x.created_at < (p_input->>'to')::timestamptz + interval '1 day')
        and (coalesce(p_input->>'query','') = '' or position(lower(p_input->>'query') in lower(x.guest_name)) > 0
          or position(lower(p_input->>'query') in lower(x.guest_email)) > 0
          or exists(select 1 from public.neartech_ai_customer_messages m where m.conversation_id = x.id and position(lower(p_input->>'query') in lower(m.content)) > 0))
    ), paged as (select * from filtered order by last_message_at desc, id desc limit 30 offset page_num * 30)
    select (select count(*) from filtered), coalesce((select jsonb_agg(jsonb_build_object(
      'id', id, 'guest_name', guest_name, 'guest_email', guest_email, 'status', status, 'assigned_admin_id', assigned_admin_id,
      'assigned_admin_name', assigned_admin_name, 'last_message', last_message, 'last_message_at', last_message_at,
      'created_at', created_at, 'closed_at', closed_at, 'unread_count', unread_count) order by last_message_at desc, id desc) from paged), '[]'::jsonb)
    into total, rows;
    return jsonb_build_object('conversations', rows, 'counts', counts, 'total', total, 'page', page_num, 'has_more', total > (page_num + 1) * 30,
      'admins', (select coalesce(jsonb_agg(jsonb_build_object('id',user_id,'display_name',display_name) order by display_name),'[]'::jsonb) from public.neartech_chat_admins));
  end if;

  if p_action = 'release_all' then
    for cid in select id from public.neartech_ai_customer_conversations where channel = 'website' and status = 'admin_active' and assigned_admin_id = p_actor for update loop
      update public.neartech_ai_customer_conversations set status = 'waiting_admin', assigned_admin_id = null, lease_expires_at = null,
        claim_version = claim_version + 1, control_version = control_version + 1 where id = cid;
      perform nearchat_private.record_event(cid, p_actor, 'logout', 'Admin keluar. Percakapan kembali ke antrean admin.');
    end loop;
    return jsonb_build_object('ok', true);
  end if;

  if p_action in ('ai_acquire', 'ai_complete', 'ai_fail') then
    select conversation_id into cid from public.neartech_chat_ai_jobs where message_id = (p_input->>'job_id')::uuid;
  else
    cid := (p_input->>'conversation_id')::uuid;
  end if;
  if cid is null then return jsonb_build_object('error', 'Percakapan tidak valid.', 'code', 400); end if;

  if p_action in ('start','identify') then
    visitor_name := trim(coalesce(p_input->>'guest_name',''));
    visitor_email := nullif(lower(trim(coalesce(p_input->>'guest_email',''))),'');
    if char_length(visitor_name) not between 2 and 80 then
      return jsonb_build_object('error','Tulis nama Anda, antara 2 sampai 80 karakter.','code',400);
    end if;
    if visitor_email is not null and (char_length(visitor_email) > 254 or visitor_email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]{2,}$') then
      return jsonb_build_object('error','Tulis alamat email yang valid, misalnya nama@contoh.com.','code',400);
    end if;
  end if;

  if p_action = 'start' then
    if char_length(coalesce(p_input->>'token_hash','')) <> 64 then return jsonb_build_object('error','Sesi tidak valid.','code',400); end if;
    -- Retry of the same start restores the thread only with the same secret.
    select * into c from public.neartech_ai_customer_conversations where id = cid for update;
    if not found then
      if not nearchat_private.rate_allowed('start:' || coalesce(p_input->>'rate_key','unknown'), 15, 3600) then
        return jsonb_build_object('error', 'Terlalu banyak chat baru. Coba lagi nanti.', 'code', 429);
      end if;
      insert into public.neartech_ai_customer_conversations(id, channel, guest_token_hash, guest_name, guest_email, guest_identified_at)
        values(cid, 'website', p_input->>'token_hash', visitor_name, visitor_email, clock_timestamp())
        on conflict(id) do nothing;
      select * into c from public.neartech_ai_customer_conversations where id = cid for update;
      if c.message_seq = 0 then perform nearchat_private.append_message(cid, 'system', format('Hai, %s! Aku asisten AI Neartech. Mau tahu layanan atau aplikasi Neartech yang cocok untuk kebutuhan Anda?', split_part(visitor_name,' ',1))); end if;
    end if;
  else
    select * into c from public.neartech_ai_customer_conversations where id = cid for update;
  end if;
  if c.id is null or c.channel <> 'website' then return jsonb_build_object('error', 'Percakapan tidak ditemukan.', 'code', 404); end if;
  if is_guest and (c.guest_token_hash <> coalesce(p_input->>'token_hash','')) then
    return jsonb_build_object('error', 'Sesi chat tidak valid.', 'code', 403);
  end if;

  if is_guest and p_action in ('start','identify') then
    update public.neartech_ai_customer_conversations set guest_name = visitor_name, guest_email = case when email_verified_at is null then coalesce(visitor_email,guest_email) else guest_email end,
      guest_identified_at = clock_timestamp(), updated_at = clock_timestamp() where id = cid;
    select * into c from public.neartech_ai_customer_conversations where id = cid;
  end if;
  if is_guest and p_action not in ('start','identify','poll') and (c.guest_identified_at is null or char_length(c.guest_name) < 2) then
    return jsonb_build_object('error','Isi nama Anda dulu untuk melanjutkan chat.','code',428,'error_code','PROFILE_REQUIRED');
  end if;

  perform nearchat_private.expire_leases(cid);
  select * into c from public.neartech_ai_customer_conversations where id = cid;
  after_seq := (p_input->>'after_seq')::bigint;
  before_seq := (p_input->>'before_seq')::bigint;

  if p_action in ('start','identify','poll','thread','read','mark_read') then
    if p_action = 'read' then
      update public.neartech_ai_customer_conversations set visitor_read_seq = greatest(visitor_read_seq, least(message_seq, coalesce((p_input->>'read_seq')::bigint,0))) where id = cid;
    elsif p_action = 'mark_read' then
      insert into public.neartech_chat_read_cursors values(cid, p_actor, least(c.message_seq, greatest(0, coalesce((p_input->>'read_seq')::bigint,0))))
      on conflict(conversation_id,admin_id) do update set last_read_seq = greatest(public.neartech_chat_read_cursors.last_read_seq, excluded.last_read_seq);
    end if;
    return nearchat_private.snapshot(cid, after_seq, before_seq, p_actor);
  end if;

  if p_action in ('send','request_admin','retry_ai') then
    if c.status = 'closed' then return jsonb_build_object('error','Percakapan sudah selesai. Mulai chat baru untuk melanjutkan.','code',409); end if;
    if p_action = 'send' then
      message_text := trim(coalesce(p_input->>'message',''));
      client_id := (p_input->>'client_message_id')::uuid;
      if char_length(message_text) not between 1 and 1000 or client_id is null then return jsonb_build_object('error','Pesan harus berisi 1â€“1000 karakter dan ID pengiriman.','code',400); end if;
      select id into mid from public.neartech_ai_customer_messages where conversation_id = cid and client_message_id = client_id;
      if found then
        if not exists(select 1 from public.neartech_ai_customer_messages m where m.id = mid and m.sender = 'user' and m.content = message_text) then
          return jsonb_build_object('error','ID pengiriman sudah dipakai untuk pesan berbeda.','code',409);
        end if;
        return nearchat_private.snapshot(cid) || jsonb_build_object('accepted_message_id', mid);
      end if;
      if not nearchat_private.rate_allowed('send:'||cid, 30, 60) then return jsonb_build_object('error','Terlalu banyak pesan. Tunggu sebentar.','code',429); end if;
      wants_admin := coalesce((p_input->>'request_admin')::boolean, false);
      if c.status = 'ai' and not wants_admin and exists(select 1 from public.neartech_chat_ai_jobs where conversation_id = cid and state in ('pending','running')) then
        return jsonb_build_object('error','AI masih menyiapkan jawaban. Tunggu atau hubungi admin.','code',409);
      end if;
      mid := nearchat_private.append_message(cid, 'user', message_text, null, client_id);
      if c.status = 'ai' and not wants_admin then
        insert into public.neartech_chat_ai_jobs(message_id, conversation_id, control_version) values(mid,cid,c.control_version);
      end if;
    end if;
    if p_action = 'request_admin' or coalesce(wants_admin,false) then
      if c.status = 'ai' then
        update public.neartech_ai_customer_conversations set status = 'waiting_admin', control_version = control_version + 1 where id = cid;
        update public.neartech_chat_ai_jobs set state = 'cancelled' where conversation_id = cid and state in ('pending','running');
        perform nearchat_private.record_event(cid,null,'request_admin','Permintaan diterima. Silakan tunggu admin mengambil percakapan ini.');
      end if;
      -- waiting_admin/admin_active is deliberately unchanged, including the assignee.
    elsif p_action = 'retry_ai' then
      if c.status <> 'ai' then return jsonb_build_object('error','Percakapan sudah berpindah ke admin.','code',409); end if;
      select * into j from public.neartech_chat_ai_jobs where conversation_id = cid order by created_at desc limit 1 for update;
      if j.state = 'failed' and j.control_version = c.control_version and j.attempts < 3 then
        update public.neartech_chat_ai_jobs set state = 'pending', run_token = null where message_id = j.message_id;
      end if;
    end if;
    return nearchat_private.snapshot(cid) || jsonb_build_object('accepted_message_id', mid);
  end if;

  if p_action in ('ai_acquire','ai_complete','ai_fail') then
    select * into j from public.neartech_chat_ai_jobs where message_id = (p_input->>'job_id')::uuid for update;
    if c.status <> 'ai' or c.control_version <> j.control_version or j.state in ('completed','cancelled') then
      update public.neartech_chat_ai_jobs set state = 'cancelled' where message_id = j.message_id and state <> 'completed';
      return jsonb_build_object('discarded', true);
    end if;
    if p_action = 'ai_acquire' then
      if j.state = 'failed' or (j.state = 'running' and j.lease_expires_at > clock_timestamp()) then return jsonb_build_object('discarded',true); end if;
      if j.attempts >= 3 then update public.neartech_chat_ai_jobs set state = 'failed' where message_id = j.message_id; return jsonb_build_object('discarded',true); end if;
      update public.neartech_chat_ai_jobs set state = 'running', run_token = gen_random_uuid(), lease_expires_at = clock_timestamp() + interval '40 seconds', attempts = attempts + 1
        where message_id = j.message_id returning * into j;
      return jsonb_build_object('run_token',j.run_token,'conversation_id',cid,'visitor_name',split_part(c.guest_name,' ',1),'history',(
        select coalesce(jsonb_agg(to_jsonb(h) order by h.seq),'[]'::jsonb) from (
          select m.sender, m.content, m.seq from public.neartech_ai_customer_messages m where m.conversation_id = cid and m.sender in ('user','ai','admin') order by m.seq desc limit 16
        ) h));
    end if;
    if j.state <> 'running' or j.run_token is distinct from (p_input->>'run_token')::uuid or j.lease_expires_at <= clock_timestamp() then return jsonb_build_object('discarded',true); end if;
    if p_action = 'ai_fail' then update public.neartech_chat_ai_jobs set state = 'failed' where message_id = j.message_id;
    else
      message_text := trim(coalesce(p_input->>'answer',''));
      if char_length(message_text) not between 1 and 4000 then return jsonb_build_object('error','Jawaban tidak valid.','code',400); end if;
      perform nearchat_private.append_message(cid,'ai',message_text,null,null,j.message_id);
      update public.neartech_chat_ai_jobs set state = 'completed' where message_id = j.message_id;
    end if;
    return jsonb_build_object('ok',true);
  end if;

  if p_action = 'claim' then
    if c.status = 'closed' then return jsonb_build_object('error','Percakapan sudah selesai.','code',409); end if;
    if c.status = 'admin_active' then
      if c.assigned_admin_id = p_actor then return nearchat_private.snapshot(cid); end if;
      return jsonb_build_object('error','Percakapan sedang ditangani admin lain.','code',409,'conversation',nearchat_private.snapshot(cid)->'conversation');
    end if;
    update public.neartech_ai_customer_conversations set status = 'admin_active', assigned_admin_id = p_actor,
      lease_expires_at = clock_timestamp() + interval '120 seconds', claim_version = claim_version + 1, control_version = control_version + 1 where id = cid;
    update public.neartech_chat_ai_jobs set state = 'cancelled' where conversation_id = cid and state in ('pending','running');
    perform nearchat_private.record_event(cid,p_actor,'claim',staff.display_name || ' bergabung dan mengambil alih percakapan.');
    return nearchat_private.snapshot(cid);
  end if;

  if p_action in ('heartbeat','reply','release','return_ai','set_ai','close') then
    version := (p_input->>'claim_version')::bigint;
    if c.status <> 'admin_active' or c.assigned_admin_id is distinct from p_actor or version is distinct from c.claim_version
      or c.lease_expires_at <= clock_timestamp() then
      return jsonb_build_object('error','Anda bukan penanggung jawab aktif. Muat ulang lalu ambil percakapan yang tersedia.','code',409,'conversation',nearchat_private.snapshot(cid)->'conversation');
    end if;
    if p_action = 'heartbeat' then
      update public.neartech_ai_customer_conversations set lease_expires_at = clock_timestamp() + interval '120 seconds' where id = cid;
    elsif p_action = 'reply' then
      message_text := trim(coalesce(p_input->>'message','')); client_id := (p_input->>'client_message_id')::uuid;
      if char_length(message_text) not between 1 and 1000 or client_id is null then return jsonb_build_object('error','Balasan harus berisi 1â€“1000 karakter dan ID pengiriman.','code',400); end if;
      select id into mid from public.neartech_ai_customer_messages where conversation_id = cid and client_message_id = client_id;
      if mid is null then mid := nearchat_private.append_message(cid,'admin',message_text,p_actor,client_id);
      elsif not exists(select 1 from public.neartech_ai_customer_messages m where m.id = mid and m.sender = 'admin' and m.sender_admin_id = p_actor and m.content = message_text) then
        return jsonb_build_object('error','ID pengiriman sudah dipakai untuk pesan berbeda.','code',409);
      end if;
    else
      update public.neartech_ai_customer_conversations set status = case when p_action in ('set_ai','return_ai') then 'ai' when p_action = 'close' then 'closed' else 'waiting_admin' end,
        assigned_admin_id = null, lease_expires_at = null, claim_version = claim_version + 1, control_version = control_version + 1,
        closed_at = case when p_action = 'close' then clock_timestamp() else null end,
        closed_by_admin_id = case when p_action = 'close' then p_actor else null end where id = cid;
      perform nearchat_private.record_event(cid,p_actor,p_action,case when p_action in ('set_ai','return_ai') then 'Percakapan dikembalikan ke asisten AI.'
        when p_action = 'close' then 'Percakapan diselesaikan oleh ' || staff.display_name || '.' else 'Percakapan dilepas ke antrean admin.' end);
    end if;
    return nearchat_private.snapshot(cid) || jsonb_build_object('accepted_message_id',mid);
  end if;
  return jsonb_build_object('error','Aksi tidak dikenal.','code',400);
end $$;


revoke all on function nearchat_private.snapshot(uuid,bigint,bigint,uuid) from public, anon, authenticated;
revoke all on function public.nearchat_dispatch(text,uuid,jsonb) from public, anon, authenticated;
grant execute on function public.nearchat_dispatch(text,uuid,jsonb) to service_role;

create function nearchat_private.queue_email_reply()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.sender in ('ai','admin') then
    insert into nearchat_private.email_outbox(conversation_id,message_id,kind,recipient,email_revision)
      select c.id,new.id,'reply',c.guest_email,c.email_revision
      from public.neartech_ai_customer_conversations c
      where c.id=new.conversation_id and c.channel='website' and c.email_notifications_enabled
        and c.email_verified_at is not null and c.guest_email is not null
      on conflict do nothing;
  end if;
  return new;
end $$;
create trigger nearchat_queue_email_reply after insert on public.neartech_ai_customer_messages
for each row execute function nearchat_private.queue_email_reply();

-- Service-only dispatcher. Guest actions still authenticate the conversation secret.
-- SMTP worker actions are reachable only through the server or authenticated cron.
create function public.nearchat_email_dispatch(p_action text,p_input jsonb default '{}')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  c public.neartech_ai_customer_conversations%rowtype;
  challenge nearchat_private.email_challenges%rowtype;
  job nearchat_private.email_outbox%rowtype;
  cid uuid; target_email text; rid uuid;
begin
  if p_action in ('acquire','authorize','complete','fail') then
    if p_action='acquire' then
      update nearchat_private.email_outbox set state='failed' where attempts>=5
        and (state='pending' or (state='running' and lease_expires_at<=clock_timestamp()));
      update nearchat_private.email_outbox j set state='cancelled'
        where j.state in ('pending','running') and not exists(
          select 1 from public.neartech_ai_customer_conversations x where x.id=j.conversation_id
            and x.email_notifications_enabled and x.email_verified_at is not null
            and x.guest_email=j.recipient and x.email_revision=j.email_revision);
      select j.* into job from nearchat_private.email_outbox j
        where (j.state='pending' or (j.state='running' and j.lease_expires_at<=clock_timestamp()))
          and j.next_attempt_at<=clock_timestamp() and j.attempts<5
          and (nullif(p_input->>'conversation_id','') is null or j.conversation_id=(p_input->>'conversation_id')::uuid)
        order by j.created_at,j.id for update of j skip locked limit 1;
      if not found then return jsonb_build_object('empty',true); end if;
      update nearchat_private.email_outbox set state='running',attempts=attempts+1,
        run_token=gen_random_uuid(),lease_expires_at=clock_timestamp()+interval '90 seconds'
        where id=job.id returning * into job;
      return jsonb_build_object('id',job.id,'run_token',job.run_token,'kind',job.kind,'recipient',job.recipient,
        'guest_name',(select guest_name from public.neartech_ai_customer_conversations where id=job.conversation_id),
        'content',(select content from public.neartech_ai_customer_messages where id=job.message_id),
        'sender',(select sender from public.neartech_ai_customer_messages where id=job.message_id));
    end if;
    select * into job from nearchat_private.email_outbox where id=(p_input->>'id')::uuid for update;
    if job.id is null or job.state<>'running' or job.run_token is distinct from (p_input->>'run_token')::uuid
      or job.lease_expires_at<=clock_timestamp() then return jsonb_build_object('discarded',true); end if;
    if not exists(select 1 from public.neartech_ai_customer_conversations x where x.id=job.conversation_id
      and x.email_notifications_enabled and x.email_verified_at is not null
      and x.guest_email=job.recipient and x.email_revision=job.email_revision) then
      update nearchat_private.email_outbox set state='cancelled' where id=job.id;
      return jsonb_build_object('discarded',true);
    end if;
    if p_action='complete' then
      update nearchat_private.email_outbox set state='sent',sent_at=clock_timestamp(),lease_expires_at=null where id=job.id;
    elsif p_action='fail' then
      update nearchat_private.email_outbox set state=case when attempts>=5 then 'failed' else 'pending' end,
        lease_expires_at=null,next_attempt_at=clock_timestamp()+make_interval(secs=>least(900,60*job.attempts)) where id=job.id;
    end if;
    return jsonb_build_object('ok',true);
  end if;

  if p_action not in ('begin','sent','cancel','verify','disconnect') then
    return jsonb_build_object('error','Aksi email tidak dikenal.','code',400);
  end if;
  cid:=(p_input->>'conversation_id')::uuid;
  select * into c from public.neartech_ai_customer_conversations where id=cid and channel='website' for update;
  if c.id is null or c.guest_token_hash<>coalesce(p_input->>'token_hash','') then
    return jsonb_build_object('error','Sesi chat tidak valid.','code',403);
  end if;
  if c.guest_identified_at is null or char_length(c.guest_name)<2 then
    return jsonb_build_object('error','Isi nama Anda dulu untuk melanjutkan chat.','code',428,'error_code','PROFILE_REQUIRED');
  end if;
  if p_action in ('begin','verify') then
    target_email:=lower(trim(coalesce(p_input->>'guest_email','')));
    if char_length(target_email)>254 or target_email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]{2,}$' then
      return jsonb_build_object('error','Tulis alamat email yang valid.','code',400);
    end if;
    if char_length(coalesce(p_input->>'code_hash',''))<>64 then
      return jsonb_build_object('error','Verifikasi email tidak valid.','code',400);
    end if;
  end if;
  if p_action='begin' then
    if c.email_notifications_enabled and c.email_verified_at is not null and c.guest_email=target_email then
      return nearchat_private.snapshot(cid);
    end if;
    if exists(select 1 from nearchat_private.email_challenges where conversation_id=cid
      and requested_at>clock_timestamp()-interval '60 seconds') then
      return jsonb_build_object('error','Tunggu satu menit sebelum meminta kode baru.','code',429);
    end if;
    if not nearchat_private.rate_allowed('email:'||cid,5,3600)
      or not nearchat_private.rate_allowed('email-address:'||md5(target_email),5,3600)
      or not nearchat_private.rate_allowed('email-ip:'||coalesce(p_input->>'rate_key','unknown'),10,3600) then
      return jsonb_build_object('error','Terlalu banyak permintaan email. Coba lagi nanti.','code',429);
    end if;
    rid:=(p_input->>'request_id')::uuid;
    if rid is null then return jsonb_build_object('error','Permintaan email tidak valid.','code',400); end if;
    insert into nearchat_private.email_challenges(conversation_id,request_id,email,code_hash,expires_at)
      values(cid,rid,target_email,p_input->>'code_hash',clock_timestamp()+interval '10 minutes')
      on conflict(conversation_id) do update set request_id=excluded.request_id,email=excluded.email,
        code_hash=excluded.code_hash,requested_at=clock_timestamp(),expires_at=excluded.expires_at,sent_at=null,attempts=0;
    return jsonb_build_object('request_id',rid,'recipient',target_email);
  elsif p_action='sent' then
    update nearchat_private.email_challenges set sent_at=clock_timestamp()
      where conversation_id=cid and request_id=(p_input->>'request_id')::uuid;
    if not found then return jsonb_build_object('error','Permintaan email telah berubah. Coba lagi.','code',409); end if;
    return nearchat_private.snapshot(cid)||jsonb_build_object('email_verification_sent',true);
  elsif p_action='cancel' then
    delete from nearchat_private.email_challenges where conversation_id=cid and request_id=(p_input->>'request_id')::uuid;
    return jsonb_build_object('ok',true);
  elsif p_action='verify' then
    if c.email_notifications_enabled and c.email_verified_at is not null and c.guest_email=target_email then
      return nearchat_private.snapshot(cid);
    end if;
    select * into challenge from nearchat_private.email_challenges where conversation_id=cid for update;
    if challenge.conversation_id is null or challenge.sent_at is null or challenge.expires_at<=clock_timestamp() then
      return jsonb_build_object('error','Kode sudah kedaluwarsa atau belum terkirim. Minta kode baru.','code',400);
    end if;
    if challenge.attempts>=5 then return jsonb_build_object('error','Batas percobaan kode tercapai. Minta kode baru.','code',429); end if;
    update nearchat_private.email_challenges set attempts=attempts+1 where conversation_id=cid;
    if challenge.email<>target_email or challenge.code_hash<>p_input->>'code_hash' then
      return jsonb_build_object('error','Kode verifikasi tidak cocok. Periksa kembali email Anda.','code',400);
    end if;
    update public.neartech_ai_customer_conversations set guest_email=target_email,email_opt_in_at=clock_timestamp(),
      email_verified_at=clock_timestamp(),email_notifications_enabled=true,email_revision=email_revision+1 where id=cid returning * into c;
    delete from nearchat_private.email_challenges where conversation_id=cid;
    insert into nearchat_private.email_outbox(conversation_id,kind,recipient,email_revision)
      values(cid,'subscribed',target_email,c.email_revision) on conflict do nothing;
  elsif p_action='disconnect' then
    update public.neartech_ai_customer_conversations set guest_email=null,email_opt_in_at=null,email_verified_at=null,
      email_notifications_enabled=false,email_revision=email_revision+1 where id=cid;
    delete from nearchat_private.email_challenges where conversation_id=cid;
    update nearchat_private.email_outbox set state='cancelled' where conversation_id=cid and state in ('pending','running');
  end if;
  return nearchat_private.snapshot(cid);
end $$;

revoke all on function nearchat_private.queue_email_reply() from public,anon,authenticated;
revoke all on function public.nearchat_email_dispatch(text,jsonb) from public,anon,authenticated;
grant execute on function public.nearchat_email_dispatch(text,jsonb) to service_role;

