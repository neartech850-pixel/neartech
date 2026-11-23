import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);

async function run() {
  const { data } = await supabase.from('students').select('class_name');
  const uniqueClasses = [...new Set(data.filter(d => d.class_name).map(d => d.class_name))];
  
  for (const name of uniqueClasses) {
    const { data: existing } = await supabase.from('classes').select('name').eq('name', name).maybeSingle();
    if (!existing) {
      const { error } = await supabase.from('classes').insert({ name: name, status: 'active' });
      if (error) {
        console.error('Failed to insert', name, error);
      } else {
        console.log('Inserted:', name);
      }
    } else {
      console.log('Already exists:', name);
    }
  }
}
run();
