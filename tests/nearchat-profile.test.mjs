import { test } from 'node:test';
import assert from 'node:assert/strict';
import { visitorProfileError, visitorEmailError, saveGuestSession, savedGuestSession, resumeGuestSession } from '../src/lib/nearchat.js';
import { chatErrorMessage } from '../src/lib/chatErrors.js';

test('starting chat requires only a valid name; optional email is validated separately',()=>{
  assert.equal(visitorProfileError({guest_name:'Dina Putri'}),'');
  for(const profile of [{},{guest_name:'A'},{guest_name:' '.repeat(3)}]) assert.ok(visitorProfileError(profile));
  assert.equal(visitorEmailError('dina+chat@example.co.id'),'');
  for(const email of [undefined,'','dina','a@b.c','a\n@example.com']) assert.ok(visitorEmailError(email));
});
test('saving the guest session does not persist their email address',()=>{
  const oldWindow=globalThis.window;
  const oldStorage=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  const values=new Map();
  globalThis.window={};
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{setItem:(key,value)=>values.set(key,value),getItem:key=>values.get(key),removeItem:key=>values.delete(key)}});
  try {
    saveGuestSession({conversation_id:'11111111-1111-4111-8111-111111111111',guest_token:'a'.repeat(64),started:true,profile_complete:true,guest_name:'Dina',guest_email:'dina@example.com'});
    assert.equal([...values.values()].join('').includes('dina@example.com'),false);
    assert.equal(savedGuestSession().profile_complete,true);
    assert.equal(savedGuestSession().guest_name,'Dina');
    saveGuestSession(null); assert.equal(savedGuestSession(),null);
  }finally{
    if(oldWindow===undefined)delete globalThis.window;else globalThis.window=oldWindow;
    if(oldStorage)Object.defineProperty(globalThis,'localStorage',oldStorage);else delete globalThis.localStorage;
  }
});
test('deployment, timeout and network errors use clear Indonesian messages',()=>{
  for(const [status,code,raw] of [[0,'','Failed to send a request to the Edge Function'],[404,'NOT_FOUND','Requested function was not found'],[503,'','Database error'],[0,'','TimeoutError']]) {
    const message=chatErrorMessage(status,code,raw);
    assert.equal(/Edge Function|Requested function|TimeoutError|Database error/.test(message),false);
    assert.ok(message.length>20);
  }
  assert.match(chatErrorMessage(428,'PROFILE_REQUIRED'),/nama Anda/);
  assert.match(chatErrorMessage(503,'EMAIL_UNAVAILABLE'),/email/);
  assert.equal(chatErrorMessage(403,'','Akun ini tidak memiliki akses admin chat.'),'Akun ini tidak memiliki akses admin chat.');
});

test('resuming a visitor restores the server identity and email status using only their session secret',async()=>{
  const session=Object.freeze({conversation_id:'11111111-1111-4111-8111-111111111111',guest_token:'a'.repeat(64),started:true,profile_complete:false,guest_name:'Nama lama'});
  const data={conversation:{id:session.conversation_id,guest_name:'Dina',profile_complete:true,email_notifications_enabled:true,guest_email:'dina@example.com'},messages:[{id:'message',content:'Riwayat sebelumnya'}]};
  const resumed=await resumeGuestSession(session,async(action,payload)=>{
    assert.equal(action,'poll');
    assert.deepEqual(payload,{conversation_id:session.conversation_id,guest_token:session.guest_token});
    return data;
  });
  assert.equal(resumed.session.guest_name,'Dina');
  assert.equal(resumed.session.profile_complete,true);
  assert.equal(resumed.session.guest_email,undefined);
  assert.equal(resumed.data,data);
});

test('a cached completion flag cannot override an incomplete profile on the server',async()=>{
  const session={conversation_id:'11111111-1111-4111-8111-111111111111',guest_token:'a'.repeat(64),started:true,profile_complete:true,guest_name:'Dina'};
  const resumed=await resumeGuestSession(session,async()=>({conversation:{id:session.conversation_id,guest_name:'Dina',profile_complete:false}}));
  assert.equal(resumed.session.profile_complete,false);
  assert.equal(session.profile_complete,true);
});

test('restore errors preserve the saved session so a temporary outage does not require re-entering a name',async()=>{
  const session=Object.freeze({conversation_id:'11111111-1111-4111-8111-111111111111',guest_token:'a'.repeat(64),started:true,profile_complete:true,guest_name:'Dina'});
  for(const status of [0,403,404,503]) {
    const failure=Object.assign(new Error('Test failure'),{status});
    await assert.rejects(resumeGuestSession(session,async()=>{throw failure;}),error=>error===failure);
    assert.equal(session.guest_name,'Dina');
    assert.equal(session.guest_token,'a'.repeat(64));
  }
});

test('restoring never accepts data from a different conversation',async()=>{
  const session={conversation_id:'11111111-1111-4111-8111-111111111111',guest_token:'a'.repeat(64),started:true};
  await assert.rejects(resumeGuestSession(session,async()=>({conversation:{id:'22222222-2222-4222-8222-222222222222',guest_name:'Other visitor',profile_complete:true}})),/dipulihkan/);
});
