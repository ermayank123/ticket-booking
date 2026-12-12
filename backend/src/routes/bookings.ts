import { Router } from 'express';
import { BookingService } from '../services/bookingService';
import { asyncHandler } from '../middleware/error';
import { authenticate } from '../middleware/auth';

const router = Router();
const service = new BookingService();

router.use(authenticate);

router.get('/me', asyncHandler(async (req, res) => {
  res.json(await service.listForUser(req.user!.id));
}));

router.post('/:id/cancel', asyncHandler(async (req, res) => {
  res.json(await service.cancel(req.user!.id, req.params.id));
}));

export default router;
