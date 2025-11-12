// /backend/routes/authRoutes.js
import express from 'express';
import { registerOrLogin } from '../controllers/authController.js';

const router = express.Router();

router.post('/register-or-login', registerOrLogin);

export default router;