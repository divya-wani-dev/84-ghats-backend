import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { storage, User } from "../storage";

// Extend Express Request to include `user`
declare module "express" {
  interface Request {
    user?: User;
  }
}

// Define JWT payload type
interface AuthPayload extends JwtPayload {
  id: string;
  role: string;
}

/**
 * Middleware: Authenticate JWT token
 * - Extracts token from "Authorization: Bearer <token>"
 * - Verifies token against JWT_SECRET
 * - Attaches logged-in user to req.user
 */
export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers["authorization"];
    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access token required",
      });
    }

    const token = authHeader.split(" ")[1]; // Bearer <token>
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      console.error("❌ JWT_SECRET missing in environment");
      return res
        .status(500)
        .json({ success: false, message: "JWT secret not configured" });
    }

    // Verify token
    const decoded = jwt.verify(token, secret) as AuthPayload;

    if (!decoded?.id) {
      return res
        .status(403)
        .json({ success: false, message: "Invalid token payload" });
    }

    // Fetch user from DB
    const user = await storage.getUserById(decoded.id);
    if (!user || user.status !== "active") {
      return res.status(401).json({
        success: false,
        message: "Invalid or inactive user",
      });
    }

    req.user = user; // Attach logged-in user
    next();
  } catch (error: any) {
    console.error("Authentication error:", error);

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ success: false, message: "Token expired" });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(403).json({ success: false, message: "Invalid token" });
    }

    return res.status(500).json({
      success: false,
      message: "Authentication failed",
      error: error.message,
    });
  }
};

/**
 * Middleware: Authorize specific roles
 * Usage: app.post("/admin", authenticateToken, authorizeRoles("Admin"), handler)
 */
export const authorizeRoles = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required roles: ${roles.join(", ")}`,
      });
    }

    next();
  };
};
