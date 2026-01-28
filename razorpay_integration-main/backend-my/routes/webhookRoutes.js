// /backend/routes/webhookRoutes.js
import express from 'express';
import { handleRazorpayWebhook } from '../controllers/webhookController.js';

const router = express.Router();

// This route uses a special JSON parser to get the raw body for signature verification
router.post(
  '/razorpay', 
  express.json({
    verify: (req, res, buf) => {
      req.rawBody = buf; // Save the raw body
    }
  }),
  handleRazorpayWebhook
);

export default router;