import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { plans } from '@/lib/plans';
function getNextBillingDate() {
  const now = Date.now();
  const year = new Date().getUTCFullYear();
  const minimumBuffer = 35 * 60 * 1000;

  for (const y of [year, year + 1]) {
    for (const month of [2, 5, 8, 11]) {
      const billingDate = Date.UTC(
        y, month, 15, 23, 59, 59
      );

      if (billingDate > now + minimumBuffer) {
        return Math.floor(billingDate / 1000);
      }
    }
  }

  throw new Error('Unable to calculate billing date');
}
export async function POST(request: Request) {
  try {
    if (!process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY.includes('replace_me')) {
      return NextResponse.json({ error: 'Stripe is not connected yet. Add real Stripe keys in Vercel.' }, { status: 400 });
    }


    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2024-06-20' });
    const body = await request.json();
    console.log('CHECKOUT BODY', body);
    const plan = plans.find((item) => item.tier === body.tier && item.billing === body.billing);

    if (!plan) return NextResponse.json({ error: 'Invalid plan selected.' }, { status: 400 });

    const priceId = process.env[plan.priceEnv];

    if (!priceId || priceId.includes('replace_me')) {
      return NextResponse.json({ error: `Missing Stripe Price ID for ${plan.name}.` }, { status: 400 });
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
const billingDate = getNextBillingDate();
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      expires_at: Math.min(
  Math.floor(Date.now() / 1000) + 86400,
  billingDate - 60
),
      line_items: [
        { price: priceId, quantity: 1 },
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'US Shipping',
            },
            unit_amount: 999,
            recurring: {
              interval: plan.billing === 'quarterly' ? 'month' : 'year',
              interval_count: plan.billing === 'quarterly' ? 3 : 1,
            },
          },
          quantity: 1,
        },
      ],
      customer_email: body.email || undefined,
      billing_address_collection: 'required',
      shipping_address_collection: { allowed_countries: ['US'] },
      allow_promotion_codes: true,
      submit_type: 'subscribe',
      success_url: `${siteUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/#membership`,
      metadata: {
        brand: 'BANGERS',
        userId: body.userId || '',
        email: body.email || '',
        tier: plan.tier,
        membershipName: plan.name,
        printSize: plan.size,
        billingCycle: plan.billing,
      },
     subscription_data: {
  billing_cycle_anchor: billingDate,
  proration_behavior: 'none',
  metadata: {
          brand: 'BANGERS',
          userId: body.userId || '',
          email: body.email || '',
          tier: plan.tier,
          membershipName: plan.name,
          printSize: plan.size,
          billingCycle: plan.billing,
        },
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
  console.error('CHECKOUT ERROR:', error);

  const message =
    error instanceof Error
      ? error.message
      : 'Unable to create checkout session';

  return NextResponse.json({ error: message }, { status: 400 });
}
}
