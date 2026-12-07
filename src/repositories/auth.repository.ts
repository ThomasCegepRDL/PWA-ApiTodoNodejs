import {db} from '../db/connection'
import {User, UserResponse, UserQuatrivago} from '../types/user.types'
import {users, userRoles} from '../db/schema'
import {eq} from "drizzle-orm";

export class AuthRepository {
  async findById(id: string): Promise<User | null> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0] || null;
  }

  async findIdentityAndRoleById(id: string) {
    const result = await db.select({
      id: users.id,
      email: users.email,
      firstName: users.firstName,
      lastName: users.lastName,
      role: userRoles.name,
    }).from(users)
      .innerJoin(userRoles, eq(users.roleId, userRoles.id))
      .where(eq(users.id, id))
      .limit(1);
    return result[0] ?? null;
  }

  async findByEmail(email: string): Promise<User> {
    const result = await db.select().from(users).where(eq(users.email, email));
    return result[0] || null;
  }

  async findByDescription(description: string): Promise<string> {
    const result = await db.select().from(userRoles).where(eq(userRoles.name, description)).limit(1);
    return result[0].id;
  }

  async registerUser(user: User): Promise<UserResponse> {
    await db.insert(users).values(user);
    return this.mapToUser(user);
  }

  private mapToUser(user: User): UserResponse {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }


  async create(user: { id: string; email: string; password: string; firstName: string; lastName: string; roleId: string; createdAt: Date; updatedAt: Date }): Promise<User> {
    await db.insert(users).values(user);

    const result = await this.findById(user.id);
    if (!result) throw new Error('Failed to create user');

    return result;
  }
/*
  async createUserQuatrivago(user: UserQuatrivago): Promise<void> {
    await db.insert(users).values(user);
  }

  async findUserQuatrivagoByEmail(email: string): Promise<UserQuatrivago | null> {
    const result = await db.select().from(users).where(eq(users.email, email));
    return result[0] || null;
  }

  async createAppCredentials(appId: string, appSecret: string, clientId: string, clientSecret: string): Promise<void> {
    await db.insert(users).values({ appId, appSecret, clientId, clientSecret });
  }
    */
}