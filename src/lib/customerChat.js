import { isSupabaseConfigured, supabase } from './supabaseClient';
import { chatErrorMessage } from './chatErrors';

export async function customerChatRequest(action, payload = {}) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Layanan chat belum dikonfigurasi.');
  }
  let data, error;
  try {
    ({ data, error } = await supabase.functions.invoke('neartech-customer-chat', {
      body: { action, ...payload }, signal: AbortSignal.timeout(20000),
    }));
  } catch {
    const failure = new Error(chatErrorMessage(0));
    failure.status = 0;
    throw failure;
  }
  if (error) {
    let message = error.message || 'Layanan chat belum tersedia.';
    let status = error.context?.status || 0;
    let code = '';
    try {
      const body = await error.context?.json();
      if (body?.error) message = body.error;
      if (typeof body?.code === 'number') status = body.code;
      code = body?.error_code || (typeof body?.code === 'string' ? body.code : '');
    } catch {
      // Keep the transport error if the response is not JSON.
    }
    const failure = new Error(chatErrorMessage(status, code, message));
    failure.status = status;
    failure.code = code;
    throw failure;
  }
  if (data?.error) {
    const failure = new Error(chatErrorMessage(data.code || 400, data.error_code, data.error));
    failure.status = typeof data.code === 'number' ? data.code : 400;
    failure.code = data.error_code || '';
    throw failure;
  }
  return data;
}
