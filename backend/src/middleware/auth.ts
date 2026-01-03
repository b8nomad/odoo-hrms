import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "@src/lib/config";
import { UnauthorizedError, ForbiddenError } from "@src/lib/error";
import prisma from "@src/lib/db";
import { UserRole } from "@prisma/client";

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: UserRole;
        employeeId?: string;
      };
    }
  }
}

/**
 * Authentication middleware
 * Verifies JWT token from cookie or Authorization header
 * Attaches user info to request object
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Get token from cookie or Authorization header
    let token: string | undefined;

    // Try to get from cookie first
    if (req.cookies && req.cookies["session-token"]) {
      token = req.cookies["session-token"];
    }
    // Fallback to Authorization header
    else if (req.headers.authorization) {
      const authHeader = req.headers.authorization;
      if (authHeader.startsWith("Bearer ")) {
        token = authHeader.substring(7);
      }
    }

    if (!token) {
      throw new UnauthorizedError("Authentication required. Please sign in.");
    }

    // Verify token
    let decoded: any;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (error) {
      throw new UnauthorizedError("Invalid or expired token. Please sign in again.");
    }

    // Fetch user from database
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: {
        employee: {
          select: {
            id: true,
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedError("User not found. Please sign in again.");
    }

    // Check if user is verified
    if (!user.isVerified) {
      throw new ForbiddenError(
        "Please verify your email before accessing this resource."
      );
    }

    // Attach user info to request object
    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      employeeId: user.employee?.id,
    };

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Role-based authorization middleware
 * Use after authenticate middleware
 * @param roles - Array of allowed roles
 */
export const authorize =
  (...roles: UserRole[]) =>
  (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(
        new UnauthorizedError("Authentication required. Please sign in.")
      );
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new ForbiddenError(
          "You do not have permission to access this resource."
        )
      );
    }

    next();
  };

/**
 * Convenience middleware for admin-only routes
 */
export const requireAdmin = authorize(UserRole.ADMIN);

/**
 * Convenience middleware for employee-only routes
 */
export const requireEmployee = authorize(UserRole.EMPLOYEE);

