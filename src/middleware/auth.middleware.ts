import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { AppError } from '../errors/AppError';
import { AuthentificationError } from '../errors/AuthError';
import { ForbiddenError } from '../errors/ForbiddenError';
import { JsonWebTokenError } from 'jsonwebtoken';
import { AuthRepository } from '../repositories/auth.repository';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        firstName: string;
        lastName: string;
      };
    }
  }
}


// ChatGPT pour l'idée de mettre l'utilisateur dans la requête et de next() l'erreur plutôt que throw.
// Je connaissais déjà pour le reste.
export function authenticate(req: Request, _res: Response, next: NextFunction) {

  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return next(new AuthentificationError("Unauthorized"));
  }

  const token = authHeader.split(' ')[1];

  try {
    (req as any).user = verifyToken(token);
    return next();
  } catch (error) {

    return next(new AuthentificationError("Unauthorized"));
  }
}

export async function authenticateAdmin(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const match = authHeader?.match(/^Bearer\s+(\S+)$/i);
  if (!match) {
    return next(new AuthentificationError("Unauthorized"));
  }

  let tokenPayload;
  try {
    tokenPayload = verifyToken(match[1]);
  } catch (error) {
    if (error instanceof JsonWebTokenError) {
      return next(new AuthentificationError("Unauthorized"));
    }
    return next(error);
  }

  if (typeof tokenPayload === 'string' || typeof tokenPayload.id !== 'string' || !tokenPayload.id) {
    return next(new AuthentificationError("Unauthorized"));
  }

  try {
    const user = await new AuthRepository().findIdentityAndRoleById(tokenPayload.id);
    if (!user) return next(new AuthentificationError("Unauthorized"));
    if (user.role !== 'admin') return next(new ForbiddenError("Forbidden, no access to ressource"));
    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}