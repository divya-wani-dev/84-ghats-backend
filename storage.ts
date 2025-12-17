import {
  type Ghat, type UserProgress, type UserSession, type Feedback, type AudioContent,
  type InsertGhat, type InsertUserProgress, type InsertUserSession, type InsertFeedback, type InsertAudioContent,
  audioContent, type users,
  ghats
} from "./shared/schema";
import { randomUUID } from "crypto";
import { DatabaseStorage } from "./db-storage";
import { db } from "./db";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

// ---------------------
// User Roles & Interface
// ---------------------
export type Role = "Admin" | "Editor" | "Viewer";

export interface User {
  id: string;
  username: string;
  email: string;
  passwordHash: string;   // ✅ match DB
  role: Role | null;
  createdAt: Date | null;
  updatedAt: Date | null;
  status: "active" | "inactive" | "suspended";  // ✅ add this if you need it
  firstName?: string | null;
  lastName?: string | null;
  avatarUrl?: string | null;
  isEmailVerified?: boolean | null;
  preferences?: Record<string, any> | null;
  lastLoginAt?: Date | null;
}

// ---------------------
// Storage Interface
// ---------------------
export interface IStorage {
  setCurrentUser(email: string | null): void;

  updateGhatById(ghatId: number, arg1: { name: any; latitude: any; longitude: any; description: any; }): unknown;
  // Ghats
   addGhat?(ghat: Partial<Ghat>): Promise<Ghat>;
  getAllGhats(): Promise<Ghat[]>;
  getGhatById(id: number): Promise<Ghat | undefined>;
  getGhatsByCategory(category: string): Promise<Ghat[]>;
  searchGhats(query: string): Promise<Ghat[]>;
  deleteGhatById(id: number): Promise<boolean>;
  // User Progress
  getUserProgress(userId: string): Promise<UserProgress[]>;
  getGhatProgress(userId: string, ghatId: number): Promise<UserProgress | undefined>;
  updateUserProgress(userId: string, ghatId: number, progress: Partial<InsertUserProgress>): Promise<UserProgress>;

  // User Sessions
  createUserSession(session: InsertUserSession): Promise<UserSession>;
  updateUserSession(sessionId: string, updates: Partial<InsertUserSession>): Promise<UserSession>;
  getUserSessions(userId: string): Promise<UserSession[]>;
  getSessionById(sessionId: string): Promise<UserSession | null | undefined>;
  getSessionStats(sessionId: string): Promise<{
    visitedGhats: number;
    startTime: Date | null;
    endTime: Date | null;
    totalDistance: number | null;
    language: string | null;
    tourMode: string | null;
  }>;

  // Feedback
  createFeedback(feedback: InsertFeedback): Promise<Feedback>;
  getFeedbackByGhat(ghatId: number): Promise<Feedback[]>;
  getRecentFeedback(limit?: number): Promise<Feedback[]>;
  updateFeedbackStatus(feedbackId: string, status: "approved" | "hidden" | "reported"): Promise<Feedback>;
  // Audio Content
  getAudioContent(ghatId: number, language: string): Promise<AudioContent | undefined>;
  getAudioContentByLanguage(language: string): Promise<AudioContent[]>;
  getAudioContentByGhat(ghatId: number): Promise<AudioContent[]>;

  // Users
  createUser(user: { username: string; email: string; password: string; firstName: string; lastName: string; role: Role }): Promise<User>;
  getUserById(userId: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  updateUser(
    id: string,
    updates: Partial<Omit<User, "id" | "passwordHash" | "createdAt">>
  ): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;
  getAllUsers(): Promise<
    Pick<User, "id" | "username" | "firstName" | "lastName" | "email" | "createdAt" | "role" | "status">[]
  >;
}

// ---------------------
// Memory Storage
// ---------------------
export class MemStorage implements IStorage {
  private ghats: Map<number, Ghat> = new Map();
  private userProgress: Map<string, UserProgress> = new Map();
  private userSessions: Map<string, UserSession> = new Map();
  private feedback: Map<string, Feedback> = new Map();
  private audioContent: Map<string, AudioContent> = new Map();
  private users: Map<string, User> = new Map();

  constructor() {
    this.initializeGhats();
    this.initializeAudioContent();
  }

  // ---------------------
  // Users
  // ---------------------
  async createUser({ username, email, password, role, firstName = null,
    lastName = null, }: {
      username: string; email: string; password: string; role: Role, firstName?: string | null;
      lastName?: string | null;
    }): Promise<User> {
    const id = randomUUID();
    const passwordHash = await bcrypt.hash(password, 10); // hash password
    const newUser: User = {
      id,
      username,
      email,
      passwordHash,
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
      status: "active",
      firstName,
      lastName,
      avatarUrl: null,
      isEmailVerified: false,
      preferences: null,
      lastLoginAt: null
    };
    this.users.set(id, newUser);
    return newUser;
  }

  async updateUser(
    id: string,
    updates: Partial<Omit<User, "id" | "passwordHash" | "createdAt">>
  ): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;

    const updated: User = { ...user, ...updates, updatedAt: new Date() };
    this.users.set(id, updated);
    return updated;
  }

  async deleteUser(id: string): Promise<boolean> {
    return this.users.delete(id);
  }

  async getUserById(userId: string): Promise<User | undefined> {
    return this.users.get(userId);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.email === email);
  }

  async getAllUsers(): Promise<Pick<User, 'id' | 'username' | 'firstName' | 'lastName' | 'email' | 'createdAt' | 'role' | 'status'>[]> {
    return Array.from(this.users.values()).map(u => ({
      id: u.id,
      username: u.username,
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
      status: u.status,
      createdAt: u.createdAt,
      role: u.role
    }));
  }

  async getSessionStats(sessionId: string) {
    const session = this.userSessions.get(sessionId);
    if (!session) throw new Error("Session not found");

    const sessionProgress = Array.from(this.userProgress.values()).filter(
      p => p.userId === session.userId && p.sessionId === sessionId
    );

    const visitedGhats = sessionProgress.filter(p => p.visited).length;

    return {
      visitedGhats,
      startTime: session.startTime,
      endTime: session.endTime,
      totalDistance: session.totalDistance,
      language: session.language,
      tourMode: session.tourMode,
    };
  }

  async getSessionById(sessionId: string): Promise<UserSession | undefined> {
    return this.userSessions.get(sessionId);
  }

  // ---------------------
  // Ghats
  // ---------------------
  private initializeGhats() {
    const sampleGhats: Ghat[] = [];
    sampleGhats.forEach(ghat => this.ghats.set(ghat.id, ghat));
  }

  private initializeAudioContent() {
    const audioContents: AudioContent[] = [];
    audioContents.forEach(content => this.audioContent.set(`${content.ghatId}-${content.language}`, content));
  }

  async getAllGhats(): Promise<Ghat[]> {
    return Array.from(this.ghats.values());
  }

  async getGhatById(id: number): Promise<Ghat | undefined> {
    return this.ghats.get(id);
  }

  // ---------------------
async updateGhatById(
  ghatId: number,
  data: Partial<Omit<Ghat, "id">>
): Promise<Ghat | undefined> {
  const ghat = this.ghats.get(ghatId);
  if (!ghat) return undefined;

  const updated: Ghat = { ...ghat, ...data };
  this.ghats.set(ghatId, updated);
  return updated;
}

async addGhat(ghat: Partial<Ghat>): Promise<Ghat> {
  const newGhat: Partial<Ghat> = {
    createdAt: new Date(),
    updatedAt: new Date(),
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
    ...ghat,
  };
  const insertedGhat = await db
    .insert(ghats)
    .values(newGhat)
    .returning();

  return insertedGhat[0];
}

async deleteGhatById(ghatId: number): Promise<boolean> {
  const [deleted] = await db
    .delete(ghats) // <- your schema table
    .where(eq(ghats.id, ghatId))
    .returning();

  return !!deleted;
}


  async getGhatsByCategory(category: string): Promise<Ghat[]> {
    return Array.from(this.ghats.values()).filter(g => g.category === category);
  }

  async searchGhats(query: string): Promise<Ghat[]> {
    const searchTerm = query.toLowerCase(); return Array.from(this.ghats.values())
      .filter(g => g.name.toLowerCase().includes(searchTerm) || g.hindiName.includes(query)
        || g.description.toLowerCase().includes(searchTerm));
  }

  async getUserProgress(userId: string): Promise<UserProgress[]> {
    return Array.from(this.userProgress.values()).filter(p => p.userId === userId);
  }

  async getGhatProgress(userId: string, ghatId: number)
    : Promise<UserProgress | undefined> {
    return Array.from(this.userProgress.values()).find(p => p.userId === userId &&
      p.ghatId === ghatId);
  }

  async updateUserProgress(userId: string, ghatId: number, progressUpdate: Partial<InsertUserProgress>): Promise<UserProgress> {
    const existing = await this.getGhatProgress(userId, ghatId);
    if (existing) { const updated = { ...existing, ...progressUpdate }; this.userProgress.set(existing.id, updated); return updated; }
    const newProgress: UserProgress = { id: randomUUID(), userId, ghatId, visited: false, audioCompleted: false, visitedAt: null, listeningTime: 0, rating: null, notes: null, sessionId: null, createdAt: new Date(), ...progressUpdate };
    this.userProgress.set(newProgress.id, newProgress); return newProgress;
  }

  async createUserSession(session: InsertUserSession): Promise<UserSession> { const newSession: UserSession = { id: randomUUID(), startTime: new Date(), endTime: null, totalDistance: 0, totalTime: 0, ghatsVisited: 0, language: "english", tourMode: "auto", ...session }; this.userSessions.set(newSession.id, newSession); return newSession; }
  async updateUserSession(sessionId: string, updates: Partial<InsertUserSession>): Promise<UserSession> { const session = this.userSessions.get(sessionId); if (!session) throw new Error("Session not found"); const updated = { ...session, ...updates }; this.userSessions.set(sessionId, updated); return updated; }
  async getUserSessions(userId: string): Promise<UserSession[]> { return Array.from(this.userSessions.values()).filter(s => s.userId === userId); }

  async createFeedback(feedbackData: InsertFeedback): Promise<Feedback> { const newFeedback: Feedback = { id: randomUUID(), createdAt: new Date(), category: "general", isAnonymous: false, comment: null, ...feedbackData, ghatId: feedbackData.ghatId || null }; this.feedback.set(newFeedback.id, newFeedback); return newFeedback; }
  async getFeedbackByGhat(ghatId: number): Promise<Feedback[]> { return Array.from(this.feedback.values()).filter(fb => fb.ghatId === ghatId); }
  async getRecentFeedback(limit: number = 10): Promise<Feedback[]> { return Array.from(this.feedback.values()).sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0)).slice(0, limit); }
  async updateFeedbackStatus(feedbackId: string, status: "approved" | "hidden" | "reported"): Promise<Feedback> {
    const fb = this.feedback.get(feedbackId); if (!fb) throw new Error("Feedback not found"); fb.status = status; this.feedback.set(feedbackId, fb); return fb;
  }

  async getAudioContent(ghatId: number, language: string): Promise<AudioContent | undefined> { return this.audioContent.get(`${ghatId}-${language}`); }
  async getAudioContentByLanguage(language: string): Promise<AudioContent[]> { return Array.from(this.audioContent.values()).filter(c => c.language === language); }
  async getAudioContentByGhat(ghatId: number) { return db.select().from(audioContent).where(eq(audioContent.ghatId, ghatId)); }
}

// ---------------------
// Export Storage
// ---------------------
const USE_DATABASE = process.env.DATABASE_URL ? true : false;
export const storage: IStorage = USE_DATABASE ? new DatabaseStorage() : new MemStorage();
