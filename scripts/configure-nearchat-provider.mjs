// Transfer the existing local OpenRouter configuration to Supabase through an
// in-memory Windows named pipe. No credentials in argv, files, or console output.
import net from 'node:net';
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import dotenv from 'dotenv';
if (process.platform !== 'win32') throw new Error('This helper uses a Windows named pipe.');
const config = {};
for (const path of ['.env','.env.local']) {
  try { Object.assign(config,dotenv.parse(await readFile(path,'utf8'))); } catch { /* optional file */ }
}
const key = config.OPENROUTER_API_KEY || config.VITE_OPENROUTER_API_KEY;
if (!key || /DISABLED|YOUR_|PLACEHOLDER/i.test(key)) throw new Error('OpenRouter lokal belum dikonfigurasi.');
const model = config.OPENROUTER_MODEL || config.VITE_OPENROUTER_MODEL || 'openrouter/free';
if (/[\r\n]/.test(key + model)) throw new Error('Konfigurasi tidak valid.');
const pipe = `\\\\.\\pipe\\neartech-nearchat-${process.pid}`;
const server = net.createServer(socket => { socket.on('error',()=>{}); socket.end(`OPENROUTER_API_KEY=${key}\nOPENROUTER_MODEL=${model}\n`); });
await new Promise((resolve,reject) => { server.once('error',reject); server.listen(pipe,resolve); });
const executable = process.argv[2];
if (!executable?.endsWith('supabase.exe')) { server.close(); throw new Error('Pass the installed official Supabase CLI executable.'); }
const child = spawn(executable,['secrets','set','--remote=ranthrosluvnmgfdkdld','--env-file',pipe,'--yes'],{windowsHide:true,stdio:['ignore','pipe','pipe']});
let output = '';
child.stdout.on('data',chunk => { output += chunk; }); child.stderr.on('data',chunk => { output += chunk; });
const timeout = setTimeout(()=>child.kill(),55000);
const code = await new Promise((resolve,reject) => { child.once('error',reject); child.once('exit',resolve); }).finally(()=>{clearTimeout(timeout);server.close();});
if (code !== 0) { process.stderr.write(output.replaceAll(key,'[REDACTED]')); process.exitCode = 1; }
else console.log('OpenRouter server secret configured. Credential values were not printed or written to disk.');
