/* ============================================================
   STRIPE CHECKOUT SESSION ENDPOINT
   ============================================================ */

import type { APIRoute } from 'astro';
import { supabase } from '../../../lib/supabase/client';
import { stripe, createCheckoutSession, getOrCreateCustomer } from '../../../lib/stripe/stripe';

export const POST: APIRoute = async ({ request, locals }) => {
  // Get user from session (set by middleware)
  const user = locals.user;

  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const { priceId, successUrl, cancelUrl } = await request.json();

    const priceIdToUse = priceId || import.meta.env.STRIPE_PRICE_ID_MONTHLY;

    if (!priceIdToUse) {
      return new Response(JSON.stringify({ error: 'Price ID not configured' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Get or create Stripe customer
    const customer = await getOrCreateCustomer(user.email, user.user_metadata?.full_name || user.email, {
      student_id: user.id,
    });

    // Check if user already has an active subscription
    const { data: existingSub } = await supabase
      .from('subscriptions')
      .select('stripe_subscription_id, status')
      .eq('student_id', user.id)
      .single();

    if (existingSub?.stripe_subscription_id && ['active', 'trialing', 'past_due'].includes(existingSub.status)) {
      // Redirect to billing portal instead
      const portalSession = await stripe.billingPortal.sessions.create({
        customer: customer.id,
        return_url: cancelUrl || `${import.meta.env.PUBLIC_APP_URL}/dashboard`,
      });

      return new Response(JSON.stringify({ url: portalSession.url }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Create checkout session
    const session = await createCheckoutSession({
      customerId: customer.id,
      priceId: priceIdToUse,
      successUrl: successUrl || `${import.meta.env.PUBLIC_APP_URL}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: cancelUrl || `${import.meta.env.PUBLIC_APP_URL}/dashboard`,
      metadata: {
        student_id: user.id,
        source: 'dashboard',
      },
      trialPeriodDays: 7, // 7-day trial
    });

    return new Response(JSON.stringify({ sessionId: session.id, url: session.url }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Checkout session error:', error);
    return new Response(JSON.stringify({ error: 'Failed to create checkout session' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};