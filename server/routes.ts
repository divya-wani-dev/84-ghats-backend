import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserProgressSchema, insertUserSessionSchema, insertFeedbackSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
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
  app.post("/api/sessions", async (req, res) => {
    try {
      const validatedData = insertUserSessionSchema.parse(req.body);
      const session = await storage.createUserSession(validatedData);
      res.json(session);
    } catch (error) {
      res.status(400).json({ message: "Failed to create session" });
    }
  });

  app.put("/api/sessions/:sessionId", async (req, res) => {
    try {
      const sessionId = req.params.sessionId;
      const session = await storage.updateUserSession(sessionId, req.body);
      res.json(session);
    } catch (error) {
      res.status(400).json({ message: "Failed to update session" });
    }
  });

  app.get("/api/sessions/:userId", async (req, res) => {
    try {
      const userId = req.params.userId;
      const sessions = await storage.getUserSessions(userId);
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch sessions" });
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

  const httpServer = createServer(app);
  return httpServer;
}
