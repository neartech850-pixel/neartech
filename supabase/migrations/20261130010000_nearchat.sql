-- NearChat: public website sessions, authenticated staff inbox, exclusive leased claims.
-- Existing workspace conversations keep their owner-based RLS. Website rows have no owner.
create schema if not exists nearchat_private;
revoke all on schema nearchat_private from public, anon, authenticated;

alter table public.neartech_ai_customer_conversations alter column owner_id drop not null;
alter table public.neartech_ai_customer_messages alter column owner_id drop not null;
alter table public.neartech_ai_customer_conversations
  add column channel text not null default 'workspace' check (channel in ('website', 'workspace')),
  add column assigned_admin_id uuid references auth.users(id) on delete set null,
  add column claim_version bigint not null default 0,
  add column control_version bigint not null default 0,
  add column lease_expires_at timestamptz,
  add column closed_by_admin_id uuid references auth.users(id) on delete set null,
  add column closed_at timestamptz,
  add column message_seq bigint not null default 0,
  add column visitor_read_seq bigint not null default 0,
  add constraint nearchat_scope check ((channel = 'website' and owner_id is null) or (channel = 'workspace' and owner_id is not null));

alter table public.neartech_ai_customer_messages
  add column seq bigint,
  add column client_message_id uuid,
  add column sender_admin_id uuid references auth.users(id) on delete set null,
  add column reply_to_message_id uuid references public.neartech_ai_customer_messages(id);
with ordered as (
  select id, row_number() over (partition by conversation_id order by created_at, id) as n
  from public.neartech_ai_customer_messages
) update public.neartech_ai_customer_messages m set seq = o.n from ordered o where m.id = o.id;
alter table public.neartech_ai_customer_messages alter column seq set not null;
update public.neartech_ai_customer_conversations c set message_seq = coalesce((
  select max(m.seq) from public.neartech_ai_customer_messages m where m.conversation_id = c.id
), 0);
-- Legacy inserts retain a sequence without changing the existing owner policy.
alter table public.neartech_ai_customer_messages alter column seq set default 0;
create unique index nearchat_message_sequence on public.neartech_ai_customer_messages(conversation_id, seq) where seq > 0;
create unique index nearchat_message_retry on public.neartech_ai_customer_messages(conversation_id, client_message_id) where client_message_id is not null;
create unique index nearchat_ai_reply_once on public.neartech_ai_customer_messages(reply_to_message_id) where sender = 'ai';
create index nearchat_inbox on public.neartech_ai_customer_conversations(channel, last_message_at desc, id);

create table public.neartech_chat_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.neartech_chat_read_cursors (
  conversation_id uuid not null references public.neartech_ai_customer_conversations(id) on delete cascade,
  admin_id uuid not null references public.neartech_chat_admins(user_id) on delete cascade,
  last_read_seq bigint not null default 0,
  primary key(conversation_id, admin_id)
);
create table public.neartech_chat_events (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.neartech_ai_customer_conversations(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  claim_version bigint not null,
  control_version bigint not null,
  created_at timestamptz not null default now()
);
create table public.neartech_chat_ai_jobs (
  message_id uuid primary key references public.neartech_ai_customer_messages(id) on delete cascade,
  conversation_id uuid not null references public.neartech_ai_customer_conversations(id) on delete cascade,
  control_version bigint not null,
  state text not null default 'pending' check (state in ('pending', 'running', 'completed', 'cancelled', 'failed')),
  run_token uuid,
  lease_expires_at timestamptz,
  attempts integer not null default 0,
  created_at timestamptz not null default now()
);
create index nearchat_jobs_thread on public.neartech_chat_ai_jobs(conversation_id, created_at desc);
create table nearchat_private.rate_buckets (
  key text primary key, window_start timestamptz not null, count integer not null
);

alter table public.neartech_chat_admins enable row level security;
alter table public.neartech_chat_read_cursors enable row level security;
alter table public.neartech_chat_events enable row level security;
alter table public.neartech_chat_ai_jobs enable row level security;
revoke all on public.neartech_chat_admins, public.neartech_chat_read_cursors,
  public.neartech_chat_events, public.neartech_chat_ai_jobs from public, anon, authenticated;
-- No website SELECT policy, broadcast, or public realtime subscription is created.

create function nearchat_private.rate_allowed(p_key text, p_limit int, p_seconds int)
returns boolean language plpgsql set search_path = '' as $$
declare n int;
begin
  insert into nearchat_private.rate_buckets as b values(p_key, clock_timestamp(), 1)
  on conflict(key) do update set
    count = case when b.window_start < clock_timestamp() - make_interval(secs => p_seconds) then 1 else b.count + 1 end,
    window_start = case when b.window_start < clock_timestamp() - make_interval(secs => p_seconds) then clock_timestamp() else b.window_start end
  returning count into n;
  return n <= p_limit;
end $$;

create function nearchat_private.append_message(p_id uuid, p_sender text, p_content text,
  p_admin uuid default null, p_client uuid default null, p_reply uuid default null)
returns uuid language plpgsql set search_path = '' as $$
declare n bigint; owner uuid; result uuid;
begin
  update public.neartech_ai_customer_conversations
    set message_seq = message_seq + 1, last_message = left(p_content, 4000),
      last_message_at = clock_timestamp(), updated_at = clock_timestamp()
    where id = p_id returning message_seq, owner_id into n, owner;
  insert into public.neartech_ai_customer_messages(conversation_id, owner_id, sender, content, seq, sender_admin_id, client_message_id, reply_to_message_id)
    values(p_id, owner, p_sender, left(p_content, 4000), n, p_admin, p_client, p_reply) returning id into result;
  return result;
end $$;

create function nearchat_private.record_event(p_id uuid, p_actor uuid, p_action text, p_content text)
returns void language plpgsql set search_path = '' as $$
begin
  insert into public.neartech_chat_events(conversation_id, actor_id, action, claim_version, control_version)
    select id, p_actor, p_action, claim_version, control_version from public.neartech_ai_customer_conversations where id = p_id;
  perform nearchat_private.append_message(p_id, 'system', p_content);
end $$;

create function nearchat_private.expire_leases(p_id uuid default null)
returns void language plpgsql set search_path = '' as $$
declare c record;
begin
  for c in select x.id from public.neartech_ai_customer_conversations x
    where x.channel = 'website' and x.status = 'admin_active' and (p_id is null or x.id = p_id)
      and (x.lease_expires_at <= clock_timestamp() or x.lease_expires_at is null
        or not exists(select 1 from public.neartech_chat_admins a where a.user_id = x.assigned_admin_id and a.is_active))
    for update of x skip locked
  loop
    update public.neartech_ai_customer_conversations set status = 'waiting_admin', assigned_admin_id = null,
      lease_expires_at = null, claim_version = claim_version + 1, control_version = control_version + 1 where id = c.id;
    perform nearchat_private.record_event(c.id, null, 'expiry', 'Sesi admin berakhir. Percakapan kembali ke antrean admin.');
  end loop;
end $$;

create function nearchat_private.snapshot(p_id uuid, p_after bigint default null, p_before bigint default null, p_admin uuid default null)
returns jsonb language plpgsql set search_path = '' as $$
declare c jsonb; msgs jsonb; oldest bigint; latest bigint; job record;
begin
  select jsonb_build_object('id', x.id, 'guest_name', x.guest_name, 'status', x.status,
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

-- This is the ONLY RPC exposed to the Edge Function. Identity is derived from getUser(),
-- never accepted from browser JSON. All checks and writes are in the same transaction.
create function public.nearchat_dispatch(p_action text, p_actor uuid default null, p_input jsonb default '{}')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  c public.neartech_ai_customer_conversations%rowtype;
  staff public.neartech_chat_admins%rowtype;
  j public.neartech_chat_ai_jobs%rowtype;
  cid uuid; mid uuid; client_id uuid; version bigint; message_text text; result jsonb; rows jsonb; counts jsonb;
  total int; page_num int; after_seq bigint; before_seq bigint; is_guest boolean; wants_admin boolean;
begin
  is_guest := p_action in ('start', 'poll', 'send', 'request_admin', 'read', 'retry_ai');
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
          or exists(select 1 from public.neartech_ai_customer_messages m where m.conversation_id = x.id and position(lower(p_input->>'query') in lower(m.content)) > 0))
    ), paged as (select * from filtered order by last_message_at desc, id desc limit 30 offset page_num * 30)
    select (select count(*) from filtered), coalesce((select jsonb_agg(jsonb_build_object(
      'id', id, 'guest_name', guest_name, 'status', status, 'assigned_admin_id', assigned_admin_id,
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

  if p_action = 'start' then
    if char_length(coalesce(p_input->>'token_hash','')) <> 64 then return jsonb_build_object('error','Sesi tidak valid.','code',400); end if;
    -- Retry of the same start restores the thread only with the same secret.
    select * into c from public.neartech_ai_customer_conversations where id = cid for update;
    if not found then
      if not nearchat_private.rate_allowed('start:' || coalesce(p_input->>'rate_key','unknown'), 15, 3600) then
        return jsonb_build_object('error', 'Terlalu banyak chat baru. Coba lagi nanti.', 'code', 429);
      end if;
      insert into public.neartech_ai_customer_conversations(id, channel, guest_token_hash, guest_name)
        values(cid, 'website', p_input->>'token_hash', coalesce(nullif(left(trim(p_input->>'guest_name'),80),''),'Pengunjung'))
        on conflict(id) do nothing;
      select * into c from public.neartech_ai_customer_conversations where id = cid for update;
      if c.message_seq = 0 then perform nearchat_private.append_message(cid, 'system', 'Halo! Saya asisten Neartech. Ada yang bisa saya bantu? Anda juga dapat memilih Bicara dengan Admin.'); end if;
    end if;
  else
    select * into c from public.neartech_ai_customer_conversations where id = cid for update;
  end if;
  if c.id is null or c.channel <> 'website' then return jsonb_build_object('error', 'Percakapan tidak ditemukan.', 'code', 404); end if;
  if is_guest and (c.guest_token_hash <> coalesce(p_input->>'token_hash','')) then
    return jsonb_build_object('error', 'Sesi chat tidak valid.', 'code', 403);
  end if;

  perform nearchat_private.expire_leases(cid);
  select * into c from public.neartech_ai_customer_conversations where id = cid;
  after_seq := (p_input->>'after_seq')::bigint;
  before_seq := (p_input->>'before_seq')::bigint;

  if p_action in ('start','poll','thread','read','mark_read') then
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
      if char_length(message_text) not between 1 and 1000 or client_id is null then return jsonb_build_object('error','Pesan harus berisi 1–1000 karakter dan ID pengiriman.','code',400); end if;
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
      return jsonb_build_object('run_token',j.run_token,'conversation_id',cid,'history',(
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
      if char_length(message_text) not between 1 and 1000 or client_id is null then return jsonb_build_object('error','Balasan harus berisi 1–1000 karakter dan ID pengiriman.','code',400); end if;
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

revoke all on all functions in schema nearchat_private from public, anon, authenticated;
revoke all on function public.nearchat_dispatch(text, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.nearchat_dispatch(text, uuid, jsonb) to service_role;
comment on function public.nearchat_dispatch is 'Server-only RPC. Call from the verified Edge Function; p_actor must come from auth.getUser.';
