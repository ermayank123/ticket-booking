import { isValidObjectId } from 'mongoose';
import { Event } from '../models/Event';
import { Booking } from '../models/Booking';
import { conflict, notFound, badRequest } from '../errors';

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function assertId(id: string, label = 'Event') {
  if (!isValidObjectId(id)) throw notFound(`${label} not found`);
}

function rethrowDuplicate(err: any): never {
  if (err?.code === 11000) throw conflict('An event with this event code already exists');
  throw err;
}

export interface SearchFilters {
  name?: string;
  venue?: string;
  category?: string;
  from?: Date;
  to?: Date;
  minPrice?: number;
  maxPrice?: number;
}

export class EventService {
  async create(data: Record<string, any>) {
    try {
      return await Event.create(data);
    } catch (err) {
      rethrowDuplicate(err);
    }
  }

  async listUpcoming(includePast = false) {
    const filter = includePast ? {} : { date: { $gt: new Date() } };
    return Event.find(filter).sort({ date: 1 });
  }

  async search(f: SearchFilters) {
    const q: Record<string, any> = {};
    if (f.name) q.name = { $regex: escapeRegex(f.name), $options: 'i' };
    if (f.venue) q.venue = { $regex: escapeRegex(f.venue), $options: 'i' };
    if (f.category) q.category = f.category;
    if (f.minPrice !== undefined || f.maxPrice !== undefined) {
      q.price = {};
      if (f.minPrice !== undefined) q.price.$gte = f.minPrice;
      if (f.maxPrice !== undefined) q.price.$lte = f.maxPrice;
    }
    // Only upcoming events, further narrowed by the optional date range.
    const date: Record<string, Date> = { $gt: new Date() };
    if (f.from && f.from > date.$gt) date.$gte = f.from;
    if (f.to) date.$lte = f.to;
    q.date = date;
    return Event.find(q).sort({ date: 1 });
  }

  async update(id: string, data: Record<string, any>) {
    assertId(id);
    try {
      const event = await Event.findByIdAndUpdate(id, data, { new: true, runValidators: true });
      if (!event) throw notFound('Event not found');
      return event;
    } catch (err) {
      rethrowDuplicate(err);
    }
  }

  async remove(id: string) {
    assertId(id);
    const event = await Event.findByIdAndDelete(id);
    if (!event) throw notFound('Event not found');
  }

  async addSeats(id: string, seats: number) {
    assertId(id);
    if (!Number.isInteger(seats) || seats < 1) throw badRequest('seats must be a whole number of at least 1');
    const event = await Event.findByIdAndUpdate(id, { $inc: { seatsAvailable: seats } }, { new: true });
    if (!event) throw notFound('Event not found');
    return event;
  }
}

export { Booking };
