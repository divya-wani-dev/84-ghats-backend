// import { drizzle } from 'drizzle-orm/neon-http';
// import { neon } from '@neondatabase/serverless';
// import * as schema from '@shared/schema';
// import dotenv from 'dotenv';

// // Load environment variables
// dotenv.config();

// if (!process.env.DATABASE_URL) {
//   throw new Error('DATABASE_URL environment variable is required');
// }

// // Create Neon HTTP client
// const sql = neon(process.env.DATABASE_URL);

// // Create drizzle instance
// export const db = drizzle(sql, { schema });

// // Export schema for use in other files
// export { schema };

// db.ts
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "@shared/schema";
import dotenv from "dotenv";

dotenv.config();

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export const db = drizzle(pool, { schema });
export { schema };
