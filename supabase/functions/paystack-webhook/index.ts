import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

async function hmacSha512(secret: string, body: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-512' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body));
  return Array.from(new Uint8Array(signature)).map(b => b.toString(16).padStart(2, '0')).join('');
}
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return result === 0;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  const secret = Deno.env.get('PAYSTACK_SECRET_KEY');
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!secret || !supabaseUrl || !serviceKey) {
    console.error('Webhook configuration is incomplete.');
    return json({ error: 'Webhook is not configured.' }, 503);
  }
  const rawBody = await req.text();
  const signature = req.headers.get('x-paystack-signature') ?? '';
  if (!signature) return json({ error: 'Missing payment signature.' }, 401);
  const expectedSignature = await hmacSha512(secret, rawBody);
  if (!safeEqual(signature, expectedSignature)) return json({ error: 'Invalid payment signature.' }, 401);

  let event: any;
  try { event = JSON.parse(rawBody); } catch { return json({ error: 'Invalid JSON.' }, 400); }
  if (event.event !== 'charge.success' || !event.data?.reference) return json({ received: true });

  const reference = String(event.data.reference);
  try {
    const verifyResponse = await fetch('https://api.paystack.co/transaction/verify/' + encodeURIComponent(reference), {
      headers: { Authorization: 'Bearer ' + secret },
    });
    const verified = await verifyResponse.json().catch(() => null);
    if (!verifyResponse.ok || !verified?.status || verified.data?.status !== 'success' ||
        verified.data?.reference !== reference || !Number.isSafeInteger(verified.data?.amount) ||
        verified.data.amount <= 0) {
      console.error('Paystack verification did not confirm the payment.');
      return json({ error: 'Payment verification failed.' }, 400);
    }

    const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

    // Smart Creatives donations use their own reference prefix and ledger.
    if (reference.startsWith('scn_')) {
      const { data: donation, error: findError } = await admin.from('smart_creatives_donations')
        .select('id, amount_minor, currency, payment_status')
        .eq('provider_reference', reference).maybeSingle();
      if (findError || !donation) return json({ error: 'Donation reference was not found.' }, 404);
      if (donation.payment_status === 'paid') return json({ received: true, alreadyApplied: true });
      if (verified.data.amount !== donation.amount_minor || verified.data.currency !== donation.currency) {
        return json({ error: 'Verified amount or currency does not match donation record.' }, 400);
      }
      const { error: updateError } = await admin.from('smart_creatives_donations')
        .update({ payment_status: 'paid', paid_at: new Date().toISOString(), updated_at: new Date().toISOString() })
        .eq('id', donation.id).eq('payment_status', 'pending');
      if (updateError) {
        console.error('Smart Creatives donation update failed:', updateError.message);
        return json({ error: 'Payment verified; donation allocation needs retry.' }, 500);
      }
      return json({ received: true, smartCreativesDonation: true, allocated: true });
    }

    // Preserve the existing Academy membership payment flow.
    if (verified.data.currency !== 'NGN') return json({ error: 'Invalid verified payment currency.' }, 400);
    const { data, error } = await admin.rpc('apply_verified_payment', {
      p_reference: reference,
      p_amount_kobo: verified.data.amount,
      p_currency: verified.data.currency,
      p_provider_status: verified.data.status,
    });
    if (error) {
      console.error('Membership payment application failed:', error.message);
      return json({ error: 'Payment verified, but membership processing needs retry.' }, 500);
    }
    return json({ received: true, applied: data });
  } catch (error) {
    console.error('Webhook processing failed:', error instanceof Error ? error.message : 'Unknown error');
    return json({ error: 'Temporary processing failure. Please retry.' }, 500);
  }
});