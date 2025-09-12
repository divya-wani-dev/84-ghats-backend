import type { Express } from "express";
import { createServer, type Server } from "http";
import { Role, storage } from "./storage";
import { insertUserProgressSchema, insertUserSessionSchema, insertFeedbackSchema, audioContent } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";
import cloudAudioRoutes from "./cloud-route";
import { uploadAudioToS3, listAudioFilesFromS3, uploadToS3, listImageFilesFromS3, deleteFileFromS3 } from "./utils/s3";
import multer from "multer";
import OpenAI from "openai";

const upload = multer(); // memory storage
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});
// Helper functions for analytics and recommendations
function getMostVisitedCategory(progress: any[]) {
  const categoryCount: Record<string, number> = {};
  progress.forEach(p => {
    if (p.visited && p.ghatCategory) {
      categoryCount[p.ghatCategory] = (categoryCount[p.ghatCategory] || 0) + 1;
    }
  });
  return Object.entries(categoryCount).sort(([, a], [, b]) => b - a)[0]?.[0] || 'sacred';
}

function calculateVisitStreak(progress: any[]) {
  const visits = progress.filter(p => p.visited && p.visitedAt)
    .sort((a, b) => new Date(b.visitedAt).getTime() - new Date(a.visitedAt).getTime());

  let streak = 0;
  let currentDate = new Date();

  for (const visit of visits) {
    const visitDate = new Date(visit.visitedAt);
    const daysDiff = Math.floor((currentDate.getTime() - visitDate.getTime()) / (1000 * 60 * 60 * 24));

    if (daysDiff <= 1) {
      streak++;
      currentDate = visitDate;
    } else {
      break;
    }
  }

  return streak;
}

function calculateAchievements(progress: any[], sessions: any[]) {
  const achievements = [];
  const totalVisited = progress.filter(p => p.visited).length;
  const totalListeningTime = progress.reduce((sum, p) => sum + (p.listeningTime || 0), 0);

  if (totalVisited >= 1) achievements.push({ name: "First Steps", description: "Visited your first ghat" });
  if (totalVisited >= 10) achievements.push({ name: "Devotee", description: "Visited 10 ghats" });
  if (totalVisited >= 25) achievements.push({ name: "Pilgrim", description: "Visited 25 ghats" });
  if (totalVisited >= 50) achievements.push({ name: "Spiritual Seeker", description: "Visited 50 ghats" });
  if (totalVisited >= 84) achievements.push({ name: "Enlightened", description: "Completed the sacred journey of all 84 ghats" });

  if (totalListeningTime >= 3600) achievements.push({ name: "Attentive Listener", description: "Listened for over 1 hour" });
  if (totalListeningTime >= 18000) achievements.push({ name: "Knowledge Seeker", description: "Listened for over 5 hours" });

  return achievements;
}

function generateSmartRecommendations(ghats: any[], progress: any[], userLocation: any, timeOfDay: string, weather: string) {
  const visitedGhats = new Set(progress.filter(p => p.visited).map(p => p.ghatId));
  const unvisitedGhats = ghats.filter(g => !visitedGhats.has(g.id));

  let recommendations = [...unvisitedGhats];

  // Time-based filtering
  if (timeOfDay === 'morning') {
    recommendations = recommendations.filter(g => g.category === 'peaceful' || g.category === 'sacred');
  } else if (timeOfDay === 'evening') {
    recommendations = recommendations.filter(g => g.category === 'main' || g.name.includes('Dashashwamedh'));
  }

  // Weather-based filtering
  if (weather === 'rainy') {
    recommendations = recommendations.filter(g => g.accessibility?.includes('covered') || g.category === 'temple');
  }

  // Distance-based sorting if location available
  if (userLocation?.latitude && userLocation?.longitude) {
    recommendations.sort((a, b) => {
      const distA = Math.sqrt(Math.pow(a.latitude - userLocation.latitude, 2) + Math.pow(a.longitude - userLocation.longitude, 2));
      const distB = Math.sqrt(Math.pow(b.latitude - userLocation.latitude, 2) + Math.pow(b.longitude - userLocation.longitude, 2));
      return distA - distB;
    });
  }

  return recommendations.slice(0, 5);
}

export async function registerRoutes(app: Express): Promise<Server> {

  const upload = multer(); // memory storage

  // for multiple files
  app.post("/api/upload-audio", upload.array("audios", 10), async (req, res) => {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "No files uploaded" });
    }

    const uploadedFiles: { originalname: string; url: string }[] = [];

    try {
      for (const file of req.files as Express.Multer.File[]) {
        const key = `audios/${file.originalname}`;
        const url = await uploadAudioToS3(file.buffer, key, file.mimetype);
        uploadedFiles.push({ originalname: file.originalname, url });
      }

      res.json({ success: true, files: uploadedFiles });
    } catch (err: any) {
      console.error("S3 upload error:", err);
      res.status(500).json({ error: "Upload failed", details: err.message });
    }
  });

  app.delete("/api/delete-audio/:filename", async (req, res) => {
    try {
      const filename = req.params.filename;
      const key = `audios/${filename}`;
      await deleteFileFromS3(key);
      res.json({ success: true, message: `Deleted ${filename}` });
    } catch (err: any) {
      console.log("error", err)
      res.status(500).json({ error: "Delete failed", details: err.message });
    }
  });

  app.post("/api/upload-images", upload.array("images", 10), async (req, res) => {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "No files uploaded" });
    }
    const uploadedFiles: { originalname: string; url: string }[] = [];
    try {
      for (const file of req.files as Express.Multer.File[]) {
        const key = `images/${file.originalname}`; 
        const url = await uploadToS3(file.buffer, key, file.mimetype);
        uploadedFiles.push({ originalname: file.originalname, url });
      }
      res.json({ success: true, files: uploadedFiles });
    } catch (err: any) {
      console.error("S3 upload error:", err);
      res.status(500).json({ error: "Upload failed", details: err.message });
    }
  });

  // Fetch image files from S3
  app.get("/api/fetch-images", async (req, res) => {
    try {
      const files = await listImageFilesFromS3();
      res.json({ success: true, files });
    } catch (err: any) {
      console.error("Error fetching S3 images:", err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Fetch audio files from S3
  app.get("/api/fetch-audios", async (req, res) => {
    try {
      const files = await listAudioFilesFromS3();
      res.json({ success: true, files });
    } catch (err: any) {
      console.error("Error fetching S3 audios:", err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post("/api/register", async (req, res) => {
    try {
      const { username, email, password, role } = req.body;
      const allowedRoles: Role[] = ['admin', 'editor', 'viewer'];
      if (!allowedRoles.includes(role)) {
        return res.status(400).json({ message: `Invalid role. Must be one of ${allowedRoles.join(', ')}` });
      }
      // Hash password before saving (optional but recommended)
      // import bcrypt from 'bcrypt';
      // const hashedPassword = await bcrypt.hash(password, 10);
      const user = await storage.createUser({
        username,
        email,
        password,
        role,
      });

      res.status(201).json({
        message: "User registered successfully",
        user: { id: user.id, username: user.username, email: user.email, role: user.role }
      });
    } catch (error) {
      console.error("Register error:", error);
      res.status(500).json({ message: "Failed to register user" });
    }
  });

  // Ghats routes
  app.get("/api/ghats", async (req, res) => {
    try {
      const { category, search } = req.query;

      let ghats;
      if (search) {
        ghats = await storage.searchGhats(search as string);
      } else if (category) {
        ghats = await storage.getGhatsByCategory(category as string);
      } else {
        ghats = await storage.getAllGhats();
      }

      res.json(ghats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch ghats" });
    }
  });

  app.get("/api/ghats/:id", async (req, res) => {
    try {
      const ghatId = parseInt(req.params.id);
      const ghat = await storage.getGhatById(ghatId);
      if (!ghat) {
        return res.status(404).json({ message: "Ghat not found" });
      }
      res.json(ghat);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch ghat" });
    }
  });

  // User progress routes
  app.get("/api/progress/:userId", async (req, res) => {
    try {
      const userId = req.params.userId;
      const progress = await storage.getUserProgress(userId);
      res.json(progress);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user progress" });
    }
  });

  app.post("/api/progress/:userId/:ghatId", async (req, res) => {
    try {
      const userId = req.params.userId;
      const ghatId = parseInt(req.params.ghatId);

      const validatedData = insertUserProgressSchema.parse({
        ...req.body,
        userId,
        ghatId,
      });

      const progress = await storage.updateUserProgress(
        userId,
        ghatId,
        validatedData
      );

      res.json(progress);
    } catch (error) {
      res.status(400).json({ message: "Failed to update progress" });
    }
  });

  // User sessions routes
  // Create session
  app.post("/api/sessions", async (req, res) => {
    try {
      const validatedData = insertUserSessionSchema.parse(req.body);
      const session = await storage.createUserSession(validatedData);
      res.json(session);
    } catch (error) {
      res.status(400).json({ message: "Failed to create session" });
    }
  });

  // Update session
  app.put("/api/sessions/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const session = await storage.updateUserSession(sessionId, req.body);
      res.json(session);
    } catch (error) {
      res.status(400).json({ message: "Failed to update session" });
    }
  });

  // Fetch session
  app.get("/api/sessions/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const session = await storage.getSessionById(sessionId);
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch session" });
    }
  });

  // Feedback routes
  app.post("/api/feedback", async (req, res) => {
    try {
      const validatedData = insertFeedbackSchema.parse(req.body);
      const feedback = await storage.createFeedback(validatedData);
      res.json(feedback);
    } catch (error) {
      res.status(400).json({ message: "Failed to create feedback" });
    }
  });

  app.get("/api/feedback/recent", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const feedback = await storage.getRecentFeedback(limit);
      res.json(feedback);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch feedback" });
    }
  });

  app.get("/api/feedback/ghat/:ghatId", async (req, res) => {
    try {
      const ghatId = parseInt(req.params.ghatId);
      const feedback = await storage.getFeedbackByGhat(ghatId);
      res.json(feedback);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch ghat feedback" });
    }
  });

  // Fetch all audio contents for a given ghat
  app.get("/api/audio/:ghatId", async (req, res) => {
    try {
      const ghatId = Number(req.params.ghatId); // convert to number ✅

      const result = await db.select()
        .from(audioContent)
        .where(eq(audioContent.ghatId, ghatId));  // ghat_id filter

      if (result.length === 0) {
        return res.status(404).json({ message: "No audio found for this ghat" });
      }

      res.json(result);
    } catch (err) {
      console.error("Error fetching audio:", err);
      res.status(500).json({ message: "Failed to fetch audio content" });
    }
  });


  // Audio content routes
  app.get("/api/audio/:ghatId/:language", async (req, res) => {
    try {
      const ghatId = parseInt(req.params.ghatId);
      const language = req.params.language;

      const audioContent = await storage.getAudioContent(ghatId, language);

      if (!audioContent) {
        return res.status(404).json({ message: "Audio content not found" });
      }

      res.json(audioContent);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch audio content" });
    }
  });

  app.get("/api/audio/language/:language", async (req, res) => {
    try {
      const language = req.params.language;
      const audioContents = await storage.getAudioContentByLanguage(language);
      res.json(audioContents);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch audio content" });
    }
  });

  // AI Chatbot route with Perplexity integration
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, context, currentGhat, userLocation } = req.body;

      if (!process.env.OPENAI_API_KEY) {
        return res.status(503).json({
          reply: "I apologize, but the AI assistant service is currently unavailable. Please contact support for assistance with your questions about Varanasi ghats.",
        });
      }

      // Enhanced context for better responses
      const systemPrompt = `You are a knowledgeable and compassionate AI guide for the 84 sacred ghats of Varanasi, India. 
      
Your expertise includes:
- Historical and mythological significance of each ghat
- Hindu religious practices and rituals
- Best visiting times and practical travel advice
- Cultural etiquette and spiritual guidance
- Local traditions and festivals

Current context: ${context}
${currentGhat ? `User is currently at: ${currentGhat}` : ""}
${userLocation ? `User location: ${userLocation.latitude}, ${userLocation.longitude}` : ""}

Respond in a warm, respectful manner befitting a spiritual guide. Provide accurate information while being culturally sensitive. Keep responses helpful but concise (max 150 words).`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini", // ✅ lightweight but smart
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message },
        ],
        max_tokens: 300,
        temperature: 0.7,
      });

      const reply =
        completion.choices[0]?.message?.content ||
        "I apologize, but I couldn't process your question right now. Please try asking again.";

      res.json({ reply });
    } catch (error) {
      console.error("Chat API error:", error);
      res.status(500).json({
        reply:
          "I'm experiencing some difficulties right now. Please try again in a moment, or feel free to explore the ghats on your own while I recover.",
      });
    }
  });

  // Enhanced analytics endpoint
  app.get("/api/analytics/:userId", async (req, res) => {
    try {
      const userId = req.params.userId;
      const [progress, sessions] = await Promise.all([
        storage.getUserProgress(userId),
        storage.getUserSessions(userId)
      ]);

      const analytics = {
        totalGhatsVisited: progress.filter(p => p.visited).length,
        totalListeningTime: progress.reduce((sum, p) => sum + (p.listeningTime || 0), 0),
        totalDistance: sessions.reduce((sum, s) => sum + (s.totalDistance || 0), 0),
        totalSessions: sessions.length,
        averageRating: progress.filter(p => p.rating).reduce((sum, p, _, arr) => sum + (p.rating || 0) / arr.length, 0),
        completionPercentage: (progress.filter(p => p.visited).length / 84) * 100,
        favoriteCategory: getMostVisitedCategory(progress),
        currentStreak: calculateVisitStreak(progress),
        achievements: calculateAchievements(progress, sessions)
      };

      res.json(analytics);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // Smart recommendations endpoint
  app.get("/api/recommendations/:userId", async (req, res) => {
    try {
      const userId = req.params.userId;
      const { latitude, longitude, timeOfDay, weather } = req.query;

      const [progress, ghats] = await Promise.all([
        storage.getUserProgress(userId),
        storage.getAllGhats()
      ]);

      const recommendations = generateSmartRecommendations(
        ghats,
        progress,
        { latitude: Number(latitude), longitude: Number(longitude) },
        timeOfDay as string,
        weather as string
      );

      res.json(recommendations);
    } catch (error) {
      res.status(500).json({ message: "Failed to generate recommendations" });
    }
  });

  // Mount tourism routes
  const tourismRoutes = await import('./tourism-routes');
  app.use('/api/tourism', tourismRoutes.default || tourismRoutes);

  app.use("/api/cloud-audio", cloudAudioRoutes);

  const httpServer = createServer(app);
  return httpServer;
}
function deleteAudioFromS3(key: string) {
  throw new Error("Function not implemented.");
}

