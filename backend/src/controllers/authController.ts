import { Request, Response } from 'express';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import prisma from '../config/db';
import { getJwtSecret } from '../config/secret';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import logger from '../utils/logger';

export async function login(req: Request, res: Response) {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required.' });
  }

  try {
    // Database query is parameterized via Prisma ORM (prevents SQL Injection)
    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      // Return generic error message to prevent username enumeration
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, username: user.username },
      getJwtSecret(),
      { algorithm: 'HS256', expiresIn: '8h' }
    );

    // Set secure cookie
    const isSecure = req.secure || req.headers['x-forwarded-proto'] === 'https';
    const cookieName = isSecure ? '__Secure-next-auth-token' : 'next-auth-token';

    res.cookie(cookieName, token, {
      httpOnly: true,
      secure: isSecure,
      sameSite: 'lax',
      maxAge: 8 * 60 * 60 * 1000, // 8 hours
      path: '/',
    });

    return res.status(200).json({
      message: 'Login successful.',
      user: {
        id: user.id,
        username: user.username,
      },
    });
  } catch (error) {
    logger.error({ err: error }, 'Login failed');
    // Generic error to avoid leaking details
    return res.status(500).json({ message: 'An internal server error occurred.' });
  }
}

export function logout(req: Request, res: Response) {
  // Clear the authentication cookie
  const isSecure = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const cookieName = isSecure ? '__Secure-next-auth-token' : 'next-auth-token';

  res.cookie(cookieName, '', {
    httpOnly: true,
    secure: isSecure,
    sameSite: 'lax',
    expires: new Date(0),
    path: '/',
  });

  return res.status(200).json({ message: 'Logged out successfully.' });
}

export async function me(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authenticated.' });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, username: true },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.status(200).json({ user });
  } catch (error) {
    logger.error({ err: error, userId: req.user.id }, 'Failed to load authenticated user');
    return res.status(500).json({ message: 'An internal server error occurred.' });
  }
}
