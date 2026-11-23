import { serve } from "https://deno.land/std@0.177.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight request
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { orderId, amount } = await req.json()
    
    if (!orderId || !amount) {
      throw new Error('orderId and amount are required')
    }

    // Ambil MIDTRANS_SERVER_KEY dari environment variable Supabase (Vault)
    // Ingat untuk set ini nanti menggunakan: supabase secrets set MIDTRANS_SERVER_KEY=SB-Mid-server-xxx
    const serverKey = Deno.env.get('MIDTRANS_SERVER_KEY');
    if (!serverKey) {
      throw new Error('MIDTRANS_SERVER_KEY is not set in Edge Function secrets');
    }

    const encodedKey = btoa(serverKey + ':');

    // Karena format kunci Sandbox terbaru tidak selalu berawalan SB-, kita paksa menggunakan URL Sandbox
    const midtransApiUrl = 'https://api.sandbox.midtrans.com/v2/charge';

    const midtransRes = await fetch(midtransApiUrl, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': `Basic ${encodedKey}`
      },
      body: JSON.stringify({
        payment_type: "gopay", // Gopay otomatis membuat kode QRIS
        transaction_details: {
          order_id: orderId.toString(),
          gross_amount: Math.round(amount) // Midtrans butuh angka bulat (integer)
        }
      })
    })

    const result = await midtransRes.json();

    return new Response(
      JSON.stringify(result),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: midtransRes.ok ? 200 : 400 
      }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    )
  }
})
