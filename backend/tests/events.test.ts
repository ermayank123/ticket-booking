import request from 'supertest';
import { app, registerUser, createAdmin, bearer, makeEvent, hours } from './helpers';

const payload = (o: Record<string, unknown> = {}) => ({
  eventCode: 'NEW-1', name: 'Jazz Evening', venue: 'Blue Hall', category: 'concert',
  date: hours(72).toISOString(), price: 50, seatsAvailable: 20, ...o,
});

describe('Events - admin CRUD', () => {
  it('lets an admin create an event', async () => {
    const admin = await createAdmin();
    const res = await request(app).post('/api/events').set(bearer(admin)).send(payload());
    expect(res.status).toBe(201);
    expect(res.body.eventCode).toBe('NEW-1');
  });

  it('forbids normal users from create/update/delete/add-seats', async () => {
    const { token } = await registerUser();
    const ev = await makeEvent();
    expect((await request(app).post('/api/events').set(bearer(token)).send(payload())).status).toBe(403);
    expect((await request(app).put(`/api/events/${ev.id}`).set(bearer(token)).send({ name: 'x' })).status).toBe(403);
    expect((await request(app).delete(`/api/events/${ev.id}`).set(bearer(token))).status).toBe(403);
    expect((await request(app).post(`/api/events/${ev.id}/add-seats`).set(bearer(token)).send({ seats: 5 })).status).toBe(403);
  });

  it('rejects a duplicate event code on create and update', async () => {
    const admin = await createAdmin();
    await makeEvent({ eventCode: 'DUP-1' });
    const other = await makeEvent({ eventCode: 'OTHER-1' });
    const create = await request(app).post('/api/events').set(bearer(admin)).send(payload({ eventCode: 'dup-1' }));
    expect(create.status).toBe(409);
    expect(create.body.error).toMatch(/event code/i);
    const update = await request(app).put(`/api/events/${other.id}`).set(bearer(admin)).send({ eventCode: 'DUP-1' });
    expect(update.status).toBe(409);
  });

  it('validates event payloads', async () => {
    const admin = await createAdmin();
    const res = await request(app).post('/api/events').set(bearer(admin)).send(payload({ category: 'circus' }));
    expect(res.status).toBe(400);
  });

  it('updates and deletes an event', async () => {
    const admin = await createAdmin();
    const ev = await makeEvent();
    const up = await request(app).put(`/api/events/${ev.id}`).set(bearer(admin)).send({ price: 250 });
    expect(up.status).toBe(200);
    expect(up.body.price).toBe(250);
    expect((await request(app).delete(`/api/events/${ev.id}`).set(bearer(admin))).status).toBe(204);
    expect((await request(app).put(`/api/events/${ev.id}`).set(bearer(admin)).send({ price: 1 })).status).toBe(404);
  });

  it('adds seats (whole numbers >= 1 only)', async () => {
    const admin = await createAdmin();
    const ev = await makeEvent({ seatsAvailable: 5 });
    const ok = await request(app).post(`/api/events/${ev.id}/add-seats`).set(bearer(admin)).send({ seats: 50 });
    expect(ok.status).toBe(200);
    expect(ok.body.seatsAvailable).toBe(55);
    for (const seats of [0, -3, 1.5, 'ten']) {
      const bad = await request(app).post(`/api/events/${ev.id}/add-seats`).set(bearer(admin)).send({ seats });
      expect(bad.status).toBe(400);
    }
  });
});

describe('Events - listing and search', () => {
  it('lists only upcoming events', async () => {
    const { token } = await registerUser();
    await makeEvent({ eventCode: 'FUT', date: hours(5) });
    await makeEvent({ eventCode: 'PAST', date: hours(-5) });
    const res = await request(app).get('/api/events').set(bearer(token));
    expect(res.body.map((e: any) => e.eventCode)).toEqual(['FUT']);
  });

  it('searches by name, venue, category, date range and price range', async () => {
    const { token } = await registerUser();
    await makeEvent({ eventCode: 'A', name: 'Rock Fest', venue: 'Dome', category: 'concert', price: 100, date: hours(24) });
    await makeEvent({ eventCode: 'B', name: 'Tech Talk', venue: 'Hall 2', category: 'conference', price: 500, date: hours(240) });
    const search = async (qs: string) =>
      (await request(app).get(`/api/events/search?${qs}`).set(bearer(token))).body.map((e: any) => e.eventCode);

    expect(await search('name=rock')).toEqual(['A']);
    expect(await search('venue=hall')).toEqual(['B']);
    expect(await search('category=conference')).toEqual(['B']);
    expect(await search('minPrice=200')).toEqual(['B']);
    expect(await search('maxPrice=200')).toEqual(['A']);
    expect(await search(`to=${hours(100).toISOString()}`)).toEqual(['A']);
    expect(await search(`from=${hours(100).toISOString()}`)).toEqual(['B']);
  });

  it('treats search text literally (no regex injection)', async () => {
    const { token } = await registerUser();
    await makeEvent({ name: 'Rock Fest' });
    const res = await request(app).get('/api/events/search?name=.*').set(bearer(token));
    expect(res.body).toHaveLength(0);
  });
});
