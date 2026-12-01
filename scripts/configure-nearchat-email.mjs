// Provision server-only SMTP secrets and a scheduled worker. Never log or persist credential values.
import net from 'node:net';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import dotenv from 'dotenv';

const config={};
for(const path of ['.env','.env.local']) {
  try { Object.assign(config,dotenv.parse(await readFile(path,'utf8'))); } catch { /* optional local file */ }
}
const required=['NEARCHAT_SMTP_HOST','NEARCHAT_SMTP_PORT','NEARCHAT_SMTP_USER','NEARCHAT_SMTP_PASSWORD','NEARCHAT_EMAIL_FROM'];
const missing=required.filter(key=>!config[key]?.trim());
if(missing.length) { console.error(`SMTP belum lengkap: ${missing.join(', ')}. Nilai kredensial tidak ditampilkan.`);process.exit(1); }
const port=Number(config.NEARCHAT_SMTP_PORT);
if(!Number.isInteger(port)||port<1||port>65535||[25,587].includes(port)) throw new Error('Gunakan port SMTP yang didukung Edge Functions, misalnya 465; port 25 dan 587 diblokir.');
if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(config.NEARCHAT_EMAIL_FROM)) throw new Error('NEARCHAT_EMAIL_FROM harus berupa satu alamat email pengirim.');
if(required.some(key=>/[\r\n]/.test(config[key]))) throw new Error('Konfigurasi SMTP tidak boleh mengandung baris baru.');
if(process.argv[2]!=='--apply') { console.log('Konfigurasi SMTP lokal lengkap. Belum ada secret diunggah atau email dikirim.');process.exit(0); }
const cli=process.argv[3];
if(process.platform!=='win32'||!cli?.endsWith('supabase.exe')) throw new Error('Gunakan helper ini di Windows dengan path CLI Supabase resmi.');
const project='ranthrosluvnmgfdkdld';
const secret=randomBytes(32).toString('hex');
async function pipeCommand(content,args) {
  const path=`\\\\.\\pipe\\nearchat-email-${process.pid}-${randomBytes(6).toString('hex')}`;
  const server=net.createServer(socket=>{socket.on('error',()=>{});socket.end(content);});
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(path,resolve);});
  const child=spawn(cli,args(path),{windowsHide:true,stdio:['ignore','pipe','pipe']});
  // Discard both streams: CLI failures may include secret-bearing input diagnostics.
  child.stdout.resume();child.stderr.resume();
  const timer=setTimeout(()=>child.kill(),55000);
  try {
    const code=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',resolve);});
    if(code!==0) throw new Error('Konfigurasi backend gagal; keluaran berisi kredensial disembunyikan. Jalankan kembali setelah koneksi pulih.');
  } finally { clearTimeout(timer);server.close(); }
}
const secretEntries=required.map(key=>`${key}=${JSON.stringify(config[key])}`);
secretEntries.push(`NEARCHAT_EMAIL_WORKER_SECRET=${secret}`);
if(config.NEARCHAT_SITE_URL) {
  const site=new URL(config.NEARCHAT_SITE_URL);
  if(site.protocol!=='https:') throw new Error('NEARCHAT_SITE_URL harus memakai HTTPS.');
  secretEntries.push(`NEARCHAT_SITE_URL=${site.href}`);
}
await pipeCommand(secretEntries.join('\n')+'\n',path=>['secrets','set',`--remote=${project}`,'--env-file',path,'--yes']);
console.log('Konfigurasi SMTP tersimpan sebagai secret server. Tidak ada nilai kredensial ditampilkan.');
const checked=await fetch(`https://${project}.supabase.co/functions/v1/neartech-customer-chat`,{
  method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${secret}`},
  body:JSON.stringify({action:'email_check'}),signal:AbortSignal.timeout(25000),
});
if(!checked.ok || (await checked.json()).smtp_ready!==true) throw new Error('Secret sudah tersimpan, tetapi koneksi/autentikasi SMTP belum lolos pemeriksaan. Tidak ada email uji dikirim.');
console.log('Koneksi TLS dan autentikasi SMTP berhasil diverifikasi dari server; tidak mengirim email.');
const sql=`
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;
create extension if not exists supabase_vault with schema vault;
do $vault$
declare secret_id uuid;
begin
  select id into secret_id from vault.secrets where name='nearchat_email_worker';
  if secret_id is null then
    perform vault.create_secret('${secret}','nearchat_email_worker','NearChat scheduled email worker');
  else
    perform vault.update_secret(secret_id,'${secret}');
  end if;
end $vault$;
select cron.schedule('nearchat-email-every-minute','* * * * *',$job$
  select net.http_post(
    url:='https://${project}.supabase.co/functions/v1/neartech-customer-chat',
    headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer ' ||
      (select decrypted_secret from vault.decrypted_secrets where name='nearchat_email_worker' limit 1)),
    body:='{"action":"email_tick"}'::jsonb,timeout_milliseconds:=5000
  );
$job$);
`;
await pipeCommand(sql,path=>['db','query',`--remote=${project}`,'--file',path,'--yes','--output','json']);
console.log('Worker notifikasi dijadwalkan setiap menit. Tidak ada email uji dikirim.');
