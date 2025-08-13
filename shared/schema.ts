import { sql } from "drizzle-orm";
import { pgTable, text, varchar, real, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const ghats = pgTable("ghats", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  hindiName: text("hindi_name").notNull(),
  description: text("description").notNull(),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  audioUrl: text("audio_url"),
  imageUrl: text("image_url"),
  category: text("category").notNull().default("sacred"),
  significance: text("significance"),
  timings: text("timings"),
  accessibility: text("accessibility"),
  nearbyAttractions: jsonb("nearby_attractions").$type<string[]>(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const userProgress = pgTable("user_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  ghatId: integer("ghat_id").notNull().references(() => ghats.id),
  visited: boolean("visited").default(false),
  audioCompleted: boolean("audio_completed").default(false),
  visitedAt: timestamp("visited_at"),
  listeningTime: integer("listening_time").default(0), // in seconds
  rating: integer("rating"), // 1-5 stars
  notes: text("notes"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const userSessions = pgTable("user_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  startTime: timestamp("start_time").default(sql`now()`),
  endTime: timestamp("end_time"),
  totalDistance: real("total_distance").default(0), // in km
  totalTime: integer("total_time").default(0), // in seconds
  ghatsVisited: integer("ghats_visited").default(0),
  language: text("language").default("english"),
  tourMode: text("tour_mode").default("auto"),
});

export const feedback = pgTable("feedback", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  ghatId: integer("ghat_id").references(() => ghats.id),
  rating: integer("rating").notNull(), // 1-5 stars
  comment: text("comment"),
  category: text("category").default("general"), // general, audio, navigation, content
  isAnonymous: boolean("is_anonymous").default(false),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const audioContent = pgTable("audio_content", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ghatId: integer("ghat_id").notNull().references(() => ghats.id),
  language: text("language").notNull(),
  title: text("title").notNull(),
  audioUrl: text("audio_url").notNull(),
  transcript: text("transcript"),
  duration: integer("duration"), // in seconds
  fileSize: integer("file_size"), // in bytes
  narrator: text("narrator"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertGhatSchema = createInsertSchema(ghats).omit({
  id: true,
  createdAt: true,
});

export const insertUserProgressSchema = createInsertSchema(userProgress).omit({
  id: true,
  createdAt: true,
});

export const insertUserSessionSchema = createInsertSchema(userSessions).omit({
  id: true,
});

export const insertFeedbackSchema = createInsertSchema(feedback).omit({
  id: true,
  createdAt: true,
});

export const insertAudioContentSchema = createInsertSchema(audioContent).omit({
  id: true,
  createdAt: true,
});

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
