type Environment = (key: string) => string | undefined;
type Mail = { to: string; subject: string; text: string; html: string; id: string };
type EmailRpc = (action: string, input: Record<string, unknown>) => Promise<any>;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] || c));

export function smtpSettings(env: Environment) {
  const host = env('NEARCHAT_SMTP_HOST')?.trim() || '';
  const port = Number(env('NEARCHAT_SMTP_PORT') || '465');
  const user = env('NEARCHAT_SMTP_USER') || '';
  const pass = env('NEARCHAT_SMTP_PASSWORD') || '';
  const from = env('NEARCHAT_EMAIL_FROM')?.trim() || '';
  // Supabase's hosted Edge Runtime blocks SMTP ports 25 and 587.
  const configured = Boolean(host && !/[\s/]/.test(host) && Number.isInteger(port) && port > 0 && port <= 65535 && ![25,587].includes(port)
    && user && pass && from.length <= 254 && emailPattern.test(from));
  return { host, port, user, pass, from, configured };
}

export function createSmtpMailer(env: Environment) {
  const settings = smtpSettings(env);
  async function withTransport(operation: (transport: any) => Promise<any>) {
    if (!settings.configured) throw new Error('Email unavailable');
    const { default: nodemailer } = await import('npm:nodemailer@10.6.2');
    const transport = nodemailer.createTransport({
      host:settings.host,port:settings.port,secure:settings.port === 465,requireTLS:settings.port !== 465,
      auth:{user:settings.user,pass:settings.pass},tls:{minVersion:'TLSv1.2',rejectUnauthorized:true},
      connectionTimeout:5000,greetingTimeout:5000,socketTimeout:10000,
      disableFileAccess:true,disableUrlAccess:true,logger:false,debug:false,
    });
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        operation(transport),
        new Promise((_,reject) => { timer = setTimeout(() => reject(new Error('SMTP timeout')),15000); }),
      ]);
    } finally { clearTimeout(timer); transport.close(); }
  }
  return {
    configured: settings.configured,
    async verify() { await withTransport(transport => transport.verify()); },
    async send(mail: Mail) {
      if (!settings.configured || !emailPattern.test(mail.to)) throw new Error('Email unavailable');
      const result = await withTransport(transport => transport.sendMail({
        from:{name:'Neartech',address:settings.from},to:mail.to,subject:mail.subject,text:mail.text,html:mail.html,
        messageId:`<nearchat-${mail.id}@${settings.from.split('@')[1]}>`,
      }));
      if (!result.accepted?.length || result.rejected?.length) throw new Error('SMTP recipient rejected');
    },
  };
}

export function verificationMail(recipient: string, code: string, id: string): Mail {
  if (!/^\d{6}$/.test(code)) throw new Error('Invalid verification code');
  return {to:recipient,id,subject:'Kode verifikasi email Neartech',
    text:`Kode verifikasi Neartech Anda: ${code}\n\nKode berlaku 10 menit. Gunakan kode ini di chat Neartech untuk mengaktifkan pembaruan email. Jika Anda tidak meminta kode ini, abaikan email ini.`,
    html:`<p>Kode verifikasi Neartech Anda:</p><p style="font-size:28px;font-weight:bold;letter-spacing:5px">${code}</p><p>Kode berlaku 10 menit. Gunakan kode ini di chat Neartech untuk mengaktifkan pembaruan email.</p><p>Jika Anda tidak meminta kode ini, abaikan email ini.</p>`,
  };
}

export function notificationMail(job: any, env: Environment): Mail {
  let site = 'https://neartech.id/';
  try { const url = new URL(env('NEARCHAT_SITE_URL') || site); if (url.protocol === 'https:') { url.hash='';url.search='';site=url.href; } } catch { /* keep public website */ }
  const subscribed = job.kind === 'subscribed';
  const heading = subscribed ? 'Pembaruan email chat Neartech sudah aktif' : `Balasan baru dari ${job.sender === 'admin' ? 'Admin Neartech' : 'Asisten AI Neartech'}`;
  const content = subscribed ? 'Anda akan menerima balasan baru dari AI dan admin untuk percakapan ini.' : String(job.content || '');
  const greeting = `Halo ${String(job.guest_name || 'Anda')},`;
  return {to:job.recipient,id:job.id,subject:heading,
    text:`${greeting}\n\n${heading}\n\n${content}\n\nLanjutkan percakapan: ${site}\nUntuk berhenti menerima pembaruan, buka tombol Email di chat lalu pilih Putuskan email.`,
    html:`<p>${escapeHtml(greeting)}</p><h2>${escapeHtml(heading)}</h2><p style="white-space:pre-wrap">${escapeHtml(content)}</p><p><a href="${escapeHtml(site)}">Lanjutkan percakapan di Neartech</a></p><p>Untuk berhenti menerima pembaruan, buka tombol Email di chat lalu pilih Putuskan email.</p>`,
  };
}

export async function drainEmailQueue(rpc: EmailRpc, mailer: {configured:boolean;send:(mail:Mail)=>Promise<void>}, env: Environment, conversationId?: string) {
  if (!mailer.configured) return;
  for (let index=0;index<5;index++) {
    const job = await rpc('acquire',conversationId ? {conversation_id:conversationId} : {});
    if (!job?.id) return;
    const identity = {id:job.id,run_token:job.run_token};
    try {
      const allowed = await rpc('authorize',identity);
      if (!allowed?.ok) continue;
      await mailer.send(notificationMail(job,env));
      await rpc('complete',identity);
    } catch {
      try { await rpc('fail',identity); } catch { /* the durable lease is retried by cron */ }
    }
  }
}
