import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Helper to save consultation / contact inquiries
export async function submitContactLead(leadData) {
  const timestamp = new Date().toISOString();
  const payload = {
    ...leadData,
    created_at: timestamp,
    source: 'neartech_landing_page'
  };

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('leads')
        .insert([payload]);
      
      if (error) throw error;
      return { success: true, data, storedIn: 'supabase' };
    } catch (err) {
      console.warn('Supabase insert failed, saving locally:', err);
    }
  }

  // Fallback to localStorage for development & demo without Supabase configured yet
  try {
    const existing = JSON.parse(localStorage.getItem('neartech_leads') || '[]');
    existing.unshift(payload);
    localStorage.setItem('neartech_leads', JSON.stringify(existing));
    return { success: true, data: payload, storedIn: 'local_storage' };
  } catch (e) {
    console.error('Failed to save lead locally:', e);
    return { success: false, error: e };
  }
}
