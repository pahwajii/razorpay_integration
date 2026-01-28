// /backend-my/routes/subscriptionRoutes.js
import express from 'express';
import { createSubscription, verifySubscription } from '../controllers/subscriptionController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes here are protected
router.post('/create', authMiddleware, createSubscription);
router.post('/verify', authMiddleware, verifySubscription);

export default router;