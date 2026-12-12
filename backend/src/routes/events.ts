import { Router } from 'express';
import { EventService } from '../services/eventService';
import { BookingService } from '../services/bookingService';
import { asyncHandler } from '../middleware/error';
import { authenticate, requireAdmin } from '../middleware/auth';
import {
  parse, createEventSchema, updateEventSchema, bookSchema, addSeatsSchema, searchSchema,
} from '../validation';

const router = Router();
const events = new EventService();
const bookings = new BookingService();

router.use(authenticate);

router.post('/', requireAdmin, asyncHandler(async (req, res) => {
  res.status(201).json(await events.create(parse(createEventSchema, req.body)));
}));

router.get('/', asyncHandler(async (req, res) => {
  const includePast = req.user?.role === 'admin' && req.query.includePast === 'true';
  res.json(await events.listUpcoming(includePast));
}));

// Must be declared before '/:id' routes.
router.get('/search', asyncHandler(async (req, res) => {
  res.json(await events.search(parse(searchSchema, req.query)));
}));

router.put('/:id', requireAdmin, asyncHandler(async (req, res) => {
  res.json(await events.update(req.params.id, parse(updateEventSchema, req.body)));
}));

router.delete('/:id', requireAdmin, asyncHandler(async (req, res) => {
  await events.remove(req.params.id);
  res.status(204).send();
}));

router.post('/:id/book', asyncHandler(async (req, res) => {
  const { tickets } = parse(bookSchema, req.body);
  res.status(201).json(await bookings.book(req.user!.id, req.params.id, tickets));
}));

router.post('/:id/add-seats', requireAdmin, asyncHandler(async (req, res) => {
  const { seats } = parse(addSeatsSchema, req.body);
  res.json(await events.addSeats(req.params.id, seats));
}));

export default router;
