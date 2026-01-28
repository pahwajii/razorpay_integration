// /backend/controllers/subscriptionController.js
import User from '../models/userModel.js';
import { razorpay, planRoleMap } from '../utils/razorpay.js';
import generateToken from '../utils/generateToken.js';
import crypto from 'crypto';

export const createSubscription = async (req, res) => {
  const { planId } = req.body;
  const userId = req.user.id; // From authMiddleware

  if (!planId) {
    return res.status(400).json({ message: 'Plan ID is required' });
  }

  try {
    const user = await User.findById(userId);
    if (!user || !user.razorpayCustomerId) {
      return res.status(404).json({ message: 'User or Razorpay customer not found' });
    }

    const subscription = await razorpay.subscriptions.create({
      plan_id: planId,
      customer_id: user.razorpayCustomerId,
      total_count: 12,
      quantity: 1,
    });
    
    res.json({
      subscription_id: subscription.id,
      razorpayKey: process.env.RAZORPAY_KEY_ID,
    });

  } catch (error) {
    console.error('Create Subscription Error:', error);
    res.status(500).json({ message: 'Failed to create subscription', error: error.message });
  }
};

export const verifySubscription = async (req, res) => {
  const {
    razorpay_payment_id,
    razorpay_subscription_id,
    razorpay_signature,
  } = req.body;
  
  const userId = req.user.id;

  const generated_signature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(razorpay_payment_id + '|' + razorpay_subscription_id)
    .digest('hex');

  if (generated_signature !== razorpay_signature) {
    return res.status(400).json({ message: 'Invalid payment signature' });
  }

  try {
    const subscription = await razorpay.subscriptions.fetch(razorpay_subscription_id);
    const planId = subscription.plan_id;
    
    const newRole = planRoleMap[planId];
    if (!newRole) {
      throw new Error('Could not map plan ID to a valid role.');
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        razorpaySubscriptionId: razorpay_subscription_id,
        subscriptionStatus: 'active',
        role: newRole,
        trialEnds: null,
      },
      { new: true }
    );

    const token = generateToken(updatedUser);

    res.json({
      message: 'Subscription successful!',
      token: token,
    });

  } catch (error) {
    console.error('Verification Error:', error);
    res.status(500).json({ message: 'Failed to verify subscription', error: error.message });
  }
};