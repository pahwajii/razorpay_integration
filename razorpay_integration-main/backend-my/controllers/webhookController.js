// /backend/controllers/webhookController.js
import crypto from 'crypto';
import User from '../models/userModel.js';
import WebhookEvent from '../models/webhookEventModel.js';

export const handleRazorpayWebhook = async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!signature) {
    return res.status(400).send('Webhook signature missing.');
  }
  
  let generated_signature;
  try {
    generated_signature = crypto
      .createHmac('sha256', secret)
      .update(req.rawBody) // <-- We get rawBody from the route's parser
      .digest('hex');

  } catch (hmacError) {
     console.error("Webhook HMAC Error:", hmacError);
     return res.status(500).send('Failed to generate HMAC.');
  }

  if (generated_signature !== signature) {
    console.warn('Invalid webhook signature received.');
    return res.status(400).send('Invalid webhook signature.');
  }

  // --- Signature is valid, process event ---
  const event = req.body.event;
  const payload = req.body.payload;
  const eventId = req.body.event_id || crypto.createHash('sha256').update(req.rawBody).digest('hex');

  try {
    await WebhookEvent.create({ eventId, event });
  } catch (idempotencyError) {
    if (idempotencyError?.code === 11000) {
      console.warn(`Duplicate webhook ignored. eventId=${eventId}`);
      return res.status(200).send('Duplicate webhook ignored.');
    }
    console.error('Idempotency check failed:', idempotencyError);
    return res.status(500).send('Failed to record webhook.');
  }

  console.log(`Webhook Received: ${event}`);
  
  try {
    let user;
    let subscriptionId;
    
    if (payload.subscription && payload.subscription.entity) {
        subscriptionId = payload.subscription.entity.id;
        user = await User.findOne({ razorpaySubscriptionId: subscriptionId });
    } else if (event === 'subscription.charged' && payload.payment && payload.payment.entity) {
        const payment = payload.payment.entity;
        if (payment.subscription_id) {
             subscriptionId = payment.subscription_id;
             user = await User.findOne({ razorpaySubscriptionId: subscriptionId });
        }
    }
    
    if (!user) {
      console.warn(`Webhook for event ${event} received, but no user found for sub ID: ${subscriptionId}`);
      return res.status(200).send('Webhook processed, user not found.');
    }

    switch (event) {
      case 'subscription.charged':
        user.subscriptionStatus = 'active';
        await user.save();
        console.log(`Subscription renewed for user: ${user.email}`);
        break;
        
      case 'subscription.cancelled':
      case 'subscription.halted':
        user.subscriptionStatus = 'inactive';
        user.role = 'free';
        await user.save();
        console.log(`Subscription ${event} for user: ${user.email}. Role set to free.`);
        break;
    }

    res.status(200).send('Webhook processed successfully.');
  
  } catch (error) {
    console.error(`Webhook handling error for event ${event}:`, error);
    res.status(500).send('Error processing webhook.');
  }
};
