import type { Express } from "express";
import { createServer, type Server } from "http";
import { type Role, storage } from "./storage";
import { insertUserProgressSchema, insertUserSessionSchema, insertFeedbackSchema, audioContent, ghats, Ghat } from "./shared/schema";
import { db, schema } from "./db";
import { sql, eq } from "drizzle-orm";
import { s3, uploadAudioToS3, listAudioFilesFromS3, uploadToS3, listImageFilesFromS3, deleteFilesFromS3, deleteFileFromS3, deleteAudioByPrefix } from "./utils/s3";
import multer from "multer";
import OpenAI from "openai";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { ListObjectsV2Command } from "@aws-sdk/client-s3";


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


  // Upload single audio and replace old ones
  app.post("/api/s3/upload-audio", upload.single("audio"), async (req, res) => {
    const { id, language } = req.body;
    const file = req.file;

    if (!id || !language || !file) {
      return res.status(400).json({ error: "id, language, and audio file are required" });
    }

    try {
      // 1️⃣ Fetch ghat info
      const ghat = await db.query.ghats.findFirst({
        where: (ghats, { eq }) => eq(ghats.id, Number(id)),
      });
      if (!ghat) return res.status(404).json({ error: "Ghat not found" });

      // 2️⃣ Map language to DB column
      const languageMap: Record<string, keyof Ghat> = {
        mr: "audio_mr", en: "audio_en", hi: "audio_hi", gu: "audio_gu",
        ta: "audio_ta", te: "audio_te", kn: "audio_kn", ml: "audio_ml",
        or: "audio_or", ur: "audio_ur", fr: "audio_fr", de: "audio_de",
        es: "audio_es", ja: "audio_ja", ko: "audio_ko",
      };
      const columnName = languageMap[language.toLowerCase()];
      if (!columnName) return res.status(400).json({ error: `Unsupported language: ${language}` });

      // 3️⃣ Collect old files (3 formats)
      const ghatNameDash = ghat.name.replace(/\s+/g, "-");
      const prefixes = [
        `audios/${id}/${language}-`,         // New structured
        `audios/${id}/`,                     // Old id format
        `audios/${ghatNameDash}-${language}` // Old flat
      ];

      const keysToDelete: string[] = [];
      for (const prefix of prefixes) {
        const listResult = await s3.send(new ListObjectsV2Command({
          Bucket: process.env.S3_BUCKET!,
          Prefix: prefix,
        }));
        const matchingKeys = listResult.Contents?.map(obj => obj.Key!).filter(Boolean) || [];
        keysToDelete.push(...matchingKeys);
      }

      // 4️⃣ Delete old files
      if (keysToDelete.length > 0) {
        await deleteFilesFromS3(keysToDelete);
        console.log(`Deleted ${keysToDelete.length} old audio(s) for ghat ${id}, lang ${language}`);
      }

      // 5️⃣ Upload new file
      const newKey = `audios/${id}/${language}-${Date.now()}-${file.originalname}`;
      const newUrl = await uploadAudioToS3(file.buffer, newKey, file.mimetype);

      // 6️⃣ Update DB
      await db.update(ghats).set({ [columnName]: newUrl }).where(eq(ghats.id, Number(id)));

      res.json({ success: true, url: newUrl });
    } catch (err: any) {
      console.error("Upload error:", err);
      res.status(500).json({ error: "Failed to upload/replace audio", details: err.message });
    }
  });

  app.delete("/api/delete-audio/*", async (req, res) => {
    try {
      const filename = req.params[0]; // this will capture `1/hi-xxxx.wav`
      const key = `audios/${filename}`;

      await deleteFileFromS3(key);

      res.json({ success: true, message: `Deleted ${filename}` });
    } catch (err: any) {
      console.error("error", err);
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

  app.get("/api/audio/download/:ghatId/:language", async (req, res) => {
    try {
      const ghatId = parseInt(req.params.ghatId);
      const language = req.params.language.toLowerCase();

      const languageMap: Record<string, keyof Ghat> = {
        mr: "audio_mr",
        en: "audio_en",
        hi: "audio_hi",
        gu: "audio_gu",
        ta: "audio_ta",
        te: "audio_te",
        kn: "audio_kn",
        ml: "audio_ml",
        or: "audio_or",
        ur: "audio_ur",
        fr: "audio_fr",
        de: "audio_de",
        es: "audio_es",
        ja: "audio_ja",
        ko: "audio_ko",
      };

      const column = languageMap[language];
      if (!column) return res.status(400).json({ message: "Unsupported language" });

      const ghat = await storage.getGhatById(ghatId);
      if (!ghat) return res.status(404).json({ message: "Ghat not found" });

      const audioUrl = ghat[column] as string;
      if (!audioUrl) return res.status(404).json({ message: "Audio not found for this language" });

      // REDIRECT to S3 URL immediately
      res.redirect(audioUrl);

    } catch (err: any) {
      console.error("Download audio error:", err);
      res.status(500).json({ message: "Failed to download audio", error: err.message });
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

  app.post("/api/login", async (req, res) => {
    try {
      const email = (req.body.email || "").trim();
      const password = (req.body.password || "").trim();

      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Compare against hashed password
      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        return res.status(401).json({ message: "Invalid password" });
      }

      const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET || "supersecretkey",
        { expiresIn: "7d" }
      );

      res.json({
        message: "Login successful",
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          status: user.status,
          firstName: user.firstName,
          lastName: user.lastName,
        },
        token,
      });
    } catch (err: any) {
      console.error("Login error:", err);
      res.status(500).json({ message: "Failed to login", error: err.message });
    }
  });

  app.post("/api/register", async (req, res) => {
    try {
      const { username, email, password, role, firstName, lastName } = req.body;

      if (!username || !email || !password || !role) {
        return res.status(400).json({ message: "All fields are required" });
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: "Invalid email format" });
      }

      if (password.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters" });
      }

      const allowedRoles: Role[] = ["Admin", "Editor", "Viewer"];
      if (!allowedRoles.includes(role)) {
        return res.status(400).json({
          message: `Invalid role. Must be one of ${allowedRoles.join(", ")}`
        });
      }

      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(409).json({ message: "Email already registered" });
      }

      const user = await storage.createUser({
        username,
        email,
        password,
        role,
        firstName,
        lastName,
      });
      res.status(201).json({
        message: "User registered successfully",
        user: {
          id: user.id,
          username: user.username,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          status: user.status,
          createdAt: user.createdAt,
        },
      });

    } catch (error: any) {
      console.error("Register error:", error);
      res.status(500).json({ message: "Failed to register user", error: error.message });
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

  // Add a new ghat
  app.post("/api/create/ghat", async (req, res) => {
    try {
      const { name, description, latitude, longitude } = req.body;

      if (!name || latitude == null || longitude == null) {
        return res.status(400).json({ message: "Name, latitude, and longitude are required" });
      }

      // Build ghat data without id — let DB assign it
      const newGhatData: Partial<Ghat> = {
        name,
        description: description || "",
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        category: "",         // default empty
        createdAt: new Date(),
        updatedAt: new Date(),
        audio_hi: null,
        audio_en: null,
        audio_mr: null,
        audio_gu: null,
        audio_ta: null,
        audio_te: null,
        audio_kn: null,
        audio_ml: null,
        audio_or: null,
        audio_ur: null,
        audio_fr: null,
        audio_de: null,
        audio_es: null,
        audio_ja: null,
        audio_ko: null,
      };

      // Call database storage
      if (!storage.addGhat) {
        return res.status(500).json({ message: "Ghat creation not supported in this storage mode" });
      }
      const addedGhat = await storage.addGhat(newGhatData);
      res.status(201).json({ message: "Ghat added successfully", ghat: addedGhat });
    } catch (error: any) {
      console.error("Add ghat error:", error);

      // If duplicate key error (sequence out-of-sync), log detailed info
      if (error.code === "23505") {
        console.error("Duplicate key error. Make sure the 'ghats_id_seq' sequence is in sync.");
      }

      res.status(500).json({ message: "Failed to add ghat", error: error.message });
    }
  });

  // Edit / Update a ghat by ID
  app.put("/api/ghats/:id", async (req, res) => {
    try {
      const ghatId = parseInt(req.params.id);
      const updatedData = req.body;
      const updatedGhat = await storage.updateGhatById(ghatId, updatedData);

      if (!updatedGhat) {
        return res.status(404).json({ message: "Ghat not found" });
      }

      res.json({ message: "Ghat updated successfully", ghat: updatedGhat });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to update ghat" });
    }
  });

  // Delete a ghat by ID
  app.delete("/api/ghats/:id", async (req, res) => {
    try {
      const ghatId = parseInt(req.params.id);

      const deleted = await storage.deleteGhatById(ghatId);

      if (!deleted) {
        return res.status(404).json({ message: "Ghat not found" });
      }

      res.json({ message: "Ghat deleted successfully" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to delete ghat" });
    }
  });

  //Users
  // Fetch all users
  app.get("/api/users", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      console.log("DB Users:", users[0]);
      const userList = users.map(u => ({
        id: u.id,
        username: u.username,
        email: u.email,
        firstName: u.firstName,
        lastName: u.lastName,
        role: u.role,
        status: u.status,
        createdAt: u.createdAt
      }));
      res.json(userList);
    } catch (err: any) {
      console.error("Failed to fetch users:", err);
      res.status(500).json({ message: "Failed to fetch users", error: err.message });
    }
  });

  app.post("/api/user/create", async (req, res) => {
    try {
      const { username, email, password, firstName, lastName, role, status } = req.body;

      if (!username || !email || !password || !role) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "Email already exists" });
      }

      const adminEmail = req.user?.email || "system";

      const newUser = await storage.createUser(
        { username, email, password, firstName, lastName, role, status },
        adminEmail
      );

      // Return only safe fields
      const userResponse = {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        role: newUser.role,
        status: newUser.status,
        createdAt: newUser.createdAt
      };

      res.status(201).json(userResponse);
    } catch (err: any) {
      console.error("Failed to create user:", err);
      res.status(500).json({ message: "Failed to create user", error: err.message });
    }
  });

  app.put("/api/users/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { username, email, firstName, lastName, role, status } = req.body;

      const updatedUser = await storage.updateUser(id, {
        username,
        email,
        firstName,
        lastName,
        role,
        status,
      });

      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({ message: "User updated successfully", user: updatedUser });
    } catch (err: any) {
      console.error("Failed to update user:", err);
      res
        .status(500)
        .json({ message: "Failed to update user", error: err.message });
    }
  });

  app.delete("/api/users/:id", async (req, res) => {
    try {
      const { id } = req.params;

      const deleted = await storage.deleteUser(id);

      if (!deleted) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({ message: "User deleted successfully" });
    } catch (err: any) {
      console.error("Failed to delete user:", err);
      res
        .status(500)
        .json({ message: "Failed to delete user", error: err.message });
    }
  });


  app.put("/api/ghats/:id", async (req, res) => {
    try {
      const ghatId = parseInt(req.params.id);
      if (isNaN(ghatId)) {
        return res.status(400).json({ message: "Invalid ghat ID" });
      }
      const { name, latitude, longitude, description } = req.body;
      const updatedGhat = await storage.updateGhatById(ghatId, {
        name,
        latitude,
        longitude,
        description,
      });

      if (!updatedGhat) {
        return res.status(404).json({ message: "Ghat not found" });
      }

      res.json({
        message: "Ghat updated successfully",
        ghat: updatedGhat,
      });
    } catch (error) {
      console.error("Error updating ghat:", error);
      res.status(500).json({ message: "Failed to update ghat" });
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

  app.get("/api/users/:userId/stats", async (req, res) => {
    try {
      const userId = req.params.userId;

      // 1️⃣ Get user progress
      const progress = await storage.getUserProgress(userId);
      // Count visited ghats (assuming `visited` is boolean or `ghatsVisited` in session)
      const visitedGhats = progress.filter(p => p.visited).length;

      // Collect languages & tourModes
      const languages = Array.from(new Set(progress.map(p => p.language).filter(Boolean)));
      const tourModes = Array.from(new Set(progress.map(p => p.tourMode).filter(Boolean)));

      // 2️⃣ Get user sessions
      const sessions = await storage.getUserSessions(userId); // should match your type

      // Sum totalDistance (your type uses totalDistance)
      const totalDistance = sessions.reduce(
        (sum, s) => sum + (s.totalDistance || 0),
        0
      );

      // Get earliest startTime and latest endTime
      const startTime = sessions.length > 0 ? sessions[0].startTime : null;
      const endTime = sessions.length > 0 ? sessions[sessions.length - 1].endTime : null;

      res.json({
        visitedGhats,
        startTime,
        endTime,
        totalDistance,
        languages,
        tourModes,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to fetch user stats" });
    }
  });


  // User sessions routes
  // Create session
  app.post("/api/sessions", async (req, res) => {
    try {
      const validatedData = insertUserSessionSchema.parse(req.body);
      const session = await storage.createUserSession(validatedData);
      res.json(session);
    } catch (error: any) {
      console.error("Create Session Error:", error);
      res.status(400).json({ message: "Failed to create session", error: error.issues || error.message });
    }
  });

  // Update session
  app.put("/api/sessions/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const { totalTime, ...rest } = req.body;

      // If totalTime is sent, add it instead of replacing
      let updateData: any = { ...rest };

      if (typeof totalTime === "number") {
        updateData.totalTime = sql`${schema.userSessions.totalTime} + ${Math.floor(totalTime)}`;
      }

      const session = await db
        .update(schema.userSessions)
        .set(updateData)
        .where(eq(schema.userSessions.id, sessionId))
        .returning();

      if (!session || session.length === 0) {
        return res.status(404).json({ message: "Session not found" });
      }

      res.json(session[0]);
    } catch (error) {
      console.error("Update session error:", error);
      res.status(400).json({ message: "Failed to update session" });
    }
  });


  app.post("/api/sessions/:sessionId/end", async (req, res) => {
    const { sessionId } = req.params;
    const { totalDistance } = req.body;
    console.log("session end")
    const session = await storage.updateUserSession(sessionId, {
      endTime: new Date(),
      totalDistance,
    });

    res.json(session);
  });

  // Fetch session by ID
  app.get("/api/sessions/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      // Assuming you have a storage method to get session by ID
      const session = await storage.getUserSessions(sessionId);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      console.error("Failed to fetch session:", error);
      res.status(400).json({ message: "Failed to fetch session" });
    }
  });

  app.get("/api/users/:userId/sessions", async (req, res) => {
    try {
      const { userId } = req.params;
      const sessions = await storage.getUserSessions(userId);

      if (!sessions || sessions.length === 0) {
        return res.status(404).json({ message: "No sessions found for this user" });
      }

      res.json(sessions);
    } catch (error) {
      console.error("Failed to fetch user sessions:", error);
      res.status(400).json({ message: "Failed to fetch user sessions" });
    }
  });

  app.get("/api/users/:userId/sessions/:sessionId", async (req, res) => {
    try {
      const { userId, sessionId } = req.params;

      const session = await storage.getSessionByUser(userId, sessionId);

      if (!session) {
        return res.status(404).json({ message: "Session not found for this user" });
      }
      res.json(session);
    } catch (error) {
      console.error("Failed to fetch user session:", error);
      res.status(400).json({ message: "Failed to fetch user session" });
    }
  });

  app.get("/api/user/:userId/sessions/summary", async (req, res) => {
    try {
      const { userId } = req.params;
      const sessions = await storage.getUserSessions(userId);

      if (!sessions || sessions.length === 0) {
        return res.status(404).json({ message: "No sessions found for this user" });
      }

      // Aggregate totals
      const totals = sessions.reduce(
        (acc, session) => {
          acc.totalDistance += session.totalDistance || 0;
          acc.totalTime += session.totalTime || 0;
          acc.ghatsVisited += session.ghatsVisited || 0;
          return acc;
        },
        { totalDistance: 0, totalTime: 0, ghatsVisited: 0 }
      );

      res.json({
        userId,
        sessionCount: sessions.length,
        ...totals,
      });
    } catch (error) {
      console.error("Failed to fetch user sessions summary:", error);
      res.status(400).json({ message: "Failed to fetch user sessions summary" });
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

  // Update feedback status (admin only)
  app.put("/api/feedback/:id/status", async (req, res) => {
    const { id } = req.params;
    const { status } = req.body; // approved, hidden, reported

    if (!["approved", "hidden", "reported"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    try {
      // Update feedback status using your storage or ORM
      const updated = await storage.updateFeedbackStatus(id, status);
      res.json(updated);
    } catch (error) {
      console.error("Failed to update feedback status:", error);
      res.status(500).json({ message: "Failed to update feedback status" });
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
      const ghatId = Number(req.params.ghatId);
      const result = await db.select()
        .from(audioContent)
        .where(eq(audioContent.ghatId, ghatId));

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

  const httpServer = createServer(app);
  return httpServer;
}
function deleteAudioFromS3(key: string) {
  throw new Error("Function not implemented.");
}

function uuidv4() {
  throw new Error("Function not implemented.");
}

