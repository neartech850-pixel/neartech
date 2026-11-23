import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0'

serve(async (req) => {
  try {
    const data = await req.json();

    // 1. Verifikasi Status Transaksi dari Midtrans
    const transactionStatus = data.transaction_status;
    const orderId = data.order_id;
    
    // Status 'settlement' (uang masuk) atau 'capture' (kartu kredit berhasil)
    if (transactionStatus === 'settlement' || transactionStatus === 'capture') {
      
      // 2. Hubungkan ke Database Supabase menggunakan Service Role Key
      // (Bisa mem-bypass RLS untuk update data)
      const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
      const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
      
      if (!supabaseUrl || !supabaseServiceKey) {
        throw new Error('Supabase environment variables are missing');
      }

      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      // 3. Update status pesanan di nr_orders menjadi Lunas
      const { error: updateError } = await supabase
        .from('nr_orders')
        .update({ status: 'Lunas' }) // Sesuaikan dengan tipe enum order_status Anda
        .eq('id', orderId);

      if (updateError) {
        console.error('Gagal update tabel nr_orders:', updateError);
        throw updateError;
      }
      
      // Opsional: Anda juga bisa mengupdate tabel nr_payments di sini
      // ...
    }

    // Wajib mengembalikan respons 200 OK ke Midtrans agar Midtrans tidak melakukan retry terus-menerus
    return new Response(JSON.stringify({ status: 'success' }), { 
      status: 200, 
      headers: { 'Content-Type': 'application/json' } 
    });

  } catch (error) {
    console.error('Webhook Error:', error.message);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
})
