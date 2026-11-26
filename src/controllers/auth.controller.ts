import { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/auth.service";
import { LoginUserRequest, RegisterUserRequest } from "../types/user.types";
import { AuthentificationError} from "../errors/AuthError";
import { AppError } from "../errors/AppError";
import { generateToken } from "../utils/jwt";

const authService = new AuthService();

export class AuthController {
  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if ((req as any).user) {
        return next(new AppError("You are already logged in", {
          statusCode: 403,
          code: "CANNOT_REGISTER_WHEN_LOGGED_IN",
          details: "You are already logged in. Please log out before registering"
        }))
      }
      const user = req.body as RegisterUserRequest;
      const token = await authService.registerUser(user);

      res.status(200).json({ message: 'Register successful. You are now logged in.', token: token });
    } catch (error) {
      next(error);
    }
  }

  login = async (req: Request, res: Response, next: NextFunction) => {
    const users = req.body as LoginUserRequest;
    try {
      const user = await authService.verifyLoginUser(users);
      if (!user) {
        const token = await authService.loginUser(user);
        res.cookie('jwtToken', token, { httpOnly: true, secure: true, sameSite: 'none', path: '/' , maxAge: 24 * 60 * 60 * 1000 });
        res.status(200).json({ message: 'Login successful', token: token });
      } else {
        res.status(200).json({ message: 'Login successful', token: generateToken(user) });
      }
    } catch (error) {
      next(error);
    }
  }

  logout = async (req: Request, res: Response, next: NextFunction) => {

    return res.status(200).json({ message: "Logged out" });
  }

  me = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!(req as any).user) {
        return next(new AuthentificationError("You are not logged in"));
      }

      const user = await authService.getUserByEmail((req as any).user.email);
      const response = {
        message: 'You are logged in', user: {
          id: user?.id,
          email: user?.email,
          createdAt: user?.createdAt,
          updatedAt: user?.updatedAt
        }
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }
}