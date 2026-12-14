/* ============================================================
   STRIPE WEBHOOK ENDPOINT
   ============================================================ */

import type { APIRoute } from 'astro';
import type Stripe from 'stripe';
import { stripe, handleWebhookEvent } from '@meucanto/lib/stripe/stripe';
import { createServerClient } from '@meucanto/lib/supabase/client';

export const POST: APIRoute = async ({ request }) => {
  const webhookSecret = import.meta.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error('STRIPE_WEBHOOK_SECRET not configured');
    return new Response('Webhook secret not configured', { status: 500 });
  }

  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return new Response('Missing stripe-signature header', { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return new Response('Webhook signature verification failed', { status: 400 });
  }

  // Log webhook event for audit
  const adminClient = createServerClient();
  await adminClient.from('stripe_webhook_events').insert({
    stripe_event_id: event.id,
    event_type: event.type,
    payload: event.data.object as any,
    processed: false,
  }).catch(console.error);

  try {
    await handleWebhookEvent(event, {
      // SUBSCRIPTION CREATED
      async onSubscriptionCreated(subscription) {
        const customerId = subscription.customer as string;
        const studentId = subscription.metadata.student_id;

        if (!studentId) {
          console.error('No student_id in subscription metadata');
          return;
        }

        // Update or create subscription record
        await adminClient.from('subscriptions').upsert({
          student_id: studentId,
          stripe_customer_id: customerId,
          stripe_subscription_id: subscription.id,
          stripe_price_id: subscription.items.data[0]?.price.id,
          status: subscription.status,
          current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
          current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
          cancel_at_period_end: subscription.cancel_at_period_end,
          trial_start: subscription.trial_start ? new Date(subscription.trial_start * 1000).toISOString() : null,
          trial_end: subscription.trial_end ? new Date(subscription.trial_end * 1000).toISOString() : null,
          metadata: subscription.metadata,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'student_id' });

        // Update student status to active
        await adminClient.from('students').update({
          status: 'active',
          updated_at: new Date().toISOString(),
        }).eq('id', studentId);

        // Log audit
        await adminClient.from('audit_logs').insert({
          action: 'subscription_created',
          resource_type: 'subscription',
          resource_id: subscription.id,
          new_data: { subscription_id: subscription.id, student_id: studentId },
        });
      },

      // SUBSCRIPTION UPDATED
      async onSubscriptionUpdated(subscription) {
        const studentId = subscription.metadata.student_id;

        if (!studentId) return;

        await adminClient.from('subscriptions').update({
          stripe_price_id: subscription.items.data[0]?.price.id,
          status: subscription.status,
          current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
          current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
          cancel_at_period_end: subscription.cancel_at_period_end,
          canceled_at: subscription.canceled_at ? new Date(subscription.canceled_at * 1000).toISOString() : null,
          metadata: subscription.metadata,
          updated_at: new Date().toISOString(),
        }).eq('stripe_subscription_id', subscription.id);

        // Update student status based on subscription
        const statusMap: Record<string, string> = {
          active: 'active',
          past_due: 'active', // Still active but past due
          canceled: 'cancelled',
          incomplete: 'pending',
          trialing: 'active',
          unpaid: 'suspended',
        };

        await adminClient.from('students').update({
          status: (statusMap[subscription.status] as any) || 'active',
          updated_at: new Date().toISOString(),
        }).eq('id', studentId);

        // Log audit
        await adminClient.from('audit_logs').insert({
          action: 'subscription_updated',
          resource_type: 'subscription',
          resource_id: subscription.id,
          new_data: { status: subscription.status, cancel_at_period_end: subscription.cancel_at_period_end },
        });
      },

      // SUBSCRIPTION DELETED (canceled)
      async onSubscriptionDeleted(subscription) {
        const studentId = subscription.metadata.student_id;

        if (!studentId) return;

        await adminClient.from('subscriptions').update({
          status: 'canceled',
          canceled_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }).eq('stripe_subscription_id', subscription.id);

        await adminClient.from('students').update({
          status: 'cancelled',
          updated_at: new Date().toISOString(),
        }).eq('id', studentId);

        // Log audit
        await adminClient.from('audit_logs').insert({
          action: 'subscription_canceled',
          resource_type: 'subscription',
          resource_id: subscription.id,
          new_data: { student_id: studentId },
        });
      },

      // INVOICE PAID
      async onInvoicePaid(invoice) {
        const subscriptionId = invoice.subscription as string;
        if (!subscriptionId) return;

        const subscription = await stripe.subscriptions.retrieve(subscriptionId);
        const studentId = subscription.metadata.student_id;

        if (!studentId) return;

        // Log successful payment
        await adminClient.from('audit_logs').insert({
          action: 'invoice_paid',
          resource_type: 'invoice',
          resource_id: invoice.id,
          new_data: {
            amount: invoice.amount_paid,
            currency: invoice.currency,
            student_id: studentId,
            subscription_id: subscriptionId,
          },
        });
      },

      // INVOICE PAYMENT FAILED
      async onInvoicePaymentFailed(invoice) {
        const subscriptionId = invoice.subscription as string;
        if (!subscriptionId) return;

        const subscription = await stripe.subscriptions.retrieve(subscriptionId);
        const studentId = subscription.metadata.student_id;

        if (!studentId) return;

        // Log failed payment
        await adminClient.from('audit_logs').insert({
          action: 'invoice_payment_failed',
          resource_type: 'invoice',
          resource_id: invoice.id,
          new_data: {
            amount: invoice.amount_due,
            currency: invoice.currency,
            attempt_count: invoice.attempt_count,
            student_id: studentId,
            subscription_id: subscriptionId,
          },
        });

        // TODO: Send notification to student about failed payment
      },

      // CUSTOMER CREATED
      async onCustomerCreated(customer) {
        // Customer metadata should contain student_id
        const studentId = customer.metadata.student_id;
        if (studentId) {
          await adminClient.from('students').update({
            stripe_customer_id: customer.id,
            updated_at: new Date().toISOString(),
          }).eq('id', studentId);
        }
      },
    });

    // Mark webhook event as processed
    await adminClient.from('stripe_webhook_events').update({
      processed: true,
      processed_at: new Date().toISOString(),
    }).eq('stripe_event_id', event.id);

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Webhook handler error:', error);

    // Mark webhook event as failed
    await adminClient.from('stripe_webhook_events').update({
      processed: true,
      processed_at: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Unknown error',
    }).eq('stripe_event_id', event.id);

    return new Response('Webhook handler failed', { status: 500 });
  }
};