import { Router } from 'express';
import Stripe from 'stripe';
import { env } from '../config/env.js';
import { failure } from '../controllers/auth.controller.js';
import { requireJwt } from '../middleware/auth.middleware.js';

export const paymentRoutes = Router();
const key = process.env.STRIPE_SECRET_KEY;
const price = process.env.STRIPE_PRICE_ID;
const stripe = /^(sk|rk)_test_/.test(key ?? '') && /^price_/.test(price ?? '') ? new Stripe(key) : null;

paymentRoutes.post('/payments/create-checkout-session', requireJwt, async (_req, res) => {
  if (!stripe) return failure(res, 503, 'CHECKOUT_UNAVAILABLE', 'Configure Stripe Test Mode.');
  const origin = new URL(env.frontendOrigin).origin;
  const configuredPrice = await stripe.prices.retrieve(price);
  const session = await stripe.checkout.sessions.create({
    mode: configuredPrice.type === 'recurring' ? 'subscription' : 'payment',
    line_items: [{ price, quantity: 1 }],
    client_reference_id: res.locals.userId,
    success_url: origin + '/success?session_id={CHECKOUT_SESSION_ID}',
    cancel_url: origin + '/dashboard?checkout=canceled'
  });
  if (session.livemode || !session.url)
    return failure(res, 502, 'CHECKOUT_UNAVAILABLE', 'Test checkout unavailable.');
  return res.json({ url: session.url });
});

paymentRoutes.get('/payments/checkout-sessions/:sessionId', requireJwt, async (req, res) => {
  if (!stripe) return failure(res, 503, 'CHECKOUT_UNAVAILABLE', 'Configure Stripe Test Mode.');
  const { sessionId } = req.params;
  const missing = () => failure(res, 404, 'NOT_FOUND', 'Checkout session unavailable.');
  if (!/^cs_test_[a-zA-Z0-9]+$/.test(sessionId)) return missing();
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.livemode || session.client_reference_id !== res.locals.userId || !['subscription', 'payment'].includes(session.mode))
      return missing();
    return res.json({ paid: session.status === 'complete' && session.payment_status === 'paid' });
  } catch (error) {
    if (error.statusCode === 404 || error.code === 'resource_missing') return missing();
    throw error;
  }
});
