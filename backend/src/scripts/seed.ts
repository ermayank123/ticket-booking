import bcrypt from 'bcryptjs';
import { connectDb, disconnectDb } from '../config/db';
import { env } from '../config/env';
import { User } from '../models/User';
import { Event } from '../models/Event';

const day = 24 * 60 * 60 * 1000;
const inDays = (n: number) => new Date(Date.now() + n * day);

async function main() {
  await connectDb(env.mongoUri);

  await User.updateOne(
    { email: 'admin@example.com' },
    { name: 'Admin', passwordHash: await bcrypt.hash('Admin@123', 10), role: 'admin' },
    { upsert: true }
  );

  const events = [
    { eventCode: 'CON-001', name: 'Arijit Singh Live', venue: 'Jawaharlal Nehru Stadium, Delhi', category: 'concert', date: inDays(20), price: 2500, seatsAvailable: 200 },
    { eventCode: 'CNF-001', name: 'DevSummit India 2027', venue: 'HICC, Hyderabad', category: 'conference', date: inDays(35), price: 1200, seatsAvailable: 150 },
    { eventCode: 'SPT-001', name: 'IPL Final Screening', venue: 'Wankhede Stadium, Mumbai', category: 'sports', date: inDays(10), price: 1800, seatsAvailable: 80 },
    { eventCode: 'THR-001', name: 'Mughal-e-Azam The Musical', venue: 'NCPA, Mumbai', category: 'theatre', date: inDays(14), price: 900, seatsAvailable: 60 },
  ];
  for (const e of events) await Event.updateOne({ eventCode: e.eventCode }, e, { upsert: true });

  console.log('Seeded. Admin login: admin@example.com / Admin@123');
  await disconnectDb();
}

main().catch((e) => { console.error(e); process.exit(1); });
