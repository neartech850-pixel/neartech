import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
const source=await readFile(new URL('../supabase/functions/neartech-customer-chat/email.ts',import.meta.url),'utf8');
const {smtpSettings,verificationMail,notificationMail}=await import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`);
const settings={NEARCHAT_SMTP_HOST:'smtp.example.com',NEARCHAT_SMTP_PORT:'465',NEARCHAT_SMTP_USER:'sender@example.com',NEARCHAT_SMTP_PASSWORD:'test-only-password',NEARCHAT_EMAIL_FROM:'sender@example.com'};

test('SMTP stays unavailable until credentials are complete and rejects blocked ports and invalid senders',()=>{
  assert.equal(smtpSettings(key=>settings[key]).configured,true);
  for(const key of ['NEARCHAT_SMTP_HOST','NEARCHAT_SMTP_USER','NEARCHAT_SMTP_PASSWORD','NEARCHAT_EMAIL_FROM']) {
    assert.equal(smtpSettings(name=>name===key?'':settings[name]).configured,false);
  }
  for(const port of ['25','587','0','65536','invalid']) assert.equal(smtpSettings(key=>key==='NEARCHAT_SMTP_PORT'?port:settings[key]).configured,false);
  assert.equal(smtpSettings(key=>key==='NEARCHAT_EMAIL_FROM'?'sender@example.com\r\nBcc: other@example.com':settings[key]).configured,false);
});

test('verification email contains a six-digit code and no conversation transcript',()=>{
  const mail=verificationMail('visitor@example.com','123456','test-message');
  assert.match(mail.text,/123456/); assert.match(mail.text,/10 menit/);
  assert.equal(mail.to,'visitor@example.com');
  assert.throws(()=>verificationMail('visitor@example.com','<script>','test-message'));
});

test('notification email escapes visitor content and links only to an HTTPS public website',()=>{
  const mail=notificationMail({recipient:'visitor@example.com',id:'job',kind:'reply',sender:'admin',guest_name:'<img src=x>',content:'<script>alert("x")</script>'},key=>key==='NEARCHAT_SITE_URL'?'javascript:alert(1)':undefined);
  assert.equal(mail.html.includes('<script>'),false); assert.equal(mail.html.includes('<img'),false);
  assert.match(mail.html,/&lt;script&gt;/); assert.match(mail.html,/https:\/\/neartech.id/);
  assert.match(mail.subject,/Admin Neartech/);
  const linked=notificationMail({recipient:'visitor@example.com',id:'job',kind:'subscribed'},()=> 'https://neartech.id/?guest_token=secret#private');
  assert.equal(linked.html.includes('guest_token'),false); assert.equal(linked.html.includes('#private'),false);
});
