import { type Ghat, type UserProgress, type UserSession, type Feedback, type AudioContent, type InsertGhat, type InsertUserProgress, type InsertUserSession, type InsertFeedback, type InsertAudioContent } from "@shared/schema";
import { randomUUID } from "crypto";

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
  
  // Feedback
  createFeedback(feedback: InsertFeedback): Promise<Feedback>;
  getFeedbackByGhat(ghatId: number): Promise<Feedback[]>;
  getRecentFeedback(limit?: number): Promise<Feedback[]>;
  
  // Audio Content
  getAudioContent(ghatId: number, language: string): Promise<AudioContent | undefined>;
  getAudioContentByLanguage(language: string): Promise<AudioContent[]>;
}

export class MemStorage implements IStorage {
  private ghats: Map<number, Ghat> = new Map();
  private userProgress: Map<string, UserProgress> = new Map();
  private userSessions: Map<string, UserSession> = new Map();
  private feedback: Map<string, Feedback> = new Map();
  private audioContent: Map<string, AudioContent> = new Map();

  constructor() {
    this.initializeGhats();
    this.initializeAudioContent();
  }

  private initializeGhats() {
    const sampleGhats: Ghat[] = [
      {
        id: 1,
        name: "Dashashwamedh Ghat",
        hindiName: "दशाश्वमेध घाट",
        description: "Most famous ghat in Varanasi, known for its spectacular evening Ganga Aarti ceremony. The name means 'ten horse sacrifices' referring to ancient Vedic rituals.",
        latitude: 25.3015,
        longitude: 83.0164,
        audioUrl: "/audio/dashashwamedh-ghat.mp3",
        imageUrl: "/images/dashashwamedh-ghat.jpg",
        category: "main",
        significance: "Primary religious and cultural center",
        timings: "24/7, Aarti at 6:45 PM",
        accessibility: "Accessible by boat and road",
        nearbyAttractions: ["Kashi Vishwanath Temple", "Manikarnika Ghat"],
        createdAt: new Date(),
      },
      {
        id: 2,
        name: "Manikarnika Ghat",
        hindiName: "मणिकर्णिका घाट",
        description: "One of the oldest and most sacred cremation ghats in Varanasi. Believed to grant moksha (liberation) to those cremated here.",
        latitude: 25.3075,
        longitude: 83.0188,
        audioUrl: "/audio/manikarnika-ghat.mp3",
        imageUrl: "/images/manikarnika-ghat.jpg",
        category: "cremation",
        significance: "Sacred cremation ground, pathway to moksha",
        timings: "24/7",
        accessibility: "Accessible by boat and narrow lanes",
        nearbyAttractions: ["Scindia Ghat", "Jalashayi Ghat"],
        createdAt: new Date(),
      },
      {
        id: 3,
        name: "Assi Ghat",
        hindiName: "असी घाट",
        description: "Southernmost ghat of Varanasi, popular for morning prayers, yoga sessions, and boat rides. A peaceful retreat for spiritual seekers.",
        latitude: 25.2820,
        longitude: 83.0086,
        audioUrl: "/audio/assi-ghat.mp3",
        imageUrl: "/images/assi-ghat.jpg",
        category: "peaceful",
        significance: "Morning prayers and meditation",
        timings: "5:00 AM - 10:00 PM",
        accessibility: "Easy road access, parking available",
        nearbyAttractions: ["Tulsi Ghat", "Ganga Mahal Ghat"],
        createdAt: new Date(),
      }
    ];

    sampleGhats.forEach(ghat => this.ghats.set(ghat.id, ghat));
  }

  private initializeAudioContent() {
    const audioContents: AudioContent[] = [
      {
        id: randomUUID(),
        ghatId: 1,
        language: "english",
        title: "Dashashwamedh Ghat - The Heart of Varanasi",
        audioUrl: "/audio/dashashwamedh-english.mp3",
        transcript: "Welcome to Dashashwamedh Ghat, the most vibrant and sacred ghat of Varanasi...",
        duration: 420,
        fileSize: 6720000,
        narrator: "Dr. Rajesh Sharma",
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        ghatId: 1,
        language: "hindi",
        title: "दशाश्वमेध घाट - वाराणसी का हृदय",
        audioUrl: "/audio/dashashwamedh-hindi.mp3",
        transcript: "दशाश्वमेध घाट में आपका स्वागत है, यह वाराणसी का सबसे जीवंत और पवित्र घाट है...",
        duration: 450,
        fileSize: 7200000,
        narrator: "डॉ. प्रिया शर्मा",
        createdAt: new Date(),
      }
    ];

    audioContents.forEach(content => 
      this.audioContent.set(`${content.ghatId}-${content.language}`, content)
    );
  }

  async getAllGhats(): Promise<Ghat[]> {
    return Array.from(this.ghats.values());
  }

  async getGhatById(id: number): Promise<Ghat | undefined> {
    return this.ghats.get(id);
  }

  async getGhatsByCategory(category: string): Promise<Ghat[]> {
    return Array.from(this.ghats.values()).filter(ghat => ghat.category === category);
  }

  async searchGhats(query: string): Promise<Ghat[]> {
    const searchTerm = query.toLowerCase();
    return Array.from(this.ghats.values()).filter(ghat => 
      ghat.name.toLowerCase().includes(searchTerm) ||
      ghat.hindiName.includes(query) ||
      ghat.description.toLowerCase().includes(searchTerm)
    );
  }

  async getUserProgress(userId: string): Promise<UserProgress[]> {
    return Array.from(this.userProgress.values()).filter(progress => progress.userId === userId);
  }

  async getGhatProgress(userId: string, ghatId: number): Promise<UserProgress | undefined> {
    return Array.from(this.userProgress.values()).find(progress => 
      progress.userId === userId && progress.ghatId === ghatId
    );
  }

  async updateUserProgress(userId: string, ghatId: number, progressUpdate: Partial<InsertUserProgress>): Promise<UserProgress> {
    const existingProgress = await this.getGhatProgress(userId, ghatId);
    
    if (existingProgress) {
      const updated = { ...existingProgress, ...progressUpdate };
      this.userProgress.set(existingProgress.id, updated);
      return updated;
    } else {
      const newProgress: UserProgress = {
        id: randomUUID(),
        userId,
        ghatId,
        visited: false,
        audioCompleted: false,
        visitedAt: null,
        listeningTime: 0,
        rating: null,
        notes: null,
        createdAt: new Date(),
        ...progressUpdate,
      };
      this.userProgress.set(newProgress.id, newProgress);
      return newProgress;
    }
  }

  async createUserSession(session: InsertUserSession): Promise<UserSession> {
    const newSession: UserSession = {
      id: randomUUID(),
      startTime: new Date(),
      endTime: null,
      totalDistance: 0,
      totalTime: 0,
      ghatsVisited: 0,
      language: "english",
      tourMode: "auto",
      ...session,
    };
    this.userSessions.set(newSession.id, newSession);
    return newSession;
  }

  async updateUserSession(sessionId: string, updates: Partial<InsertUserSession>): Promise<UserSession> {
    const session = this.userSessions.get(sessionId);
    if (!session) {
      throw new Error("Session not found");
    }
    const updated = { ...session, ...updates };
    this.userSessions.set(sessionId, updated);
    return updated;
  }

  async getUserSessions(userId: string): Promise<UserSession[]> {
    return Array.from(this.userSessions.values()).filter(session => session.userId === userId);
  }

  async createFeedback(feedbackData: InsertFeedback): Promise<Feedback> {
    const newFeedback: Feedback = {
      id: randomUUID(),
      createdAt: new Date(),
      category: "general",
      isAnonymous: false,
      ...feedbackData,
      ghatId: feedbackData.ghatId || null,
    };
    this.feedback.set(newFeedback.id, newFeedback);
    return newFeedback;
  }

  async getFeedbackByGhat(ghatId: number): Promise<Feedback[]> {
    return Array.from(this.feedback.values()).filter(fb => fb.ghatId === ghatId);
  }

  async getRecentFeedback(limit: number = 10): Promise<Feedback[]> {
    return Array.from(this.feedback.values())
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0))
      .slice(0, limit);
  }

  async getAudioContent(ghatId: number, language: string): Promise<AudioContent | undefined> {
    return this.audioContent.get(`${ghatId}-${language}`);
  }

  async getAudioContentByLanguage(language: string): Promise<AudioContent[]> {
    return Array.from(this.audioContent.values()).filter(content => content.language === language);
  }
}

export const storage = new MemStorage();
