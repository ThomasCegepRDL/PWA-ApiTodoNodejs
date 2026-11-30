import { AuthRepository } from "../repositories/auth.repository";
import { User, LoginUserRequest, RegisterUserRequest, UserResponse, UserQuatrivago } from '../types/user.types'
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcrypt';
import { generateToken } from '../utils/jwt';
import { AppError } from "../errors/AppError";
import { AuthentificationError } from "../errors/AuthError";
import { ValidationError } from "../errors/ValidationError";

const authRepository = new AuthRepository();

export class AuthService {

  async getUserById(id: string): Promise<User | null> {
    return authRepository.findById(id);
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return authRepository.findByEmail(email);
  }

  private async createUser(user: RegisterUserRequest): Promise<UserResponse> {
    if (user.email.length > 50) {
      throw new ValidationError("Invalid email length");
    }
    if (!this.isValidPassword(user.password)) {
      throw new ValidationError("Invalid password",);
    }
    if (await authRepository.findByEmail(user.email)) {
      throw new ValidationError("User already exists");
    }

    const now = new Date();
    const userToCreate = {
      id: uuidv4(),
      email: user.email,
      password: await bcrypt.hash(user.password, 10),
      lastName: user.lastName,
      firstName: user.firstName,
      roleId: await authRepository.findByDescription("client"),
      createdAt: now,
      updatedAt: now,
    };

    return authRepository.registerUser(userToCreate);
  }

  async verifyLoginUser(loginCredentials: LoginUserRequest): Promise<User> {
    const user = await authRepository.findByEmail(loginCredentials.email);
    if (!user) {
      // Juste pour que ça ne paraisse pas lors de l'exécution si l'utilisateur n'existe pas
      const passwordHash = await bcrypt.hash("dsjkJSHAU3892eiuHUIE9", 10);
      throw new AppError("Invalid email or password", { statusCode: 401, code: "AUTH_INVALID_CREDENTIALS", details: "Invalid email or password" });
    } else {
      const passwordMatch = await bcrypt.compare(loginCredentials.password, user.password);
      if (!passwordMatch) {
        throw new AuthentificationError("Invalid email or password");
      }
      return user;
    }
  }

  async registerUser(registerCredentials: RegisterUserRequest): Promise<string> {
    const user = await this.createUser(registerCredentials);
    return generateToken(user);
  }

  async loginUser(loginCredentials: LoginUserRequest): Promise<string> {

    const user = await this.verifyLoginUser(loginCredentials);
    return generateToken(user);
  }

  // ChatGPT, ça me tentait vraiment pas de faire du regex
  isValidPassword(password: string): boolean {
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    return regex.test(password);
  }
/*
  async createUserQuatrivago(user: UserQuatrivago): Promise<void> {
    await authRepository.createUserQuatrivago(user);
  }

  async findUserQuatrivagoByEmail(email: string): Promise<UserQuatrivago | null> {
    return authRepository.findUserQuatrivagoByEmail(email); 
  }

  async createAppCredentials(appId: string, appSecret: string, clientId: string, clientSecret: string): Promise<void> {
    await authRepository.createAppCredentials(appId, appSecret, clientId, clientSecret);
  }*/
}