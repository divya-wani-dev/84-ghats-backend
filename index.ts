import express, { type Request, Response, NextFunction } from "express";
import cors from "cors";
import { registerRoutes } from "./routes";
import dotenv from "dotenv";
import { storage } from "./storage";
import jwt from "jsonwebtoken";

dotenv.config();

const app = express();

const corsOptions = {
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Range'],
  exposedHeaders: ['X-Total-Count', 'Accept-Ranges', 'Content-Range', 'Content-Length']
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Middleware for JWT / user tracking
app.use((req, _res, next) => {
  let userEmail: string | null = null;

  const authHeader = req.headers["authorization"];
  if (authHeader?.startsWith("Bearer ")) {
    try {
      const token = authHeader.slice(7);
      const decoded: any = jwt.verify(token, process.env.JWT_SECRET || "default_secret");
      userEmail = decoded.email ?? null;
    } catch (err) {
      console.warn("JWT verification failed:", (err as Error).message);
    }
  }

  if (!userEmail && req.headers["x-user-email"]) {
    userEmail = String(req.headers["x-user-email"]);
  }

  // storage.setCurrentUser(userEmail);
  next();
});

// Optional logging and headers middleware
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      console.log(`${req.method} ${path} ${res.statusCode} in ${duration}ms`);
    }
  });

  next();
});

// Register API routes
(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });

  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen(port, "0.0.0.0", () => {
    console.log(`Backend server running on port ${port}`);
  });
})();
