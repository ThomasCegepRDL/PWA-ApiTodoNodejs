import {User, UserResponse} from "../types/user.types";
import jwt from 'jsonwebtoken';

// ChatGPT juste pour savoir comment importer jwt et l'utiliser
export const generateToken = (user: UserResponse) : string => {
  const payload = {id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName};
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET is not defined');
  }

  const options = {expiresIn: 3600};

  return jwt.sign(payload, secret, options);
}

export function verifyToken(token: string) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET is not defined');
  }

  return jwt.verify(token, secret);
}