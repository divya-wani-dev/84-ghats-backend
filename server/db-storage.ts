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
  type InsertUser as SchemaInsertUser
} from '@shared/schema';
import { IStorage } from './storage';
import type { User, InsertUser } from './storage';

export class DatabaseStorage implements IStorage {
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

  async updateUserProgress(userId: string, ghatId: number, progressUpdate: Partial<InsertUserProgress>): Promise<UserProgress> {
    const existingProgress = await this.getGhatProgress(userId, ghatId);
    
    if (existingProgress) {
      // Update existing progress
      const results = await db.update(schema.userProgress)
        .set(progressUpdate)
        .where(eq(schema.userProgress.id, existingProgress.id))
        .returning();
      return results[0];
    } else {
      // Create new progress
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

  // Feedback
  async createFeedback(feedbackData: InsertFeedback): Promise<Feedback> {
    const results = await db.insert(schema.feedback)
      .values(feedbackData)
      .returning();
    return results[0];
  }

  async getFeedbackByGhat(ghatId: number): Promise<Feedback[]> {
    return await db.select()
      .from(schema.feedback)
      .where(eq(schema.feedback.ghatId, ghatId))
      .orderBy(desc(schema.feedback.createdAt));
  }

  async getRecentFeedback(limit: number = 10): Promise<Feedback[]> {
    return await db.select()
      .from(schema.feedback)
      .orderBy(desc(schema.feedback.createdAt))
      .limit(limit);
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
  async createGhat(ghat: InsertGhat): Promise<Ghat> {
    const results = await db.insert(schema.ghats)
      .values(ghat)
      .returning();
    return results[0];
  }

  async createAudioContent(audio: InsertAudioContent): Promise<AudioContent> {
    const results = await db.insert(schema.audioContent)
      .values(audio)
      .returning();
    return results[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const results = await db.insert(schema.users)
      .values(user)
      .returning();
    return results[0];
  }
}
