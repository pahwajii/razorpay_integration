// /backend/controllers/authController.js
import User from '../models/userModel.js';
import { razorpay } from '../utils/razorpay.js';
import generateToken from '../utils/generateToken.js';

export const registerOrLogin = async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: 'Email is required' });
  }

  try {
    let user = await User.findOne({ email });

    if (!user) {
      // --- New User Flow ---
      // ... (rest of new user flow is fine)
      let customer;
      try {
        customer = await razorpay.customers.create({
          email: email,
          fail_existing: 0,
        });
      } catch (razorpayError) {
        console.error('Razorpay customer creation failed:', razorpayError);
        const customers = await razorpay.customers.all({ email: email });
        if (customers.items && customers.items.length > 0) {
          customer = customers.items[0];
        } else {
          return res.status(500).json({ message: 'Failed to create Razorpay customer' });
        }
      }

      // 1 MINUTE TRIAL
      const trialEnds = new Date(Date.now() + 1 * 60 * 1000); 

      user = new User({
        email,
        role: 'trial',
        trialEnds,
        razorpayCustomerId: customer.id,
      });
      await user.save();
      console.log(`New user created with trial: ${email}`);

    } else {
      // --- Existing User Flow ---
      console.log(`[DEBUG] Existing user login: ${email}`); // <-- DEBUG 1
      console.log(`[DEBUG] User role is: ${user.role}`); // <-- DEBUG 2
      console.log(`[DEBUG] Trial ends at: ${user.trialEnds}`); // <-- DEBUG 3
      console.log(`[DEBUG] Current time is: ${new Date()}`); // <-- DEBUG 4

      // Check if trial expired
      if (user.role === 'trial' && user.trialEnds < new Date()) {
        user.role = 'free';
        await user.save();
        console.log(`!!!!!!!!!!!!!!!!! TRIAL EXPIRED for user: ${email}`);
      }
    }

    // Generate and send token
    const token = generateToken(user);
    res.json({ token });

  } catch (error) {
    console.error('Auth Error:', error);
    res.status(500).json({ message: 'Server error during authentication' });
  }
};