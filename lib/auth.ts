'use server';

import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { PrismaClient, Prisma } from '@prisma/client';

// Prevent multiple instances of PrismaClient in development (best practice)
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };
const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export interface AuthSession {
  id: string;
  email: string;
  name: string;
  role: 'MANAGER' | 'TECHNICAL' | 'EMPLOYEE';
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function generateToken(user: AuthSession): Promise<string> {
  return jwt.sign(user, JWT_SECRET, { expiresIn: '7d' });
}

export async function verifyToken(token: string): Promise<AuthSession | null> {
  try {
    return jwt.verify(token, JWT_SECRET) as AuthSession;
  } catch {
    return null;
  }
}

export async function setAuthCookie(user: AuthSession): Promise<void> {
  const cookieStore = await cookies();
  const token = await generateToken(user);
  cookieStore.set('auth-token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60, // 7 days
  });
}

export async function getAuthSession(): Promise<AuthSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth-token')?.value;

  if (!token) return null;

  return verifyToken(token);
}

export async function clearAuthCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete('auth-token');
}

export async function registerUser(
  email: string,
  password: string,
  name: string,
  role: 'MANAGER' | 'TECHNICAL' | 'EMPLOYEE'
) {
  const hashedPassword = await hashPassword(password);

  try {
    return await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role,
      },
    });
  } catch (error) {
    // Catch duplicate email error (P2002 is Prisma's code for Unique constraint violation)
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new Error('An account with this email already exists.');
    }
    throw error;
  }
}

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new Error('Invalid credentials');
  }

  const isValid = await verifyPassword(password, user.password);
  if (!isValid) {
    throw new Error('Invalid credentials');
  }

  const session: AuthSession = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };

  return session;
}