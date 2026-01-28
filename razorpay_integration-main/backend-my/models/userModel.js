// /backend/models/userModel.js
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  role: {
    type: String,
    enum: ['free', 'trial', 'premium_399', 'premium_higher'],
    default: 'free',
  },
  trialEnds: {
    type: Date,
  },
  razorpayCustomerId: {
    type: String,
  },
  razorpaySubscriptionId: {
    type: String,
  },
  subscriptionStatus: {
    type: String,
    default: 'inactive',
  },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
export default User;