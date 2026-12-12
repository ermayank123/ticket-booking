import { Router } from 'express';
import { AuthService } from '../services/authService';
import { asyncHandler } from '../middleware/error';
import { parse, registerSchema, loginSchema } from '../validation';

const router = Router();
const service = new AuthService();

router.post('/register', asyncHandler(async (req, res) => {
  res.status(201).json(await service.register(parse(registerSchema, req.body)));
}));

router.post('/login', asyncHandler(async (req, res) => {
  res.json(await service.login(parse(loginSchema, req.body)));
}));

export default router;
