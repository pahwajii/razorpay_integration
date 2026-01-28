import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

// Import routes
import authRoutes from './routes/authRoutes.js';
import planRoutes from './routes/planRoutes.js';
import subscriptionRoutes from './routes/subscriptionRoutes.js';
import webhookRoutes from './routes/webhookRoutes.js'; // This route has its own parser

// --- Configuration ---
dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

// --- Database Connection ---
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log('MongoDB Connected...'))
.catch((err) => console.error('MongoDB Connection Error:', err));

// --- Middleware ---
app.use(cors());
app.use(express.urlencoded({ extended: true }));

// 1. Webhook Route
// This route *must* come BEFORE the global express.json() parser
// because it uses its own "raw body" parser defined in webhookRoutes.js
app.use('/api/webhooks', webhookRoutes);

// 2. Global JSON Parser
// This parser will apply to all routes defined *after* it.
app.use(express.json());

// 3. Other API Routes
app.use('/api/auth', authRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/subscriptions', subscriptionRoutes);

// --- Start Server ---
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});