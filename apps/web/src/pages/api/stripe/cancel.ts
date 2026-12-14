/* ============================================================
   STRIPE CANCEL SUBSCRIPTION ENDPOINT
   ============================================================ */

import type { APIRoute } from 'astro';
import { supabase } from '../../../lib/supabase/client';
import { stripe, cancelSubscription } from '../../../lib/stripe/stripe';

export const POST: APIRoute = async ({ locals }) => {
  const user = locals.user;

  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    // Get user's subscription
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('stripe_subscription_id')
      .eq('student_id', user.id)
      .single();

    if (!subscription?.stripe_subscription_id) {
      return new Response(JSON.stringify({ error: 'No active subscription found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Cancel at period end
    await cancelSubscription(subscription.stripe_subscription_id, true);

    // Update local record
    await supabase
      .from('subscriptions')
      .update({
        cancel_at_period_end: true,
        updated_at: new Date().toISOString(),
      })
      .eq('stripe_subscription_id', subscription.stripe_subscription_id);

    // Log audit
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'subscription_cancel_requested',
      resource_type: 'subscription',
      resource_id: subscription.stripe_subscription_id,
    });

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Cancel subscription error:', error);
    return new Response(JSON.stringify({ error: 'Failed to cancel subscription' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};