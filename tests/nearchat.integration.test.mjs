import { before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
// Install the test-only engine with the command in docs/NEARCHAT_SETUP.md.
const { PGlite } = await import('../.tmp-nearchat/node_modules/@electric-sql/pglite/dist/index.js');
const db = new PGlite();
const a = '11111111-1111-4111-8111-111111111111', b = '22222222-2222-4222-8222-222222222222', outsider = '33333333-3333-4333-8333-333333333333';
const token = 'a'.repeat(64);
const rpc = async (action, payload = {}, actor = null) => (await db.query('select public.nearchat_dispatch($1,$2,$3::jsonb) as data', [action,actor,JSON.stringify(payload)])).rows[0].data;
const emailRpc = async (action,payload={}) => (await db.query('select public.nearchat_email_dispatch($1,$2::jsonb) as data',[action,JSON.stringify(payload)])).rows[0].data;
async function loadHandler() {
  const source = (await readFile(new URL('../supabase/functions/neartech-customer-chat/index.ts',import.meta.url),'utf8'))
    .replace("'npm:@supabase/supabase-js@2'",JSON.stringify(import.meta.resolve('@supabase/supabase-js')))
    .replace("import { requestNeartechAnswer, NeartechProviderError } from './openrouter.ts';",await readFile(new URL('../supabase/functions/neartech-customer-chat/openrouter.ts',import.meta.url),'utf8'))
    .replace("import { createSmtpMailer, drainEmailQueue, verificationMail } from './email.ts';",await readFile(new URL('../supabase/functions/neartech-customer-chat/email.ts',import.meta.url),'utf8'))
    .replace("import { neartechContext, parseNeartechAnswer } from './neartech-context.ts';",await readFile(new URL('../supabase/functions/neartech-customer-chat/neartech-context.ts',import.meta.url),'utf8'));
  return (await import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`)).createChatHandler;
}
async function start() {
  const id = crypto.randomUUID();
  const data = await rpc('start', { conversation_id:id,token_hash:token,rate_key:id,guest_name:'Pengunjung Uji',guest_email:'pengunjung@example.com' });
  assert.equal(data.status,'ai'); return id;
}
const guest = (id, extra = {}) => ({ conversation_id:id,token_hash:token,...extra });
const send = (id, text = 'Apa itu Neartech?', clientId = crypto.randomUUID(), more = {}) => rpc('send',guest(id,{message:text,client_message_id:clientId,...more}));
before(async () => {
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql as $$ select null::uuid $$;
    insert into auth.users values('${a}'),('${b}'),('${outsider}');`);
  await db.exec(await readFile(new URL('../supabase/migrations/20261009020000_neartech_ai_customer_chat.sql',import.meta.url),'utf8'));
  await db.exec(await readFile(new URL('../supabase/migrations/20261130010000_nearchat.sql',import.meta.url),'utf8'));
  await db.exec(await readFile(new URL('../supabase/migrations/20261130020000_nearchat_visitor_profile.sql',import.meta.url),'utf8'));
  await db.exec(await readFile(new URL('../supabase/migrations/20261201010000_nearchat_optional_email.sql',import.meta.url),'utf8'));
  await db.query('insert into public.neartech_chat_admins(user_id,display_name) values($1, $2),($3, $4)',[a,'Admin A',b,'Admin B']);
});
after(async () => { await db.close(); });

test('admin APIs require active, explicit membership',async () => {
  for (const action of ['access','list','history','thread','claim','reply','release','return_ai','set_ai','close','heartbeat','mark_read','release_all']) {
    assert.equal((await rpc(action)).code,401,action);
    assert.equal((await rpc(action,{},outsider)).code,403,action);
  }
  assert.equal((await rpc('access',{},a)).admin.display_name,'Admin A');
});
test('a valid name is required; legacy clients may still supply an optional valid email',async () => {
  const named=await rpc('start',guest(crypto.randomUUID(),{guest_name:'Dina'}));
  assert.equal(named.conversation.profile_complete,true);
  assert.equal(named.conversation.guest_email,null);
  assert.equal(named.conversation.email_notifications_enabled,false);
  for (const profile of [{}, {guest_name:'D',guest_email:'dina@example.com'}, {guest_name:'Dina',guest_email:'invalid'}, {guest_name:'Dina',guest_email:'a@b.c'}, {guest_name:'Dina',guest_email:'a\n@example.com'}]) {
    const id = crypto.randomUUID();
    assert.equal((await rpc('start',guest(id,profile))).code,400);
    assert.equal((await db.query('select count(*)::int n from public.neartech_ai_customer_conversations where id=$1',[id])).rows[0].n,0);
  }
});
test('visitor identity is normalized, persisted, searchable by staff, and never included in model email context',async () => {
  const id=crypto.randomUUID();
  const created=await rpc('start',guest(id,{guest_name:'  Dina Putri  ',guest_email:'  DINA.PROFILE@EXAMPLE.COM  '}));
  assert.equal(created.conversation.guest_name,'Dina Putri');
  assert.equal(created.conversation.guest_email,'dina.profile@example.com');
  assert.equal(created.conversation.profile_complete,true);
  assert.match(created.messages[0].content,/Hai, Dina!/);
  const staff=await rpc('list',{query:'dina.profile@example.com'},a);
  assert.equal(staff.conversations.length,1); assert.equal(staff.conversations[0].id,id);
  const sent=await send(id), job=await rpc('ai_acquire',{job_id:sent.ai_job});
  assert.equal(job.visitor_name,'Dina');
  assert.equal(JSON.stringify(job).includes('dina.profile@example.com'),false);
});
test('legacy sessions must identify before sending and identity updates preserve exclusive ownership',async () => {
  const id=await start();
  const claimed=await rpc('claim',{conversation_id:id},a);
  await db.query('update public.neartech_ai_customer_conversations set guest_email=null,guest_identified_at=null where id=$1',[id]);
  assert.equal((await rpc('poll',guest(id))).conversation.profile_complete,false);
  assert.equal((await send(id)).code,428);
  assert.equal((await rpc('request_admin',guest(id))).code,428);
  assert.equal((await rpc('identify',{...guest(id,{guest_name:'Dina',guest_email:'dina@example.com'}),token_hash:'b'.repeat(64)})).code,403);
  const updated=await rpc('identify',guest(id,{guest_name:'Dina',guest_email:'dina@example.com'}));
  assert.equal(updated.conversation.profile_complete,true);
  assert.equal(updated.conversation.assigned_admin_id,a);
  assert.equal(updated.conversation.claim_version,claimed.conversation.claim_version);
  assert.equal(updated.conversation.control_version,claimed.conversation.control_version);
  assert.equal(updated.messages.length,claimed.messages.length);
  assert.equal((await send(id,'Lanjut ngobrol')).status,'admin_active');
});
test('anonymous/authenticated database roles cannot call dispatch or read website data directly',async () => {
  await start();
  for (const role of ['anon','authenticated']) {
    assert.equal((await db.query(`select has_function_privilege('${role}','public.nearchat_dispatch(text,uuid,jsonb)','execute') allowed`)).rows[0].allowed,false);
    await db.exec(`set role ${role}`);
    try {
      await assert.rejects(db.query(`select public.nearchat_dispatch('access',$1,'{}')`,[a]),/permission denied/);
      if (role === 'authenticated') assert.equal((await db.query('select * from public.neartech_ai_customer_conversations')).rows.length,0);
      else await assert.rejects(db.query('select * from public.neartech_ai_customer_conversations'),/permission denied/);
      await assert.rejects(db.query('select * from public.neartech_chat_admins'),/permission denied/);
      await assert.rejects(db.query('select * from nearchat_private.email_challenges'),/permission denied/);
      assert.equal((await db.query(`select has_function_privilege('${role}','public.nearchat_email_dispatch(text,jsonb)','execute') allowed`)).rows[0].allowed,false);
    } finally { await db.exec('reset role'); }
  }
});
test('guest sessions restore from server and cannot read another token/thread',async () => {
  const id = await start();
  const first = await rpc('poll',guest(id));
  const restored = await rpc('start',guest(id,{guest_name:'Pengunjung Uji',guest_email:'pengunjung@example.com'}));
  assert.deepEqual(first.messages,restored.messages);
  assert.equal((await rpc('poll',{conversation_id:id,token_hash:'b'.repeat(64)})).code,403);
  assert.equal((await rpc('thread',{conversation_id:id},a)).conversation.id,id);
});
test('two claims yield one owner and the losing admin cannot join, write or control',async () => {
  const id = await start();
  const [first,second] = await Promise.all([rpc('claim',{conversation_id:id},a),rpc('claim',{conversation_id:id},b)]);
  assert.equal(first.conversation.assigned_admin_id,a); assert.equal(second.code,409);
  const version = first.conversation.claim_version;
  assert.equal((await rpc('claim',{conversation_id:id},a)).conversation.claim_version,version);
  for (const action of ['reply','release','return_ai','set_ai','close','heartbeat']) {
    assert.equal((await rpc(action,{conversation_id:id,claim_version:version,message:'Intrusion',client_message_id:crypto.randomUUID()},b)).code,409,action);
  }
  const monitor = await rpc('thread',{conversation_id:id},b);
  assert.equal(monitor.conversation.assigned_admin_id,a);
  assert.equal(monitor.messages.filter(m => m.sender === 'admin').length,0);
});
test('reply requires claim; visitor messages/admin requests preserve an active owner',async () => {
  const id = await start();
  assert.equal((await rpc('reply',{conversation_id:id,claim_version:0,message:'No claim',client_message_id:crypto.randomUUID()},a)).code,409);
  const claimed = await rpc('claim',{conversation_id:id},a);
  for (const data of [await send(id,'Balasan pelanggan'),await rpc('request_admin',guest(id)),await send(id,'tanya admin',crypto.randomUUID(),{request_admin:true})]) {
    assert.equal(data.status,'admin_active'); assert.equal(data.conversation.assigned_admin_id,a);
    assert.equal(data.conversation.claim_version,claimed.conversation.claim_version);
  }
});
test('late AI results are fenced after claim and after return to AI (ABA)',async () => {
  const id = await start();
  const sent = await send(id); const jobId = sent.ai_job;
  const acquired = await rpc('ai_acquire',{job_id:jobId}); assert.ok(acquired.run_token);
  const claimed = await rpc('claim',{conversation_id:id},a);
  assert.equal((await rpc('ai_complete',{job_id:jobId,run_token:acquired.run_token,answer:'LATE AI'})).discarded,true);
  await rpc('return_ai',{conversation_id:id,claim_version:claimed.conversation.claim_version},a);
  assert.equal((await rpc('ai_complete',{job_id:jobId,run_token:acquired.run_token,answer:'LATE AI AGAIN'})).discarded,true);
  assert.equal((await rpc('poll',guest(id))).messages.some(m => m.sender === 'ai'),false);
});
test('requesting an admin while AI works cancels its publication',async () => {
  const id = await start(); const { ai_job } = await send(id);
  const acquired = await rpc('ai_acquire',{job_id:ai_job});
  const waiting = await rpc('request_admin',guest(id)); assert.equal(waiting.status,'waiting_admin');
  assert.equal((await rpc('ai_complete',{job_id:ai_job,run_token:acquired.run_token,answer:'LATE'})).discarded,true);
  assert.equal((await rpc('request_admin',guest(id))).conversation.control_version,waiting.conversation.control_version);
});
test('retrying visitor sends, admin replies, and AI completion is idempotent',async () => {
  const id = await start(); const clientId = crypto.randomUUID();
  const sent = await send(id,'Halo',clientId); await send(id,'Halo',clientId);
  const job = await rpc('ai_acquire',{job_id:sent.ai_job});
  assert.equal((await rpc('ai_acquire',{job_id:sent.ai_job})).discarded,true);
  await rpc('ai_complete',{job_id:sent.ai_job,run_token:job.run_token,answer:'Jawaban AI'});
  await rpc('ai_complete',{job_id:sent.ai_job,run_token:job.run_token,answer:'Jawaban ganda'});
  const claimed = await rpc('claim',{conversation_id:id},a); const replyId = crypto.randomUUID();
  const payload = {conversation_id:id,claim_version:claimed.conversation.claim_version,message:'Halo dari admin',client_message_id:replyId};
  await rpc('reply',payload,a); await rpc('reply',payload,a);
  const thread = await rpc('poll',guest(id));
  for (const sender of ['user','ai','admin']) assert.equal(thread.messages.filter(m => m.sender === sender).length,1,sender);
});
test('release, return_ai, close, and logout have the specified transitions',async () => {
  const id = await start(); let claimed = await rpc('claim',{conversation_id:id},a);
  let data = await rpc('release',{conversation_id:id,claim_version:claimed.conversation.claim_version},a);
  assert.equal(data.status,'waiting_admin'); assert.equal(data.conversation.assigned_admin_id,null);
  claimed = await rpc('claim',{conversation_id:id},b);
  data = await rpc('return_ai',{conversation_id:id,claim_version:claimed.conversation.claim_version},b); assert.equal(data.status,'ai');
  claimed = await rpc('claim',{conversation_id:id},a);
  data = await rpc('close',{conversation_id:id,claim_version:claimed.conversation.claim_version},a); assert.equal(data.status,'closed'); assert.ok(data.conversation.closed_at);
  assert.equal((await send(id)).code,409); assert.equal((await rpc('claim',{conversation_id:id},b)).code,409);
  assert.ok((await rpc('history',{query:''},b)).conversations.some(c => c.id === id));
  const next = await start(); assert.notEqual(id,next);
  await rpc('claim',{conversation_id:next},a); await rpc('release_all',{},a);
  assert.equal((await rpc('poll',guest(next))).status,'waiting_admin');
});
test('expired claims cannot be revived by stale heartbeat or reply after another admin claims',async () => {
  const id = await start(); const first = await rpc('claim',{conversation_id:id},a);
  await db.query("update public.neartech_ai_customer_conversations set lease_expires_at = clock_timestamp() - interval '1 second' where id = $1",[id]);
  const second = await rpc('claim',{conversation_id:id},b); assert.equal(second.conversation.assigned_admin_id,b);
  assert.ok(second.conversation.claim_version > first.conversation.claim_version);
  for (const action of ['heartbeat','reply']) assert.equal((await rpc(action,{conversation_id:id,claim_version:first.conversation.claim_version,message:'Old',client_message_id:crypto.randomUUID()},a)).code,409);
  assert.equal((await rpc('poll',guest(id))).conversation.assigned_admin_id,b);
});
test('revocation blocks the next read/write and releases revoked ownership on the server',async () => {
  const id = await start(); await rpc('claim',{conversation_id:id},a);
  await db.query('update public.neartech_chat_admins set is_active = false where user_id = $1',[a]);
  try {
    for (const action of ['list','thread','reply','heartbeat']) assert.equal((await rpc(action,{conversation_id:id,claim_version:1,message:'Revoked',client_message_id:crypto.randomUUID()},a)).code,403);
    assert.equal((await rpc('poll',guest(id))).status,'waiting_admin');
  } finally { await db.query('update public.neartech_chat_admins set is_active = true where user_id = $1',[a]); }
});
test('admin unread cursors are per account and visitor unread excludes system messages',async () => {
  const id = await start(); await send(id,'Pesan untuk tim',crypto.randomUUID(),{request_admin:true});
  await rpc('mark_read',{conversation_id:id,read_seq:99999},a);
  const listA = await rpc('list',{},a), listB = await rpc('list',{},b);
  assert.equal(listA.conversations.find(c => c.id === id).unread_count,0);
  assert.equal(listB.conversations.find(c => c.id === id).unread_count,1);
  assert.equal((await rpc('poll',guest(id))).conversation.unread_count,0);
  const claimed = await rpc('claim',{conversation_id:id},a);
  const response = await rpc('reply',{conversation_id:id,claim_version:claimed.conversation.claim_version,message:'Balasan',client_message_id:crypto.randomUUID()},a);
  assert.equal(response.conversation.unread_count,1);
  assert.equal((await rpc('read',guest(id,{read_seq:response.conversation.message_seq}))).conversation.unread_count,0);
});
test('messages older than initial limit and conversation history are paginated',async () => {
  const id = await start();
  for(let i=0;i<65;i++) await db.query("select nearchat_private.append_message($1,'system',$2)",[id,`Message ${i}`]);
  const latest = await rpc('thread',{conversation_id:id},a); assert.equal(latest.messages.length,50); assert.equal(latest.has_older,true);
  const older = await rpc('thread',{conversation_id:id,before_seq:latest.messages[0].seq},a); assert.equal(older.messages.length,16); assert.equal(older.has_older,false);
  const newMessages = await rpc('poll',guest(id,{after_seq:0})); assert.equal(newMessages.messages.length,50); assert.equal(newMessages.has_newer,true);
  for(let i=0;i<32;i++) await start();
  const first = await rpc('list',{},a), second = await rpc('list',{page:1},a);
  assert.equal(first.conversations.length,30); assert.equal(first.has_more,true); assert.ok(second.conversations.length);
  assert.equal(first.conversations.some(c => second.conversations.some(d => d.id === c.id)),false);
  const search = await rpc('list',{query:'Message 64'},a); assert.equal(search.conversations.length,1); assert.equal(search.conversations[0].id,id);
});
test('AI failure is durable, retry creates no duplicate job and background lease can recover',async () => {
  const id = await start(); const sent = await send(id); const acquired = await rpc('ai_acquire',{job_id:sent.ai_job});
  await rpc('ai_fail',{job_id:sent.ai_job,run_token:acquired.run_token});
  assert.equal((await rpc('poll',guest(id))).ai_state,'failed');
  assert.equal((await rpc('retry_ai',guest(id))).ai_state,'pending');
  const again = await rpc('ai_acquire',{job_id:sent.ai_job}); assert.notEqual(again.run_token,acquired.run_token);
  await db.query("update public.neartech_chat_ai_jobs set lease_expires_at = clock_timestamp() - interval '1 second' where message_id = $1",[sent.ai_job]);
  assert.equal((await rpc('poll',guest(id))).ai_job,sent.ai_job);
});

// Exercise actual HTTP authorization, input whitelisting and OpenRouter adapter with DB RPCs.
test('Edge handler rejects unauthorized APIs, uses server identity and invokes OpenRouter server-side',async () => {
  const createChatHandler = await loadHandler();
  let providerCalls = 0;
  let providerContent = JSON.stringify({scope:'neartech',answer:'Jawaban resmi Neartech'});
  let truncateNext=false;
  const client = () => ({
    auth:{getUser:async token => token === 'admin-a' ? {data:{user:{id:a}}} : token === 'non-admin' ? {data:{user:{id:outsider}}} : {error:true}},
    rpc:async(_name,args) => ({data:await rpc(args.p_action,args.p_input,args.p_actor)}),
  });
  const handler = createChatHandler({env:key => ({SUPABASE_URL:'https://example.supabase.co',SUPABASE_ANON_KEY:'anon-test',SUPABASE_SERVICE_ROLE_KEY:'service-test',OPENROUTER_API_KEY:'provider-test',OPENROUTER_MODEL:'test/model'}[key]),client,
    providerFetch:async(url,options) => { providerCalls++; assert.equal(url,'https://openrouter.ai/api/v1/chat/completions'); assert.equal(options.headers.Authorization,'Bearer provider-test'); const body=JSON.parse(options.body); assert.equal(body.model,'test/model'); assert.match(body.messages[0].content,/Batas topik wajib/); assert.ok(body.reasoning.enabled===false||body.reasoning.effort==='low'); assert.equal(body.response_format.type,'json_schema'); if(truncateNext){truncateNext=false;return Response.json({choices:[{finish_reason:'length',message:{content:'',reasoning:'Internal reasoning must not be published'}}]});} return Response.json({choices:[{message:{content:providerContent}}]}); }});
  const call = (action,payload={},token) => handler(new Request('https://example.supabase.co/functions/v1/neartech-customer-chat',{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},body:JSON.stringify({action,...payload})}));
  assert.equal((await call('list')).status,401);
  assert.equal((await call('list',{},'non-admin')).status,403);
  assert.equal((await call('ai_complete')).status,400);
  const id = crypto.randomUUID(), session = {conversation_id:id,guest_token:'a'.repeat(64)};
  assert.equal((await call('start',session)).status,400);
  assert.equal((await call('start',{...session,guest_name:'Dina',guest_email:'invalid-email'})).status,400);
  assert.equal((await call('start',{...session,guest_name:'Dina',guest_email:'dina@example.com'})).status,200);
  assert.equal((await call('email_connect',{...session,guest_email:'dina@example.com'})).status,503);
  assert.equal((await call('email_tick')).status,401);
  assert.equal((await call('email_check')).status,401);
  assert.equal((await call('ai_check')).status,401);
  const response = await call('send',{...session,message:'Apa itu Neartech?',client_message_id:crypto.randomUUID(),assigned_admin_id:b,p_actor:b});
  assert.equal(response.status,200); assert.equal(providerCalls,1);
  assert.equal((await rpc('thread',{conversation_id:id},a)).messages.some(m => m.content === 'Jawaban resmi Neartech'),true);
  const claimed = await (await call('claim',{conversation_id:id,assigned_admin_id:b,actor:b},'admin-a')).json();
  assert.equal(claimed.conversation.assigned_admin_id,a);
  assert.equal((await call('reply',{conversation_id:id,claim_version:claimed.conversation.claim_version,message:'Ok',client_message_id:crypto.randomUUID()},'non-admin')).status,403);
  assert.equal((await call('poll',{...session,guest_token:'b'.repeat(64)})).status,403);
  const serialized = JSON.stringify(await (await call('poll',session)).json());
  assert.equal(serialized.includes('service-test') || serialized.includes('provider-test'),false);

  // Out-of-scope answers are replaced server-side, persisted, and delivered as normal chat text.
  const outside = {conversation_id:crypto.randomUUID(),guest_token:'c'.repeat(64)};
  await call('start',{...outside,guest_name:'Uji Scope',guest_email:'scope@example.com'});
  providerContent = JSON.stringify({scope:'out_of_scope',answer:'Generic content that must not be published'});
  await call('send',{...outside,message:'Beri saya resep nasi goreng.',client_message_id:crypto.randomUUID()});
  const refused = await (await call('poll',outside)).json();
  assert.equal(refused.messages.at(-1).content,'Maaf, saya hanya menjawab pertanyaan sesuai yang ada di web dan layanannya.');
  assert.equal(JSON.stringify(refused).includes('Generic content that must not be published'),false);

  // Unstructured output is never shown to the visitor; the existing AI retry path recovers it.
  providerContent = 'Raw model output that must not be published';
  await call('send',{...outside,message:'Apa saja layanan Neartech?',client_message_id:crypto.randomUUID()});
  const failed = await (await call('poll',outside)).json();
  assert.equal(failed.ai_state,'failed');
  assert.equal(JSON.stringify(failed).includes(providerContent),false);
  providerContent = JSON.stringify({scope:'neartech',answer:'Neartech menyediakan solusi AI dan otomatisasi bisnis.'});
  await call('retry_ai',outside);
  const recovered = await (await call('poll',outside)).json();
  assert.equal(recovered.messages.at(-1).content,'Neartech menyediakan solusi AI dan otomatisasi bisnis.');
  assert.equal(recovered.messages.filter(m => m.sender === 'ai').length,2);
  const callsBeforeRetry=providerCalls;
  truncateNext=true;
  await call('send',{...outside,message:'Bagaimana otomatisasi bisnis Neartech?',client_message_id:crypto.randomUUID()});
  const retried=await (await call('poll',outside)).json();
  assert.equal(providerCalls-callsBeforeRetry,2);
  assert.equal(retried.messages.filter(m=>m.sender==='ai').length,3);
  assert.equal(JSON.stringify(retried).includes('Internal reasoning must not be published'),false);
});

test('email is an explicit opt-in; verification is token protected and has a retry limit',async () => {
  const id=await start(), hash='c'.repeat(64), requestId=crypto.randomUUID();
  assert.equal((await emailRpc('begin',{...guest(id,{guest_email:'notify@example.com',code_hash:hash,request_id:requestId}),token_hash:'wrong'})).code,403);
  assert.ok((await emailRpc('begin',guest(id,{guest_email:'notify@example.com',code_hash:hash,request_id:requestId}))).request_id);
  assert.equal((await emailRpc('verify',guest(id,{guest_email:'notify@example.com',code_hash:hash}))).code,400);
  await emailRpc('sent',guest(id,{request_id:requestId}));
  for(let index=0;index<5;index++) assert.equal((await emailRpc('verify',guest(id,{guest_email:'notify@example.com',code_hash:'d'.repeat(64)}))).code,400);
  assert.equal((await emailRpc('verify',guest(id,{guest_email:'notify@example.com',code_hash:hash}))).code,429);
  const snapshot=await rpc('poll',guest(id));
  assert.equal(snapshot.conversation.email_notifications_enabled,false);
  assert.equal(JSON.stringify(snapshot).includes(hash),false);
});

test('verified email queues AI/admin updates, leases one sender, and disconnect cancels pending mail',async () => {
  const id=await start(), hash='e'.repeat(64), requestId=crypto.randomUUID();
  const sent=await send(id); const acquired=await rpc('ai_acquire',{job_id:sent.ai_job});
  await rpc('ai_complete',{job_id:sent.ai_job,run_token:acquired.run_token,answer:'Before subscription'});
  assert.equal((await db.query('select count(*)::int n from nearchat_private.email_outbox where conversation_id=$1',[id])).rows[0].n,0);
  await emailRpc('begin',guest(id,{guest_email:'verified@example.com',code_hash:hash,request_id:requestId}));
  await emailRpc('sent',guest(id,{request_id:requestId}));
  const verified=await emailRpc('verify',guest(id,{guest_email:'verified@example.com',code_hash:hash}));
  assert.equal(verified.conversation.email_notifications_enabled,true);
  assert.ok(verified.conversation.email_verified_at);
  await emailRpc('verify',guest(id,{guest_email:'verified@example.com',code_hash:hash}));
  const legacy=await rpc('identify',guest(id,{guest_name:'Pengunjung Uji',guest_email:'overwrite@example.com'}));
  assert.equal(legacy.conversation.guest_email,'verified@example.com');
  const claim=await rpc('claim',{conversation_id:id},a);
  await rpc('reply',{conversation_id:id,claim_version:claim.conversation.claim_version,message:'Email from admin',client_message_id:crypto.randomUUID()},a);
  const [first,second]=await Promise.all([emailRpc('acquire',{conversation_id:id}),emailRpc('acquire',{conversation_id:id})]);
  assert.notEqual(first.id,second.id);
  assert.equal((await emailRpc('acquire',{conversation_id:id})).empty,true);
  assert.equal((await emailRpc('complete',{id:first.id,run_token:crypto.randomUUID()})).discarded,true);
  assert.equal((await emailRpc('authorize',{id:first.id,run_token:first.run_token})).ok,true);
  assert.equal((await emailRpc('disconnect',{...guest(id),token_hash:'wrong'})).code,403);
  await emailRpc('disconnect',guest(id));
  assert.equal((await emailRpc('authorize',{id:second.id,run_token:second.run_token})).discarded,true);
  assert.equal((await rpc('poll',guest(id))).conversation.email_notifications_enabled,false);
  assert.equal((await db.query("select count(*)::int n from nearchat_private.email_outbox where conversation_id=$1 and state='cancelled'",[id])).rows[0].n,2);
});

test('SMTP notification errors stay queued and can be retried after a lease or delay',async () => {
  const id=await start(), requestId=crypto.randomUUID();
  await emailRpc('begin',guest(id,{guest_email:'retry@example.com',code_hash:'f'.repeat(64),request_id:requestId}));
  await emailRpc('sent',guest(id,{request_id:requestId}));
  await emailRpc('verify',guest(id,{guest_email:'retry@example.com',code_hash:'f'.repeat(64)}));
  const job=await emailRpc('acquire',{conversation_id:id});
  await emailRpc('fail',{id:job.id,run_token:job.run_token});
  assert.equal((await emailRpc('acquire',{conversation_id:id})).empty,true);
  await db.query("update nearchat_private.email_outbox set next_attempt_at=clock_timestamp()-interval '1 second' where id=$1",[job.id]);
  const retried=await emailRpc('acquire',{conversation_id:id});
  assert.equal(retried.id,job.id); assert.notEqual(retried.run_token,job.run_token);
  await emailRpc('complete',{id:retried.id,run_token:retried.run_token});
  assert.equal((await emailRpc('acquire',{conversation_id:id})).empty,true);
  await emailRpc('disconnect',guest(id));
});

test('name-only chat, optional email verification, AI/admin mail, and offline cron work end to end',async () => {
  const createChatHandler=await loadHandler(), mails=[];
  const env=key=>({SUPABASE_URL:'https://example.supabase.co',SUPABASE_ANON_KEY:'anon-test',SUPABASE_SERVICE_ROLE_KEY:'service-test',OPENROUTER_API_KEY:'provider-test',NEARCHAT_EMAIL_WORKER_SECRET:'worker-test-secret-with-at-least-32-characters'}[key]);
  const client=()=>({auth:{getUser:async token=>token==='admin-a'?{data:{user:{id:a}}}:{error:true}},
    rpc:async(name,args)=>({data:name==='nearchat_email_dispatch'?await emailRpc(args.p_action,args.p_input):await rpc(args.p_action,args.p_input,args.p_actor)})});
  let rejectMail=false, checkedSmtp=0;
  const handler=createChatHandler({env,client,mailer:{configured:true,verify:async()=>{checkedSmtp++;if(rejectMail)throw new Error('SMTP unavailable');},send:async mail=>{if(rejectMail)throw new Error('SMTP unavailable');mails.push(mail);}},
    providerFetch:async()=>Response.json({choices:[{message:{content:JSON.stringify({scope:'neartech',answer:'NearRetail membantu mencatat stok dan transaksi.'})}}]})});
  const call=(action,payload={},token)=>handler(new Request('https://example.supabase.co/functions/v1/neartech-customer-chat',{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},body:JSON.stringify({action,...payload})}));
  const session={conversation_id:crypto.randomUUID(),guest_token:'b'.repeat(64)};
  const named=await (await call('start',{...session,guest_name:'Uji SMTP'})).json();
  assert.equal(named.conversation.profile_complete,true); assert.equal(named.email_available,true);
  assert.equal((await call('acquire',session)).status,400); assert.equal((await call('email_tick',{},'admin-a')).status,401);
  assert.equal((await call('email_check',{},'admin-a')).status,401);
  assert.equal((await call('ai_check',{},'admin-a')).status,401);
  const health=await call('ai_check',{},env('NEARCHAT_EMAIL_WORKER_SECRET'));
  assert.equal(health.status,200); assert.equal((await health.json()).ai_ready,true);
  assert.equal((await call('email_check',{},env('NEARCHAT_EMAIL_WORKER_SECRET'))).status,200);
  assert.equal(checkedSmtp,1); assert.equal(mails.length,0);
  const begun=await (await call('email_connect',{...session,guest_email:'connected@example.com'})).json();
  assert.equal(begun.email_verification_sent,true);
  const code=mails.at(-1).text.match(/\b\d{6}\b/)[0];
  assert.equal(JSON.stringify(begun).includes(code),false);
  assert.equal((await call('email_verify',{...session,guest_email:'connected@example.com',code:'wrong'})).status,400);
  const verified=await (await call('email_verify',{...session,guest_email:'connected@example.com',code})).json();
  assert.equal(verified.conversation.email_notifications_enabled,true);
  assert.equal(mails.length,2);
  await call('send',{...session,message:'Saya perlu aplikasi toko.',client_message_id:crypto.randomUUID()});
  assert.match(mails.at(-1).subject,/Asisten AI/);
  const claim=await (await call('claim',session,'admin-a')).json();
  await call('reply',{...session,claim_version:claim.conversation.claim_version,message:'Balasan staf.',client_message_id:crypto.randomUUID()},'admin-a');
  assert.match(mails.at(-1).subject,/Admin Neartech/);
  // Simulate a reply queued while no visitor browser is polling, then invoke the scheduled worker.
  await rpc('reply',{conversation_id:session.conversation_id,claim_version:claim.conversation.claim_version,message:'Balasan saat offline.',client_message_id:crypto.randomUUID()},a);
  const before=mails.length;
  assert.equal((await call('email_tick',{},env('NEARCHAT_EMAIL_WORKER_SECRET'))).status,202);
  assert.equal(mails.length,before+1); assert.match(mails.at(-1).text,/Balasan saat offline/);
  await call('email_disconnect',session);
  assert.equal((await (await call('poll',session)).json()).conversation.email_notifications_enabled,false);
  const failedSession={conversation_id:crypto.randomUUID(),guest_token:'d'.repeat(64)};
  await call('start',{...failedSession,guest_name:'Uji Gagal SMTP'}); rejectMail=true;
  assert.equal((await call('email_check',{},env('NEARCHAT_EMAIL_WORKER_SECRET'))).status,503);
  const failure=await call('email_connect',{...failedSession,guest_email:'failed@example.com'});
  assert.equal(failure.status,503); assert.equal((await failure.json()).error_code,'EMAIL_SEND_FAILED');
  assert.equal((await db.query('select count(*)::int n from nearchat_private.email_challenges where conversation_id=$1',[failedSession.conversation_id])).rows[0].n,0);
});
