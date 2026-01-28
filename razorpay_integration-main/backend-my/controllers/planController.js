// /backend/controllers/planController.js
import { hardcodedPlans } from '../utils/razorpay.js';

export const getPlans = (req, res) => {
  res.json(hardcodedPlans);
};