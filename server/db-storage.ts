import { eq, and, like, or, desc } from 'drizzle-orm';
import { db, schema } from './db';
import {
  type Ghat,
  type UserProgress,
  type UserSession,
  type Feedback,
  type AudioContent,
  type InsertGhat,
  type InsertUserProgress,
  type InsertUserSession,
  type InsertFeedback,
  type InsertAudioContent,
  type User as SchemaUser,
  type InsertUser as SchemaInsertUser,
} from './shared/schema';
import { IStorage, User, Role } from './storage';
import bcrypt from 'bcryptjs';

export class DatabaseStorage implements IStorage {

  // ---------------------
  // Users
  // ---------------------
  async getAllUsers(): Promise<Pick<User, 'id' | 'username' | 'firstName' | 'lastName' | 'email' | 'createdAt' | 'role'>[]> {
    const results = await db.select({
      id: schema.users.id,
      username: schema.users.username,
      firstName: schema.users.firstName,
      lastName: schema.users.lastName,
      email: schema.users.email,
      createdAt: schema.users.createdAt,
      role: schema.users.role
    })
      .from(schema.users);

    return results.map(u => ({
      id: u.id,
      username: u.username,
      firstName: u.firstName ?? null,
      lastName: u.lastName ?? null,
      email: u.email,
      createdAt: u.createdAt ?? new Date(),
      role: u.role as Role | null
    }));
  }

  // Ghats
  async getAllGhats(): Promise<Ghat[]> {
    return await db.select().from(schema.ghats);
  }

  async getGhatById(id: number): Promise<Ghat | undefined> {
    const results = await db.select()
      .from(schema.ghats)
      .where(eq(schema.ghats.id, id))
      .limit(1);
    return results[0];
  }

  async getGhatsByCategory(category: string): Promise<Ghat[]> {
    return await db.select()
      .from(schema.ghats)
      .where(eq(schema.ghats.category, category));
  }

  async searchGhats(query: string): Promise<Ghat[]> {
    const searchPattern = `%${query}%`;
    return await db.select()
      .from(schema.ghats)
      .where(
        or(
          like(schema.ghats.name, searchPattern),
          like(schema.ghats.hindiName, searchPattern),
          like(schema.ghats.description, searchPattern)
        )
      );
  }

  async updateGhatById(
    id: number,
    updates: Partial<InsertGhat>
  ): Promise<Ghat | undefined> {
    const [result] = await db
      .update(schema.ghats)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(schema.ghats.id, id))
      .returning();

    return result;
  }

  // User Progress
  async getUserProgress(userId: string): Promise<UserProgress[]> {
    return await db.select()
      .from(schema.userProgress)
      .where(eq(schema.userProgress.userId, userId));
  }

  async getGhatProgress(userId: string, ghatId: number): Promise<UserProgress | undefined> {
    const results = await db.select()
      .from(schema.userProgress)
      .where(
        and(
          eq(schema.userProgress.userId, userId),
          eq(schema.userProgress.ghatId, ghatId)
        )
      )
      .limit(1);
    return results[0];
  }

  async updateUserProgress(
    userId: string,
    ghatId: number,
    progressUpdate: Partial<InsertUserProgress>
  ): Promise<UserProgress> {
    const existing = await this.getGhatProgress(userId, ghatId);

    if (existing) {
      const results = await db.update(schema.userProgress)
        .set(progressUpdate)
        .where(eq(schema.userProgress.id, existing.id))
        .returning();
      return results[0];
    } else {
      const results = await db.insert(schema.userProgress)
        .values({
          userId,
          ghatId,
          visited: false,
          audioCompleted: false,
          listeningTime: 0,
          ...progressUpdate,
        })
        .returning();
      return results[0];
    }
  }

  // User Sessions
  async createUserSession(session: InsertUserSession): Promise<UserSession> {
    const results = await db.insert(schema.userSessions)
      .values(session)
      .returning();
    return results[0];
  }

  async updateUserSession(sessionId: string, updates: Partial<InsertUserSession>): Promise<UserSession> {
    const results = await db.update(schema.userSessions)
      .set(updates)
      .where(eq(schema.userSessions.id, sessionId))
      .returning();

    if (results.length === 0) {
      throw new Error('Session not found');
    }

    return results[0];
  }

  async getUserSessions(userId: string): Promise<UserSession[]> {
    return await db.select()
      .from(schema.userSessions)
      .where(eq(schema.userSessions.userId, userId))
      .orderBy(desc(schema.userSessions.startTime));
  }

  async getSessionById(sessionId: string): Promise<UserSession | null> {
    const session = await db
      .select()
      .from(schema.userSessions)
      .where(eq(schema.userSessions.id, sessionId))
      .limit(1);

    return session.length > 0 ? session[0] : null;
  }

  async getSessionByUser(userId: string, sessionId: string): Promise<UserSession | null> {
    const result = await db
      .select()
      .from(schema.userSessions)
      .where(
        and(
          eq(schema.userSessions.id, sessionId),
          eq(schema.userSessions.userId, userId)
        )
      )
      .limit(1);

    return result[0] || null;
  }

  // Feedback
  async createFeedback(feedbackData: InsertFeedback): Promise<Feedback> {
    const [res] = await db.insert(schema.feedback).values(feedbackData).returning();
    return res;
  }

  async getFeedbackByGhat(ghatId: number): Promise<Feedback[]> {
    return await db.select().from(schema.feedback).where(eq(schema.feedback.ghatId, ghatId)).orderBy(desc(schema.feedback.createdAt));
  }

async updateFeedbackStatus(
  feedbackId: string,
  status: "approved" | "hidden" | "reported"
): Promise<Feedback> {
  // 1️⃣ Make sure feedback exists
  const feedback = await db
    .select()
    .from(schema.feedback)
    .where(eq(schema.feedback.id, feedbackId))
    .limit(1);

  if (!feedback[0]) {
    throw new Error("Feedback not found");
  }

  // 2️⃣ Update the feedback status
  const [updated] = await db
    .update(schema.feedback)
    .set({ status })
    .where(eq(schema.feedback.id, feedbackId))
    .returning();

  return updated;
}

  async getRecentFeedback(limit = 10): Promise<Feedback[]> {
    return await db.select().from(schema.feedback).orderBy(desc(schema.feedback.createdAt)).limit(limit);
  }

  // Audio Content
  async getAudioContent(ghatId: number, language: string): Promise<AudioContent | undefined> {
    const results = await db.select()
      .from(schema.audioContent)
      .where(
        and(
          eq(schema.audioContent.ghatId, ghatId),
          eq(schema.audioContent.language, language)
        )
      )
      .limit(1);
    return results[0];
  }

  async getAudioContentByLanguage(language: string): Promise<AudioContent[]> {
    return await db.select()
      .from(schema.audioContent)
      .where(eq(schema.audioContent.language, language));
  }

  // Additional helper methods for initial data
  // async createGhat(ghat: InsertGhat): Promise<Ghat> {
  //   const results = await db.insert(schema.ghats)
  //     .values(ghat)
  //     .returning();
  //   return results[0];
  // }

  async createAudioContent(audio: InsertAudioContent): Promise<AudioContent> {
    const results = await db.insert(schema.audioContent)
      .values(audio)
      .returning();
    return results[0];
  }

  async getAudioContentByGhat(ghatId: number): Promise<AudioContent[]> {
    return await db.select().from(schema.audioContent).where(eq(schema.audioContent.ghatId, ghatId));
  }

  async createUser({
    username,
    email,
    password,
    role,
    firstName = null,
    lastName = null,
  }: {
    username: string;
    email: string;
    password: string;
    role: Role;
    firstName?: string | null;
    lastName?: string | null;
  }): Promise<User> {
    // Hash the password
    const passwordHash = await bcrypt.hash(password, 10);

    // Insert into DB using correct column name: password_hash
    const results = await db.insert(schema.users)
      .values({
        username,
        email,
        passwordHash, // ✅ must match DB column
        role,
        firstName,
        lastName,
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    const dbUser = results[0];

    return {
      id: dbUser.id,
      username: dbUser.username,
      email: dbUser.email,
      passwordHash,
      role: dbUser.role as Role | null,
      status: dbUser.status,
      createdAt: dbUser.createdAt ?? new Date(),
      updatedAt: dbUser.updatedAt ?? new Date(),
      firstName: dbUser.firstName ?? null,
      lastName: dbUser.lastName ?? null,
      avatarUrl: dbUser.avatarUrl ?? null,
      isEmailVerified: dbUser.isEmailVerified ?? false,
      preferences: dbUser.preferences ?? null,
      lastLoginAt: dbUser.lastLoginAt ?? null,
    };
  }


  async getUserById(userId: string): Promise<User | undefined> {
    const results = await db.select().from(schema.users).where(eq(schema.users.id, userId)).limit(1);
    if (!results[0]) return undefined;

    const validStatuses: User['status'][] = ['active', 'inactive', 'suspended'];
    const validRoles: Role[] = ['admin', 'editor', 'viewer'];

    return {
      ...results[0],
      status: validStatuses.includes(results[0].status as User['status'])
        ? (results[0].status as User['status'])
        : 'active',
      role: validRoles.includes(results[0].role as Role) ? (results[0].role as Role) : null,
    };
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const results = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, email))
      .limit(1);

    if (!results[0]) return undefined;

    const dbUser = results[0];

    const validStatuses: User['status'][] = ['active', 'inactive', 'suspended'];
    const validRoles: Role[] = ['admin', 'editor', 'viewer'];

    return {
      id: dbUser.id,
      username: dbUser.username,
      email: dbUser.email,
      passwordHash: dbUser.passwordHash, // ✅ include this!
      role: validRoles.includes(dbUser.role as Role) ? (dbUser.role as Role) : null,
      status: validStatuses.includes(dbUser.status as User['status']) ? (dbUser.status as User['status']) : 'active',
      createdAt: dbUser.createdAt ?? new Date(),
      updatedAt: dbUser.updatedAt ?? new Date(),
      firstName: dbUser.firstName ?? null,
      lastName: dbUser.lastName ?? null,
      avatarUrl: dbUser.avatarUrl ?? null,
      isEmailVerified: dbUser.isEmailVerified ?? false,
      preferences: dbUser.preferences ?? null,
      lastLoginAt: dbUser.lastLoginAt ?? null,
    };
  }

}
