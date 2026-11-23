import { isSupabaseConfigured, supabase } from './supabaseClient';

export async function customerChatRequest(action, payload = {}) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Layanan chat belum dikonfigurasi.');
  }
  const { data, error } = await supabase.functions.invoke('neartech-customer-chat', {
    body: { action, ...payload },
  });
  if (error) {
    let message = error.message || 'Layanan chat belum tersedia.';
    try {
      const body = await error.context?.json();
      if (body?.error) message = body.error;
    } catch {
      // Keep the transport error if the response is not JSON.
    }
    throw new Error(message);
  }
  if (data?.error) throw new Error(data.error);
  return data;
}
