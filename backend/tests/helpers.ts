import request from 'supertest';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app';
import { User } from '../src/models/User';
import { Event } from '../src/models/Event';

export const app = createApp();
const hours = (n: number) => new Date(Date.now() + n * 3600 * 1000);

export async function registerUser(email = 'user@test.com') {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Test User', email, password: 'secret123' });
  return { token: res.body.token as string, id: res.body.user.id as string };
}

export async function createAdmin() {
  await User.create({
    name: 'Admin', email: 'admin@test.com', role: 'admin',
    passwordHash: await bcrypt.hash('secret123', 4),
  });
  const res = await request(app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'secret123' });
  return res.body.token as string;
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

export function makeEvent(overrides: Record<string, unknown> = {}) {
  return Event.create({
    eventCode: 'EVT-1', name: 'Rock Night', venue: 'Arena', category: 'concert',
    date: hours(48), price: 100, seatsAvailable: 10, ...overrides,
  });
}
export { hours };
