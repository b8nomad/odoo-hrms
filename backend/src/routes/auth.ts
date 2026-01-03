import { catchAsync } from "@src/lib/catchAsync";
import prisma from "@src/lib/db";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "@src/lib/error";
import { Router } from "express";

import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "@src/lib/config";
import { ok } from "@src/lib/response";
import { UserRole } from "@prisma/client";

const router = Router();

// Password validation helper
const validatePassword = (password: string): void => {
  if (password.length < 8) {
    throw new ValidationError("Password must be at least 8 characters long");
  }
  if (!/[A-Z]/.test(password)) {
    throw new ValidationError(
      "Password must contain at least one uppercase letter"
    );
  }
  if (!/[a-z]/.test(password)) {
    throw new ValidationError(
      "Password must contain at least one lowercase letter"
    );
  }
  if (!/[0-9]/.test(password)) {
    throw new ValidationError("Password must contain at least one number");
  }
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    throw new ValidationError(
      "Password must contain at least one special character"
    );
  }
};

// Email validation helper
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

router.post(
  "/auth/signup",
  catchAsync(async (req, res) => {
    const { employeeCode, email, password, role, firstName, lastName } =
      req.body;

    // Validate required fields
    if (
      !employeeCode ||
      !email ||
      !password ||
      !role ||
      !firstName ||
      !lastName
    ) {
      throw new ValidationError(
        "Missing required fields: employeeCode, email, password, role, firstName, lastName"
      );
    }

    // Validate email format
    if (!validateEmail(email)) {
      throw new ValidationError("Invalid email format");
    }

    // Validate role
    if (!Object.values(UserRole).includes(role)) {
      throw new ValidationError(
        `Invalid role. Must be one of: ${Object.values(UserRole).join(", ")}`
      );
    }

    // Validate password
    validatePassword(password);

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictError("Email already registered");
    }

    // Check if employee code already exists
    const existingEmployee = await prisma.employee.findUnique({
      where: { employeeCode },
    });

    if (existingEmployee) {
      throw new ConflictError("Employee code already exists");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user and employee in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create user
      const user = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          role: role as UserRole,
          isVerified: false, // Email verification required
        },
      });

      // Create employee record
      // Note: For signup, we'll need basic employee info
      // Additional fields like jobTitle, department, joinDate should be set by admin
      const employee = await tx.employee.create({
        data: {
          employeeCode,
          userId: user.id,
          firstName,
          lastName,
          jobTitle: "", // To be set by admin
          department: "", // To be set by admin
          joinDate: new Date(), // Default to current date, can be updated by admin
        },
      });

      return { user, employee };
    });

    res.status(201).json(
      ok(
        {
          userId: result.user.id,
          email: result.user.email,
          role: result.user.role,
          employeeCode: result.employee.employeeCode,
        },
        "User registered successfully. Please verify your email to activate your account."
      )
    );
  })
);

router.post(
  "/auth/signin",
  catchAsync(async (req, res) => {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      throw new ValidationError("Email and password are required");
    }

    // Find user with employee relation
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedError("Invalid email or password");
    }

    // Check if password is valid
    const isPassValid = await bcrypt.compare(password, user.password);

    if (!isPassValid) {
      throw new UnauthorizedError("Invalid email or password");
    }

    // Check if email is verified
    if (!user.isVerified) {
      throw new ForbiddenError("Please verify your email before signing in");
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      JWT_SECRET,
      {
        expiresIn: "7d", // Token expires in 7 days
      }
    );

    // Set cookie
    res.cookie("session-token", token, {
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.json(
      ok(
        {
          user: {
            id: user.id,
            email: user.email,
            role: user.role,
            employee: user.employee,
          },
          token, // Also return token in response for frontend storage if needed
        },
        "User successfully logged in"
      )
    );
  })
);

router.post(
  "/auth/logout",
  catchAsync(async (req, res) => {
    // Clear the session cookie
    res.clearCookie("session-token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.json(ok(null, "User successfully logged out"));
  })
);

export default router;
