import { z, ZodTypeAny } from 'zod';
import { CATEGORIES } from './models/Event';
import { badRequest } from './errors';

export function parse<T extends ZodTypeAny>(schema: T, data: unknown): z.infer<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    const first = result.error.issues[0];
    const path = first.path.join('.');
    throw badRequest(path ? `${path}: ${first.message}` : first.message, result.error.issues);
  }
  return result.data;
}

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

const eventFields = {
  eventCode: z.string().trim().min(1, 'Event code is required'),
  name: z.string().trim().min(1, 'Name is required'),
  venue: z.string().trim().min(1, 'Venue is required'),
  category: z.enum(CATEGORIES),
  date: z.coerce.date({ invalid_type_error: 'Valid date and time is required' }),
  price: z.coerce.number().min(0, 'Price cannot be negative'),
  seatsAvailable: z.coerce.number().int('Seats must be a whole number').min(0),
};
export const createEventSchema = z.object(eventFields);
export const updateEventSchema = z.object(eventFields).partial();

const wholeNumber = (label: string) =>
  z
    .number({ invalid_type_error: `${label} must be a whole number of at least 1`, required_error: `${label} is required` })
    .int(`${label} must be a whole number of at least 1`)
    .min(1, `${label} must be a whole number of at least 1`);

export const bookSchema = z.object({ tickets: wholeNumber('tickets') });
export const addSeatsSchema = z.object({ seats: wholeNumber('seats') });

export const searchSchema = z.object({
  name: z.string().optional(),
  venue: z.string().optional(),
  category: z.enum(CATEGORIES).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
});
