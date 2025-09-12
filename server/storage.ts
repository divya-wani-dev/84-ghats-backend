import { 
  type Ghat, type UserProgress, type UserSession, type Feedback, type AudioContent, 
  type InsertGhat, type InsertUserProgress, type InsertUserSession, type InsertFeedback, type InsertAudioContent, 
  audioContent 
} from "@shared/schema";
import { randomUUID } from "crypto";
import { DatabaseStorage } from "./db-storage";
import { db } from "./db";
import { eq } from "drizzle-orm";

// ---------------------
// User Roles & Interface
// ---------------------
export type Role = "admin" | "editor" | "viewer";

export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  role: Role;
  createdAt: Date;
}

// ---------------------
// Storage Interface
// ---------------------
export interface IStorage {
  // Ghats
  getAllGhats(): Promise<Ghat[]>;
  getGhatById(id: number): Promise<Ghat | undefined>;
  getGhatsByCategory(category: string): Promise<Ghat[]>;
  searchGhats(query: string): Promise<Ghat[]>;

  // User Progress
  getUserProgress(userId: string): Promise<UserProgress[]>;
  getGhatProgress(userId: string, ghatId: number): Promise<UserProgress | undefined>;
  updateUserProgress(userId: string, ghatId: number, progress: Partial<InsertUserProgress>): Promise<UserProgress>;

  // User Sessions
  createUserSession(session: InsertUserSession): Promise<UserSession>;
  updateUserSession(sessionId: string, updates: Partial<InsertUserSession>): Promise<UserSession>;
  getUserSessions(userId: string): Promise<UserSession[]>;
  getSessionById(sessionId: string): Promise<UserSession | undefined>;

  // Feedback
  createFeedback(feedback: InsertFeedback): Promise<Feedback>;
  getFeedbackByGhat(ghatId: number): Promise<Feedback[]>;
  getRecentFeedback(limit?: number): Promise<Feedback[]>;

  // Audio Content
  getAudioContent(ghatId: number, language: string): Promise<AudioContent | undefined>;
  getAudioContentByLanguage(language: string): Promise<AudioContent[]>;
  getAudioContentByGhat(ghatId: number): Promise<AudioContent[]>;

  // Users
  createUser(user: { username: string; email: string; password: string; role: Role }): Promise<User>;
  getUserById(userId: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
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
  async createUser({ username, email, password, role }: { username: string; email: string; password: string; role: Role }): Promise<User> {
    const id = randomUUID();
    const newUser: User = { id, username, email, password, role, createdAt: new Date() };
    this.users.set(id, newUser);
    return newUser;
  }

  async getUserById(userId: string): Promise<User | undefined> {
    return this.users.get(userId);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.email === email);
  }

  async getSessionById(sessionId: string): Promise<UserSession | undefined> {
  return this.userSessions.get(sessionId);
}

  // ---------------------
  // Ghats
  // ---------------------
  private initializeGhats() {
    const sampleGhats: Ghat[] = [
      { id: 1, name: "Dashashwamedh Ghat", hindiName: "दशाश्वमेध घाट", description: "Most famous ghat in Varanasi...", latitude: 25.3015, longitude: 83.0164, audioUrl: "/audio/dashashwamedh-ghat.mp3", imageUrl: "/images/dashashwamedh-ghat.jpg", category: "main", significance: "Primary religious and cultural center", timings: "24/7, Aarti at 6:45 PM", accessibility: "Accessible by boat and road", nearbyAttractions: ["Kashi Vishwanath Temple", "Manikarnika Ghat"], createdAt: new Date() },
      { id: 2, name: "Manikarnika Ghat", hindiName: "मणिकर्णिका घाट", description: "One of the oldest and most sacred cremation ghats...", latitude: 25.3075, longitude: 83.0188, audioUrl: "/audio/manikarnika-ghat.mp3", imageUrl: "/images/manikarnika-ghat.jpg", category: "cremation", significance: "Sacred cremation ground", timings: "24/7", accessibility: "Accessible by boat and narrow lanes", nearbyAttractions: ["Scindia Ghat", "Jalashayi Ghat"], createdAt: new Date() },
      { id: 3, name: "Assi Ghat", hindiName: "असी घाट", description: "Southernmost ghat of Varanasi...", latitude: 25.2820, longitude: 83.0086, audioUrl: "/audio/assi-ghat.mp3", imageUrl: "/images/assi-ghat.jpg", category: "peaceful", significance: "Morning prayers and meditation", timings: "5:00 AM - 10:00 PM", accessibility: "Easy road access, parking available", nearbyAttractions: ["Tulsi Ghat", "Ganga Mahal Ghat"], createdAt: new Date() }
    ];
    sampleGhats.forEach(ghat => this.ghats.set(ghat.id, ghat));
  }

  private initializeAudioContent() {
    const audioContents: AudioContent[] = [
      { id: randomUUID(), ghatId: 1, language: "english", title: "Dashashwamedh Ghat - The Heart of Varanasi", audioUrl: "/audio/dashashwamedh-english.mp3", transcript: "Welcome to Dashashwamedh Ghat...", duration: 420, fileSize: 6720000, narrator: "Dr. Rajesh Sharma", createdAt: new Date() },
      { id: randomUUID(), ghatId: 1, language: "hindi", title: "दशाश्वमेध घाट - वाराणसी का हृदय", audioUrl: "/audio/dashashwamedh-hindi.mp3", transcript: "दशाश्वमेध घाट में आपका स्वागत है...", duration: 450, fileSize: 7200000, narrator: "डॉ. प्रिया शर्मा", createdAt: new Date() }
    ];
    audioContents.forEach(content => this.audioContent.set(`${content.ghatId}-${content.language}`, content));
  }

  async getAllGhats(): Promise<Ghat[]> { return Array.from(this.ghats.values()); }
  async getGhatById(id: number): Promise<Ghat | undefined> { return this.ghats.get(id); }
  async getGhatsByCategory(category: string): Promise<Ghat[]> { return Array.from(this.ghats.values()).filter(g => g.category === category); }
  async searchGhats(query: string): Promise<Ghat[]> { const searchTerm = query.toLowerCase(); return Array.from(this.ghats.values()).filter(g => g.name.toLowerCase().includes(searchTerm) || g.hindiName.includes(query) || g.description.toLowerCase().includes(searchTerm)); }

  async getUserProgress(userId: string): Promise<UserProgress[]> { return Array.from(this.userProgress.values()).filter(p => p.userId === userId); }
  async getGhatProgress(userId: string, ghatId: number): Promise<UserProgress | undefined> { return Array.from(this.userProgress.values()).find(p => p.userId === userId && p.ghatId === ghatId); }
  async updateUserProgress(userId: string, ghatId: number, progressUpdate: Partial<InsertUserProgress>): Promise<UserProgress> {
    const existing = await this.getGhatProgress(userId, ghatId);
    if (existing) { const updated = { ...existing, ...progressUpdate }; this.userProgress.set(existing.id, updated); return updated; }
    const newProgress: UserProgress = { id: randomUUID(), userId, ghatId, visited: false, audioCompleted: false, visitedAt: null, listeningTime: 0, rating: null, notes: null, createdAt: new Date(), ...progressUpdate };
    this.userProgress.set(newProgress.id, newProgress); return newProgress;
  }

  async createUserSession(session: InsertUserSession): Promise<UserSession> { const newSession: UserSession = { id: randomUUID(), startTime: new Date(), endTime: null, totalDistance: 0, totalTime: 0, ghatsVisited: 0, language: "english", tourMode: "auto", ...session }; this.userSessions.set(newSession.id, newSession); return newSession; }
  async updateUserSession(sessionId: string, updates: Partial<InsertUserSession>): Promise<UserSession> { const session = this.userSessions.get(sessionId); if (!session) throw new Error("Session not found"); const updated = { ...session, ...updates }; this.userSessions.set(sessionId, updated); return updated; }
  async getUserSessions(userId: string): Promise<UserSession[]> { return Array.from(this.userSessions.values()).filter(s => s.userId === userId); }

  async createFeedback(feedbackData: InsertFeedback): Promise<Feedback> { const newFeedback: Feedback = { id: randomUUID(), createdAt: new Date(), category: "general", isAnonymous: false, comment: null, ...feedbackData, ghatId: feedbackData.ghatId || null }; this.feedback.set(newFeedback.id, newFeedback); return newFeedback; }
  async getFeedbackByGhat(ghatId: number): Promise<Feedback[]> { return Array.from(this.feedback.values()).filter(fb => fb.ghatId === ghatId); }
  async getRecentFeedback(limit: number = 10): Promise<Feedback[]> { return Array.from(this.feedback.values()).sort((a,b)=> (b.createdAt?.getTime()||0)-(a.createdAt?.getTime()||0)).slice(0, limit); }

  async getAudioContent(ghatId: number, language: string): Promise<AudioContent|undefined> { return this.audioContent.get(`${ghatId}-${language}`); }
  async getAudioContentByLanguage(language: string): Promise<AudioContent[]> { return Array.from(this.audioContent.values()).filter(c => c.language === language); }
  async getAudioContentByGhat(ghatId: number) { return db.select().from(audioContent).where(eq(audioContent.ghatId, ghatId)); }
}

// ---------------------
// Export Storage
// ---------------------
const USE_DATABASE = process.env.DATABASE_URL ? true : false;
export const storage: IStorage = USE_DATABASE ? new DatabaseStorage() : new MemStorage();
