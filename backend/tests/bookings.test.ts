import request from 'supertest';
import { app, registerUser, bearer, makeEvent, hours } from './helpers';
import { Event } from '../src/models/Event';
import { Booking } from '../src/models/Booking';

const book = (token: string, id: string, body: unknown) =>
  request(app).post(`/api/events/${id}/book`).set(bearer(token)).send(body as object);

describe('Booking', () => {
  it('books tickets, reduces seats and stores the booking record', async () => {
    const { token, id } = await registerUser();
    const ev = await makeEvent({ price: 99.99, seatsAvailable: 10 });
    const res = await book(token, ev.id, { tickets: 3 });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ user: id, event: ev.id, tickets: 3, totalPrice: 299.97, status: 'confirmed' });
    expect(res.body.bookedAt).toBeTruthy();
    expect((await Event.findById(ev.id))!.seatsAvailable).toBe(7);
  });

  it('snapshots the price at booking time', async () => {
    const { token } = await registerUser();
    const ev = await makeEvent({ price: 100 });
    const res = await book(token, ev.id, { tickets: 2 });
    await Event.updateOne({ _id: ev.id }, { price: 500 });
    expect((await Booking.findById(res.body._id))!.totalPrice).toBe(200);
  });

  it.each([[0], [-1], [1.5], ['2'], [null], [undefined]])(
    'rejects invalid ticket count %p without changing seats', async (tickets) => {
      const { token } = await registerUser();
      const ev = await makeEvent();
      const res = await book(token, ev.id, { tickets });
      expect(res.status).toBe(400);
      expect((await Event.findById(ev.id))!.seatsAvailable).toBe(10);
    });

  it('rejects more tickets than seats available', async () => {
    const { token } = await registerUser();
    const ev = await makeEvent({ seatsAvailable: 2 });
    const res = await book(token, ev.id, { tickets: 3 });
    expect(res.status).toBe(400);
    expect((await Event.findById(ev.id))!.seatsAvailable).toBe(2);
  });

  it('rejects booking a past event', async () => {
    const { token } = await registerUser();
    const ev = await makeEvent({ date: hours(-1) });
    expect((await book(token, ev.id, { tickets: 1 })).status).toBe(400);
  });

  it('returns 404 for unknown events and requires auth', async () => {
    const { token } = await registerUser();
    expect((await book(token, '64b64b64b64b64b64b64b64b', { tickets: 1 })).status).toBe(404);
    expect((await request(app).post('/api/events/abc/book').send({ tickets: 1 })).status).toBe(401);
  });

  it('never oversells under concurrent requests', async () => {
    const { token } = await registerUser();
    const ev = await makeEvent({ seatsAvailable: 5 });
    const results = await Promise.all(Array.from({ length: 8 }, () => book(token, ev.id, { tickets: 1 })));
    expect(results.filter((r) => r.status === 201)).toHaveLength(5);
    expect((await Event.findById(ev.id))!.seatsAvailable).toBe(0);
  });
});

describe('My bookings and cancellation', () => {
  it('lists only the logged-in user\'s bookings', async () => {
    const a = await registerUser('a@test.com');
    const b = await registerUser('b@test.com');
    const ev = await makeEvent();
    await book(a.token, ev.id, { tickets: 1 });
    await book(b.token, ev.id, { tickets: 2 });
    const res = await request(app).get('/api/bookings/me').set(bearer(a.token));
    expect(res.body).toHaveLength(1);
    expect(res.body[0].event.name).toBe('Rock Night');
  });

  it('cancels a booking and returns tickets to the event', async () => {
    const { token } = await registerUser();
    const ev = await makeEvent({ seatsAvailable: 10 });
    const booking = (await book(token, ev.id, { tickets: 4 })).body;
    const res = await request(app).post(`/api/bookings/${booking._id}/cancel`).set(bearer(token));
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('cancelled');
    expect((await Event.findById(ev.id))!.seatsAvailable).toBe(10);
  });

  it('cannot cancel twice (seats are returned only once)', async () => {
    const { token } = await registerUser();
    const ev = await makeEvent({ seatsAvailable: 10 });
    const booking = (await book(token, ev.id, { tickets: 4 })).body;
    await request(app).post(`/api/bookings/${booking._id}/cancel`).set(bearer(token));
    const again = await request(app).post(`/api/bookings/${booking._id}/cancel`).set(bearer(token));
    expect(again.status).toBe(409);
    expect((await Event.findById(ev.id))!.seatsAvailable).toBe(10);
  });

  it("forbids cancelling another user's booking", async () => {
    const a = await registerUser('a@test.com');
    const b = await registerUser('b@test.com');
    const ev = await makeEvent();
    const booking = (await book(a.token, ev.id, { tickets: 1 })).body;
    const res = await request(app).post(`/api/bookings/${booking._id}/cancel`).set(bearer(b.token));
    expect(res.status).toBe(403);
    expect((await Event.findById(ev.id))!.seatsAvailable).toBe(9);
  });

  it('cannot cancel once the event has started', async () => {
    const { token, id } = await registerUser();
    const ev = await makeEvent({ date: hours(-1) });
    const booking = await Booking.create({ user: id, event: ev.id, tickets: 1, totalPrice: 100 });
    const res = await request(app).post(`/api/bookings/${booking.id}/cancel`).set(bearer(token));
    expect(res.status).toBe(400);
  });

  it('returns 404 for unknown bookings', async () => {
    const { token } = await registerUser();
    const res = await request(app).post('/api/bookings/64b64b64b64b64b64b64b64b/cancel').set(bearer(token));
    expect(res.status).toBe(404);
  });
});
