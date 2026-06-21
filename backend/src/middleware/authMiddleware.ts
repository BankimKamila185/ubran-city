import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';
import { getJwtSecret } from '../config/secret';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    username: string;
  };
}

export function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const token = req.cookies['__Secure-next-auth-token'] || req.cookies['next-auth-token'];

  if (!token) {
    // Fail close - deny access
    return res.status(401).json({ message: 'Unauthorized. Session token not found.' });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret(), {
      algorithms: ['HS256'],
    }) as {
      id: string;
      username: string;
    };

    req.user = {
      id: decoded.id,
      username: decoded.username,
    };
    
    next();
  } catch (error) {
    // Fail close
    return res.status(401).json({ message: 'Unauthorized. Invalid or expired session token.' });
  }
}
