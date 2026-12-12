import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { User } from '../models/User';
import { conflict, unauthorized } from '../errors';

export function signToken(user: { id?: string; role: string }): string {
  return jwt.sign({ id: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  } as SignOptions);
}

const publicUser = (u: { id?: string; name: string; email: string; role: string }) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
});

export class AuthService {
  async register(input: { name: string; email: string; password: string }) {
    const email = input.email.toLowerCase();
    if (await User.exists({ email })) throw conflict('Email is already registered');
    const passwordHash = await bcrypt.hash(input.password, 10);
    const user = await User.create({ name: input.name, email, passwordHash, role: 'user' });
    return { user: publicUser(user), token: signToken(user) };
  }

  async login(input: { email: string; password: string }) {
    const user = await User.findOne({ email: input.email.toLowerCase() });
    const ok = user && (await bcrypt.compare(input.password, user.passwordHash));
    if (!user || !ok) throw unauthorized('Invalid email or password');
    return { user: publicUser(user), token: signToken(user) };
  }
}
