/* ============================================================
   STRIPE BILLING PORTAL ENDPOINT
   ============================================================ */

import type { APIRoute } from 'astro';
import { supabase } from '../../../lib/supabase/client';
import { stripe, createPortalSession } from '../../../lib/stripe/stripe';

export const POST: APIRoute = async ({ request, locals }) => {
  const user = locals.user;

  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const { returnUrl } = await request.json();

    // Get customer ID from subscription record
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('stripe_customer_id')
      .eq('student_id', user.id)
      .single();

    let customerId = subscription?.stripe_customer_id;

    // If no customer ID in subscription, try to find by email
    if (!customerId) {
      const customers = await stripe.customers.list({
        email: user.email,
        limit: 1,
      });

      if (customers.data.length > 0) {
        customerId = customers.data[0].id;
      } else {
        // Create new customer
        const customer = await stripe.customers.create({
          email: user.email,
          name: user.user_metadata?.full_name || user.email,
          metadata: { student_id: user.id },
        });
        customerId = customer.id;
      }
    }

    if (!customerId) {
      return new Response(JSON.stringify({ error: 'Customer not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const session = await createPortalSession({
      customerId,
      returnUrl: returnUrl || `${import.meta.env.PUBLIC_APP_URL}/dashboard`,
    });

    return new Response(JSON.stringify({ url: session.url }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Billing portal error:', error);
    return new Response(JSON.stringify({ error: 'Failed to create portal session' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};