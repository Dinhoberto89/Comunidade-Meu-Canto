/* ============================================================
   STRIPE INTEGRATION
   ============================================================ */

import Stripe from 'stripe';

const stripeSecretKey = import.meta.env.STRIPE_SECRET_KEY;
const stripePublishableKey = import.meta.env.STRIPE_PUBLISHABLE_KEY;
const stripePriceIdMonthly = import.meta.env.STRIPE_PRICE_ID_MONTHLY;
const stripeWebhookSecret = import.meta.env.STRIPE_WEBHOOK_SECRET;

if (!stripeSecretKey) {
  console.warn('⚠️ STRIPE_SECRET_KEY not set. Payments will not work.');
}

export const stripe = new Stripe(stripeSecretKey || 'sk_test_placeholder', {
  apiVersion: '2024-04-10',
  typescript: true,
});

export const STRIPE_CONFIG = {
  publishableKey: stripePublishableKey,
  priceIdMonthly: stripePriceIdMonthly,
  webhookSecret: stripeWebhookSecret,
};

/* ---- CHECKOUT SESSION ---- */
export interface CreateCheckoutSessionParams {
  customerId?: string;
  customerEmail?: string;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
  metadata?: Record<string, string>;
  trialPeriodDays?: number;
}

export async function createCheckoutSession(params: CreateCheckoutSessionParams) {
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [
      {
        price: params.priceId,
        quantity: 1,
      },
    ],
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    customer: params.customerId,
    customer_email: params.customerEmail,
    metadata: params.metadata,
    subscription_data: params.trialPeriodDays ? {
      trial_period_days: params.trialPeriodDays,
      metadata: params.metadata,
    } : {
      metadata: params.metadata,
    },
    allow_promotion_codes: true,
    billing_address_collection: 'required',
    locale: 'pt-BR',
  });

  return session;
}

/* ---- BILLING PORTAL ---- */
export interface CreatePortalSessionParams {
  customerId: string;
  returnUrl: string;
}

export async function createPortalSession(params: CreatePortalSessionParams) {
  const session = await stripe.billingPortal.sessions.create({
    customer: params.customerId,
    return_url: params.returnUrl,
  });

  return session;
}

/* ---- CUSTOMER MANAGEMENT ---- */
export async function getOrCreateCustomer(email: string, name?: string, metadata?: Record<string, string>) {
  const existingCustomers = await stripe.customers.list({
    email,
    limit: 1,
  });

  if (existingCustomers.data.length > 0) {
    return existingCustomers.data[0];
  }

  return stripe.customers.create({
    email,
    name,
    metadata,
  });
}

export async function getCustomer(customerId: string) {
  return stripe.customers.retrieve(customerId);
}

export async function updateCustomer(customerId: string, params: Stripe.CustomerUpdateParams) {
  return stripe.customers.update(customerId, params);
}

/* ---- SUBSCRIPTION MANAGEMENT ---- */
export async function getSubscription(subscriptionId: string) {
  return stripe.subscriptions.retrieve(subscriptionId);
}

export async function cancelSubscription(subscriptionId: string, atPeriodEnd: boolean = true) {
  if (atPeriodEnd) {
    return stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: true,
    });
  }
  return stripe.subscriptions.cancel(subscriptionId);
}

export async function resumeSubscription(subscriptionId: string) {
  return stripe.subscriptions.update(subscriptionId, {
    cancel_at_period_end: false,
  });
}

export async function updateSubscription(subscriptionId: string, params: Stripe.SubscriptionUpdateParams) {
  return stripe.subscriptions.update(subscriptionId, params);
}

/* ---- WEBHOOK HANDLERS ---- */
export interface WebhookEventHandlers {
  onSubscriptionCreated?: (subscription: Stripe.Subscription) => Promise<void>;
  onSubscriptionUpdated?: (subscription: Stripe.Subscription) => Promise<void>;
  onSubscriptionDeleted?: (subscription: Stripe.Subscription) => Promise<void>;
  onInvoicePaid?: (invoice: Stripe.Invoice) => Promise<void>;
  onInvoicePaymentFailed?: (invoice: Stripe.Invoice) => Promise<void>;
  onCustomerCreated?: (customer: Stripe.Customer) => Promise<void>;
  onCustomerUpdated?: (customer: Stripe.Customer) => Promise<void>;
}

export async function handleWebhookEvent(
  event: Stripe.Event,
  handlers: WebhookEventHandlers
) {
  switch (event.type) {
    case 'customer.subscription.created':
      if (handlers.onSubscriptionCreated) {
        await handlers.onSubscriptionCreated(event.data.object as Stripe.Subscription);
      }
      break;

    case 'customer.subscription.updated':
      if (handlers.onSubscriptionUpdated) {
        await handlers.onSubscriptionUpdated(event.data.object as Stripe.Subscription);
      }
      break;

    case 'customer.subscription.deleted':
      if (handlers.onSubscriptionDeleted) {
        await handlers.onSubscriptionDeleted(event.data.object as Stripe.Subscription);
      }
      break;

    case 'invoice.paid':
      if (handlers.onInvoicePaid) {
        await handlers.onInvoicePaid(event.data.object as Stripe.Invoice);
      }
      break;

    case 'invoice.payment_failed':
      if (handlers.onInvoicePaymentFailed) {
        await handlers.onInvoicePaymentFailed(event.data.object as Stripe.Invoice);
      }
      break;

    case 'customer.created':
      if (handlers.onCustomerCreated) {
        await handlers.onCustomerCreated(event.data.object as Stripe.Customer);
      }
      break;

    case 'customer.updated':
      if (handlers.onCustomerUpdated) {
        await handlers.onCustomerUpdated(event.data.object as Stripe.Customer);
      }
      break;

    default:
      console.log(`Unhandled Stripe event type: ${event.type}`);
  }
}

/* ---- UTILITIES ---- */
export function formatAmountForDisplay(amount: number, currency: string = 'brl'): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(amount / 100);
}

export function formatAmountForStripe(amount: number, currency: string = 'brl'): number {
  return Math.round(amount * 100);
}

/* ---- SUBSCRIPTION STATUS MAPPING ---- */
export const SUBSCRIPTION_STATUS_LABELS: Record<Stripe.Subscription.Status, string> = {
  active: 'Ativa',
  past_due: 'Atrasada',
  canceled: 'Cancelada',
  incomplete: 'Incompleta',
  incomplete_expired: 'Expirada',
  trialing: 'Período de teste',
  unpaid: 'Não paga',
  paused: 'Pausada',
};

export function getSubscriptionStatusLabel(status: Stripe.Subscription.Status): string {
  return SUBSCRIPTION_STATUS_LABELS[status] || status;
}