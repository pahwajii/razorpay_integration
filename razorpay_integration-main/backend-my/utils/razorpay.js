// /backend/utils/razorpay.js
import Razorpay from 'razorpay';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Razorpay
export const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// --- NEW VERSION ---
// We now read the plans from your .env file
export const hardcodedPlans = [
  {
    // This is your '₹399 Starter Plan'
    id: process.env.RAZORPAY_PLAN_STARTER_399, // <-- Reads 'plan_Re44bSOOIuviYC'
    name: '₹399 Starter Plan',
    amount: 39900,
    currency: 'INR',
    role: 'premium_399', // This is the role for the 399 plan
  },
  {
    // This is your '₹699 Pro Plan'
    id: process.env.RAZORPAY_PLAN_PRO_699, // <-- Reads 'plan_Re4497GHFmOWh2'
    name: '₹699 Pro Plan',
    amount: 69900,
    currency: 'INR',
    role: 'premium_higher', // This is the role for the 699 plan
  },
];

// Map of Plan IDs to Roles (This code remains the same but is now dynamic)
export const planRoleMap = hardcodedPlans.reduce((acc, plan) => {
  acc[plan.id] = plan.role;
  return acc;
}, {});