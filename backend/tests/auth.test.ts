import request from 'supertest';
import { app, registerUser } from './helpers';

describe('Auth', () => {
  it('registers a user and returns a token (role is always "user")', async () => {
    const res = await request(app).post('/api/auth/register')
      .send({ name: 'A', email: 'a@test.com', password: 'secret123', role: 'admin' });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.role).toBe('user');
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('rejects duplicate emails', async () => {
    await registerUser('dup@test.com');
    const res = await request(app).post('/api/auth/register')
      .send({ name: 'B', email: 'DUP@test.com', password: 'secret123' });
    expect(res.status).toBe(409);
  });

  it('validates registration input', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: '', email: 'bad', password: '1' });
    expect(res.status).toBe(400);
  });

  it('logs in with correct credentials and rejects wrong password', async () => {
    await registerUser('login@test.com');
    const ok = await request(app).post('/api/auth/login').send({ email: 'login@test.com', password: 'secret123' });
    expect(ok.status).toBe(200);
    expect(ok.body.token).toBeTruthy();
    const bad = await request(app).post('/api/auth/login').send({ email: 'login@test.com', password: 'wrong' });
    expect(bad.status).toBe(401);
  });

  it('protects event routes without a token', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(401);
  });
});
