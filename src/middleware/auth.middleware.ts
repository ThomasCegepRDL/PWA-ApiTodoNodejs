import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { AppError } from '../errors/AppError';
import { AuthentificationError } from '../errors/AuthError';
import { ForbiddenError } from '../errors/ForbiddenError';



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

export function authenticateAdmin(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return next(new AuthentificationError("Unauthorized"));
  }
  const token = authHeader.split(' ')[1];
  try {
    (req as any).user = verifyToken(token);
    if ((req as any).user.isAdmin !== true) return next(new ForbiddenError("Forbidden, no access to ressource"));
    return next();
  } catch (error) {

    return next(new AuthentificationError("Unauthorized"));
  }
}