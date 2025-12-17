import { sql } from "drizzle-orm";
import { pgTable, text, varchar, real, integer, boolean, timestamp, jsonb, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import type { GeoJsonObject } from "geojson";

// ---------- Ghats Table ----------
export const ghats = pgTable("ghats", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  hindiName: text("hindi_name").notNull(),
  description: text("description").notNull(),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  cloudUrl: text("cloud_url"),
  imageUrl: text("image_url"),
  category: text("category").notNull().default("sacred"),
  significance: text("significance"),
  timings: text("timings"),
  accessibility: text("accessibility"),
  nearbyAttractions: jsonb("nearby_attractions").$type<string[]>(),
  boundary: jsonb("boundary").$type<GeoJsonObject | null>(),
  area: real("area"),
  location: text("location"),
  audio_mr: text("audio_mr"),
  audio_en: text("audio_en"),
  audio_hi: text("audio_hi"),
  audio_gu: text("audio_gu"),
  audio_ta: text("audio_ta"),
  audio_te: text("audio_te"),
  audio_kn: text("audio_kn"),
  audio_ml: text("audio_ml"),
  audio_or: text("audio_or"),
  audio_ur: text("audio_ur"),
  audio_fr: text("audio_fr"),
  audio_de: text("audio_de"),
  audio_es: text("audio_es"),
  audio_ja: text("audio_ja"),
  audio_ko: text("audio_ko"),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").defaultNow().$onUpdate(() => new Date()),
});

// ---------- User Progress ----------
export const userProgress = pgTable("user_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  ghatId: uuid("ghat_id").notNull().references(() => ghats.id),
  visited: boolean("visited").default(false),
  audioCompleted: boolean("audio_completed").default(false),
  visitedAt: timestamp("visited_at"),
  listeningTime: integer("listening_time").default(0),
  rating: integer("rating"),
  notes: text("notes"),
  sessionId: varchar("session_id"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// ---------- User Sessions ----------
export const userSessions = pgTable("user_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  startTime: timestamp("start_time").default(sql`now()`),
  endTime: timestamp("end_time"),
  totalDistance: real("total_distance").default(0),
  totalTime: integer("total_time").default(0),
  ghatsVisited: uuid("ghats_visited").array().default(sql`'{}'::uuid[]`),
  language: text("language").default("english"),
  tourMode: text("tour_mode").default("auto"),
  journeyProgress: integer("journey_progress").default(0),
});

// ---------- Feedback ----------
export const feedback = pgTable("feedback", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  ghatId: uuid("ghat_id").references(() => ghats.id),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  category: text("category").default("general"),
  status: text("status").default("pending"),
  isAnonymous: boolean("is_anonymous").default(false),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// ---------- Audio Content ----------
export const audioContent = pgTable("audio_content", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ghatId: uuid("ghat_id").notNull().references(() => ghats.id),
  language: text("language").notNull(),
  title: text("title").notNull(),
  audioUrl: text("audio_url").notNull(),
  transcript: text("transcript"),
  duration: integer("duration"),
  fileSize: integer("file_size"),
  narrator: text("narrator"),
  audio_file_path: text("audio_file_path"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// ---------- Users ----------
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  avatarUrl: text("avatar_url"),
  isEmailVerified: boolean("is_email_verified").default(false),
  role: text("role").default("user"),
  status: text("status").default("active"),
  preferences: jsonb("preferences").$type<{
    language?: string;
    tourMode?: string;
    notifications?: boolean;
    theme?: string;
  }>(),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

// ---------- Audit Logs ----------
export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  action: text("action").notNull(),
  performedBy: text("performed_by").notNull(),
  target: text("target"),
  details: text("details"),
  userId: uuid("user_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

// ---------- Insert Schemas ----------
export const insertGhatSchema = createInsertSchema(ghats).omit({ id: true, createdAt: true });
export const insertUserProgressSchema = createInsertSchema(userProgress).omit({ id: true, createdAt: true });
export const insertUserSessionSchema = createInsertSchema(userSessions)
  .omit({ id: true })
  .extend({
    startTime: z.preprocess((val) => val ? new Date(val as string | Date) : undefined, z.date()),
    endTime: z.preprocess((val) => val ? new Date(val as string | Date) : undefined, z.date().optional()),
    ghatsVisited: z.array(z.string().uuid()).default([]),
  });
export const insertFeedbackSchema = createInsertSchema(feedback).omit({ id: true, createdAt: true });
export const insertAudioContentSchema = createInsertSchema(audioContent).omit({ id: true, createdAt: true });
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });

// ---------- Types ----------
export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;
export type Ghat = typeof ghats.$inferSelect;
export type InsertGhat = z.infer<typeof insertGhatSchema>;
export type UserProgress = typeof userProgress.$inferSelect;
export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;
export type UserSession = typeof userSessions.$inferSelect;
export type InsertUserSession = z.infer<typeof insertUserSessionSchema>;
export type Feedback = typeof feedback.$inferSelect;
export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;
export type AudioContent = typeof audioContent.$inferSelect;
export type InsertAudioContent = z.infer<typeof insertAudioContentSchema>;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
