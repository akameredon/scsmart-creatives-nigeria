import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const allowedOrigins = new Set([
  'https://smart-creatives-nigeria.vercel.app',
  'https://smart-creatives-nigeria-macdonaldakadonye-8369s-projects.vercel.app',
]);
const json = (body: unknown, status = 200, origin = '') =>
  new Response(JSON.stringify(body), { status, headers: {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Vary': 'Origin', 'Content-Type': 'application/json',
  }});

Deno.serve(async (req) => {
  const requestOrigin = req.headers.get('Origin') ?? '';
  const origin = allowedOrigins.has(requestOrigin) ? requestOrigin : '';
  if (req.method === 'OPTIONS') {
    if (!origin) return new Response('Origin not allowed', { status: 403 });
    return new Response(null, { status: 204, headers: {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Vary': 'Origin',
    }});
  }
  if (req.method !== 'POST') return json({ error: 'Method not allowed.' }, 405, origin);
  if (!origin) return json({ error: 'Origin not allowed.' }, 403, origin);

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const paystackKey = Deno.env.get('PAYSTACK_SECRET_KEY');
  if (!supabaseUrl || !serviceKey) return json({ error: 'Service is not configured.' }, 503, origin);
  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  let payload: any;
  try { payload = await req.json(); } catch { return json({ error: 'Invalid request.' }, 400, origin); }

  if (payload.action === 'interest') {
    const name = String(payload.contact_name ?? '').trim().slice(0,120);
    const email = String(payload.email ?? '').trim().toLowerCase();
    const organisation = String(payload.organisation ?? '').trim().slice(0,180);
    const message = String(payload.message ?? '').trim().slice(0,3000);
    const type = String(payload.interest_type ?? 'individual_sponsor');
    if (!name || !/^\S+@\S+\.\S+$/.test(email) || payload.consent_to_follow_up !== true) {
      return json({ error: 'Enter your name and valid email, then consent to follow-up.' }, 400, origin);
    }
    if (!['individual_sponsor','organisation','grant_programme','equipment_partner','mentor_partner','other'].includes(type)) {
      return json({ error: 'Choose a valid enquiry type.' }, 400, origin);
    }
    const { error } = await admin.from('smart_creatives_sponsor_interests').insert({
      contact_name: name, organisation: organisation || null, email, message: message || null,
      interest_type: type, consent_to_follow_up: true, status: 'new',
    });
    if (error) {
      console.error('Sponsor enquiry save failed:', error.message);
      return json({ error: 'We could not save your enquiry. Please try again.' }, 500, origin);
    }
    return json({ saved: true, message: 'Thank you. Your permission to follow up has been recorded.' }, 200, origin);
  }

  if (payload.action !== 'initialize') return json({ error: 'Unsupported action.' }, 400, origin);
  if (!paystackKey) return json({ error: 'Payment service is not configured. No payment has been taken.' }, 503, origin);

  const amountMinor = Number(payload.amount_minor);
  const currency = String(payload.currency ?? 'NGN');
  const destination = String(payload.destination_type ?? '');
  const participantId = payload.participant_id ? String(payload.participant_id) : null;
  const category = payload.programme_category ? String(payload.programme_category) : null;
  const donorEmail = String(payload.donor_email ?? '').trim().toLowerCase();
  const donorName = String(payload.donor_name ?? '').trim().slice(0,120);
  const recognition = ['anonymous','thank_you','progress_updates'].includes(payload.recognition_choice)
    ? payload.recognition_choice : 'anonymous';

  if (!Number.isSafeInteger(amountMinor) || amountMinor < 5000) {
    return json({ error: 'The minimum online contribution is ₦50. Enter an amount of at least ₦50.' }, 400, origin);
  }
  if (currency !== 'NGN') return json({ error: 'Only NGN checkout is currently enabled. USD support is not yet verified for this payment account.' }, 400, origin);
  if (!/^\S+@\S+\.\S+$/.test(donorEmail)) return json({ error: 'Enter a valid email address for your receipt.' }, 400, origin);
  if (!['general','participant','programme'].includes(destination)) return json({ error: 'Choose where your contribution should go.' }, 400, origin);
  if (destination === 'participant') {
    if (!participantId || category) return json({ error: 'Choose one learner before payment.' }, 400, origin);
    const { data: learner, error } = await admin.from('smart_creatives_participants')
      .select('id').eq('id', participantId).eq('status','published').eq('profile_consent',true).maybeSingle();
    if (error || !learner) return json({ error: 'This learner is not currently accepting sponsorship.' }, 404, origin);
  } else if (destination === 'programme') {
    const allowed = new Set(['smartphone_graphic_design','canva_social_design','ai_creative','digital_illustration','freelancing','connectivity','equipment','general_learning']);
    if (!category || !allowed.has(category) || participantId) return json({ error: 'Choose a valid programme fund.' }, 400, origin);
  } else if (participantId || category) {
    return json({ error: 'General contributions cannot be assigned to a learner or track.' }, 400, origin);
  }

  const { data: donation, error: insertError } = await admin.from('smart_creatives_donations').insert({
    donor_name: donorName || null, donor_email: donorEmail, destination_type: destination,
    participant_id: participantId, programme_category: category, amount_minor: amountMinor,
    currency, recognition_choice: recognition, payment_provider: 'paystack', payment_status: 'pending',
  }).select('id, amount_minor, currency').single();
  if (insertError || !donation) {
    console.error('Donation intent creation failed:', insertError?.message);
    return json({ error: 'We could not prepare your contribution. No payment has been taken.' }, 500, origin);
  }
  const reference = 'scn_' + donation.id.replaceAll('-','') + '_' + crypto.randomUUID().replaceAll('-','').slice(0,10);
  try {
    const response = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + paystackKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: donorEmail, amount: amountMinor, currency: 'NGN', reference,
        callback_url: 'https://smart-creatives-nigeria.vercel.app/?payment=return',
        metadata: { donation_id: donation.id, destination_type: destination, participant_id: participantId, programme_category: category },
      }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result?.status || !result.data?.authorization_url) {
      await admin.from('smart_creatives_donations').update({ payment_status: 'failed' }).eq('id', donation.id);
      return json({ error: 'The payment provider could not start checkout. No payment has been taken.' }, 502, origin);
    }
    const { error: refError } = await admin.from('smart_creatives_donations')
      .update({ provider_reference: reference, checkout_url: result.data.authorization_url, updated_at: new Date().toISOString() })
      .eq('id', donation.id);
    if (refError) return json({ error: 'Checkout reference could not be saved. Please contact support before retrying.' }, 500, origin);
    return json({ checkout_url: result.data.authorization_url, reference, donation_id: donation.id }, 200, origin);
  } catch (e) {
    console.error('Paystack initialize failed:', e);
    await admin.from('smart_creatives_donations').update({ payment_status: 'failed' }).eq('id', donation.id);
    return json({ error: 'Payment provider unavailable. No payment has been taken.' }, 502, origin);
  }
});