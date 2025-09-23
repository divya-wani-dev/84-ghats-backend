import { eq, and, like, or, desc } from "drizzle-orm";
import { db, schema } from "./db";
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
  type AuditLog,
} from "./shared/schema";
import { IStorage, User, Role } from "./storage";
import bcrypt from "bcryptjs";

export class DatabaseStorage implements IStorage {
  private currentUserEmail: string | null = null;

  /** Set the current user email (from middleware) */
  setCurrentUser(email: string | null) {
    this.currentUserEmail = email;
  }

  /** Returns current user email or 'system' */
  private getPerformedBy(): string {
    return this.currentUserEmail ?? "system";
  }

  /** Generic audit logging wrapper */
  private async withAuditLog<T>(
    action: string,
    target: string | null,
    details: Record<string, any> | null,
    operation: () => Promise<T>
  ): Promise<T> {
    const result = await operation();
    await this.createAuditLog({
      action,
      performedBy: this.getPerformedBy(),
      target,
      details,
    });
    return result;
  }

  // ---------------------
  // Users
  // ---------------------
  async getAllUsers(): Promise<
    Pick<
      User,
      "id" | "username" | "firstName" | "lastName" | "email" | "createdAt" | "role" | "status"
    >[]
  > {
    const results = await db
      .select({
        id: schema.users.id,
        username: schema.users.username,
        firstName: schema.users.firstName,
        lastName: schema.users.lastName,
        email: schema.users.email,
        status: schema.users.status,
        createdAt: schema.users.createdAt,
        role: schema.users.role,
      })
      .from(schema.users);

    return results.map((u) => ({
      id: u.id,
      username: u.username,
      firstName: u.firstName ?? null,
      lastName: u.lastName ?? null,
      email: u.email,
      status: u.status ?? null,
      createdAt: u.createdAt ?? new Date(),
      role: u.role as Role | null,
    }));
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
    const passwordHash = await bcrypt.hash(password, 10);

    const [dbUser] = await this.withAuditLog(
      "CREATE_USER",
      `user:${username}`,
      { message: `User ${username} created` },
      async () =>
        db
          .insert(schema.users)
          .values({
            username,
            email,
            passwordHash,
            role,
            firstName,
            lastName,
            status: "active",
            createdAt: new Date(),
            updatedAt: new Date(),
          })
          .returning()
    );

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

  async updateUser(
    id: string,
    updates: Partial<{
      username: string;
      email: string;
      firstName: string | null;
      lastName: string | null;
      role: Role;
      status: "active" | "inactive" | "suspended";
    }>
  ): Promise<User | undefined> {
    const [updated] = await this.withAuditLog(
      "UPDATE_USER",
      `user:${id}`,
      { updatedFields: Object.keys(updates) },
      async () =>
        db
          .update(schema.users)
          .set({
            ...updates,
            updatedAt: new Date(),
          })
          .where(eq(schema.users.id, id))
          .returning()
    );

    if (!updated) return undefined;

    return {
      id: updated.id,
      username: updated.username,
      email: updated.email,
      passwordHash: updated.passwordHash,
      role: updated.role as Role | null,
      status: updated.status,
      createdAt: updated.createdAt ?? new Date(),
      updatedAt: updated.updatedAt ?? new Date(),
      firstName: updated.firstName ?? null,
      lastName: updated.lastName ?? null,
      avatarUrl: updated.avatarUrl ?? null,
      isEmailVerified: updated.isEmailVerified ?? false,
      preferences: updated.preferences ?? null,
      lastLoginAt: updated.lastLoginAt ?? null,
    };
  }

  async deleteUser(id: string): Promise<boolean> {
    const [deleted] = await this.withAuditLog(
      "DELETE_USER",
      `user:${id}`,
      { message: "User deleted" },
      async () => db.delete(schema.users).where(eq(schema.users.id, id)).returning()
    );

    return !!deleted;
  }

  // ---------------------
  // Audit Logs
  // ---------------------
 async createAuditLog({
  action,
  performedBy,
  target = null,
  details = null,
}: {
  action: string;
  performedBy?: string;
  target?: string | null;
  details?: Record<string, any> | null;
}): Promise<AuditLog> {
  const [log] = await db
    .insert(schema.auditLogs)
    .values({
      action,
      performedBy: performedBy ?? this.getPerformedBy(),
      target,
      details: details ? JSON.stringify(details) : null,
    })
    .returning();

  return {
    id: String(log.id),
    action: log.action,
    performedBy: log.performedBy,
    target: log.target ?? null,
    // ✅ Only parse if it’s a string
    details:
      typeof log.details === "string"
        ? JSON.parse(log.details)
        : log.details ?? null,
    timestamp: log.createdAt ?? new Date(),
  };
}

async getAuditLogs(limit: number = 50): Promise<AuditLog[]> {
  const rows = await db
    .select()
    .from(schema.auditLogs)
    .orderBy(desc(schema.auditLogs.createdAt))
    .limit(limit);

  return rows.map((row) => ({
    id: String(row.id),
    action: row.action,
    performedBy: row.performedBy,
    target: row.target ?? null,
    // ✅ Safe parsing
    details:
      typeof row.details === "string"
        ? JSON.parse(row.details)
        : row.details ?? null,
    timestamp: row.createdAt ?? new Date(),
  }));
}

  // ---------------------
  // Ghats / Progress / Sessions / Feedback / Audio
  // (unchanged from your version)
  // ---------------------
  async getAllGhats(): Promise<Ghat[]> {
    return await db.select().from(schema.ghats);
  }

  async getGhatById(id: number): Promise<Ghat | undefined> {
    const results = await db
      .select()
      .from(schema.ghats)
      .where(eq(schema.ghats.id, id))
      .limit(1);
    return results[0];
  }

async addGhat(ghat: Partial<Ghat>): Promise<Ghat> {
  // Provide defaults for NOT NULL columns
  const newGhatData: Partial<Ghat> = {
    name: ghat.name ?? "Unnamed Ghat",
    hindiName: ghat.hindiName ?? "अज्ञात घाट",
    description: ghat.description ?? "",
    latitude: ghat.latitude ?? 0,
    longitude: ghat.longitude ?? 0,
    category: ghat.category ?? "",
    cloudUrl: ghat.cloudUrl ?? null,
    imageUrl: ghat.imageUrl ?? null,
    significance: ghat.significance ?? null,
    timings: ghat.timings ?? null,
    accessibility: ghat.accessibility ?? null,
    nearbyAttractions: ghat.nearbyAttractions ?? null,
    boundary: ghat.boundary ?? null,
    area: ghat.area ?? null,
    location: ghat.location ?? null,
    audio_hi: ghat.audio_hi ?? null,
    audio_en: ghat.audio_en ?? null,
    audio_mr: ghat.audio_mr ?? null,
    audio_gu: ghat.audio_gu ?? null,
    audio_ta: ghat.audio_ta ?? null,
    audio_te: ghat.audio_te ?? null,
    audio_kn: ghat.audio_kn ?? null,
    audio_ml: ghat.audio_ml ?? null,
    audio_or: ghat.audio_or ?? null,
    audio_ur: ghat.audio_ur ?? null,
    audio_fr: ghat.audio_fr ?? null,
    audio_de: ghat.audio_de ?? null,
    audio_es: ghat.audio_es ?? null,
    audio_ja: ghat.audio_ja ?? null,
    audio_ko: ghat.audio_ko ?? null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const [newGhat] = await db.insert(schema.ghats).values(newGhatData).returning();

  return newGhat;
}

// ---------------------
// Delete Ghat by ID with audit log
// ---------------------
async deleteGhatById(id: number): Promise<boolean> {
  return this.withAuditLog(
    "DELETE_GHAT",
    `ghat:${id}`,
    { message: "Ghat deleted" },
    async () => {
      const [deleted] = await db
        .delete(schema.ghats)
        .where(eq(schema.ghats.id, id))
        .returning();

      return !!deleted;
    }
  );
}

  async getGhatsByCategory(category: string): Promise<Ghat[]> {
    return await db
      .select()
      .from(schema.ghats)
      .where(eq(schema.ghats.category, category));
  }

  async searchGhats(query: string): Promise<Ghat[]> {
    const searchPattern = `%${query}%`;
    return await db
      .select()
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

  async getUserProgress(userId: string): Promise<UserProgress[]> {
    return await db
      .select()
      .from(schema.userProgress)
      .where(eq(schema.userProgress.userId, userId));
  }

  async getGhatProgress(
    userId: string,
    ghatId: number
  ): Promise<UserProgress | undefined> {
    const results = await db
      .select()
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
      const results = await db
        .update(schema.userProgress)
        .set(progressUpdate)
        .where(eq(schema.userProgress.id, existing.id))
        .returning();
      return results[0];
    } else {
      const results = await db
        .insert(schema.userProgress)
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

  async createUserSession(session: InsertUserSession): Promise<UserSession> {
    const results = await db
      .insert(schema.userSessions)
      .values(session)
      .returning();
    return results[0];
  }

  async updateUserSession(
    sessionId: string,
    updates: Partial<InsertUserSession>
  ): Promise<UserSession> {
    const results = await db
      .update(schema.userSessions)
      .set(updates)
      .where(eq(schema.userSessions.id, sessionId))
      .returning();

    if (results.length === 0) {
      throw new Error("Session not found");
    }

    return results[0];
  }

  async getUserSessions(userId: string): Promise<UserSession[]> {
    return await db
      .select()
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

  async getSessionByUser(
    userId: string,
    sessionId: string
  ): Promise<UserSession | null> {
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

  async createFeedback(feedbackData: InsertFeedback): Promise<Feedback> {
    const [res] = await db
      .insert(schema.feedback)
      .values(feedbackData)
      .returning();
    return res;
  }

  async getFeedbackByGhat(ghatId: number): Promise<Feedback[]> {
    return await db
      .select()
      .from(schema.feedback)
      .where(eq(schema.feedback.ghatId, ghatId))
      .orderBy(desc(schema.feedback.createdAt));
  }

  async updateFeedbackStatus(
    feedbackId: string,
    status: "approved" | "hidden" | "reported"
  ): Promise<Feedback> {
    const feedback = await db
      .select()
      .from(schema.feedback)
      .where(eq(schema.feedback.id, feedbackId))
      .limit(1);

    if (!feedback[0]) {
      throw new Error("Feedback not found");
    }

    const [updated] = await db
      .update(schema.feedback)
      .set({ status })
      .where(eq(schema.feedback.id, feedbackId))
      .returning();

    return updated;
  }

  async getRecentFeedback(limit = 10): Promise<Feedback[]> {
    return await db
      .select()
      .from(schema.feedback)
      .orderBy(desc(schema.feedback.createdAt))
      .limit(limit);
  }

  async getAudioContent(
    ghatId: number,
    language: string
  ): Promise<AudioContent | undefined> {
    const results = await db
      .select()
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
    return await db
      .select()
      .from(schema.audioContent)
      .where(eq(schema.audioContent.language, language));
  }

  async createAudioContent(audio: InsertAudioContent): Promise<AudioContent> {
    const results = await db
      .insert(schema.audioContent)
      .values(audio)
      .returning();
    return results[0];
  }

  async getAudioContentByGhat(ghatId: number): Promise<AudioContent[]> {
    return await db
      .select()
      .from(schema.audioContent)
      .where(eq(schema.audioContent.ghatId, ghatId));
  }

  async getUserById(userId: string): Promise<User | undefined> {
    const results = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, userId))
      .limit(1);
    if (!results[0]) return undefined;

    const validStatuses: User["status"][] = ["active", "inactive", "suspended"];
    const validRoles: Role[] = ["Admin", "Editor", "Viewer"];

    return {
      ...results[0],
      status: validStatuses.includes(results[0].status as User["status"])
        ? (results[0].status as User["status"])
        : "active",
      role: validRoles.includes(results[0].role as Role)
        ? (results[0].role as Role)
        : null,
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
    const validStatuses: User["status"][] = ["active", "inactive", "suspended"];
    const validRoles: Role[] = ["Admin", "Editor", "Viewer"];

    return {
      id: dbUser.id,
      username: dbUser.username,
      email: dbUser.email,
      passwordHash: dbUser.passwordHash,
      role: validRoles.includes(dbUser.role as Role)
        ? (dbUser.role as Role)
        : null,
      status: validStatuses.includes(dbUser.status as User["status"])
        ? (dbUser.status as User["status"])
        : "active",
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
