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
import { sendCredentialsEmail, sendOtpEmail } from "@src/emails";
import { generateEmployeeCode } from "@src/lib/employeeId";
import { generatePassword, validatePasswordStrength } from "@src/lib/password";
import { authenticate } from "@src/middleware/auth";
import { createOtp, verifyOtp } from "@src/lib/otp";

const router = Router();

// Bootstrap: Create first admin account (no authentication required)
router.post(
  "/auth/bootstrap-admin",
  catchAsync(async (req, res) => {
    // Check if any admin already exists
    const existingAdmin = await prisma.user.findFirst({
      where: { role: UserRole.ADMIN },
    });

    if (existingAdmin) {
      throw new ForbiddenError(
        "Admin account already exists. Use admin panel to create new users."
      );
    }

    const { email, password, firstName, lastName, jobTitle, department, joinDate } = req.body;

    // Validate required fields
    if (!email || !password || !firstName || !lastName || !jobTitle || !department || !joinDate) {
      throw new ValidationError(
        "Missing required fields: email, password, firstName, lastName, jobTitle, department, joinDate"
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new ValidationError("Invalid email format");
    }

    // Validate password strength
    const passwordValidation = validatePasswordStrength(password);
    if (!passwordValidation.isValid) {
      throw new ValidationError(passwordValidation.errors.join(", "));
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictError("Email already registered");
    }

    // Parse join date
    const parsedJoinDate = new Date(joinDate);
    if (isNaN(parsedJoinDate.getTime())) {
      throw new ValidationError("Invalid join date");
    }

    // Generate employee code
    const { employeeCode, serialNumber, joinYear } = await generateEmployeeCode(
      firstName,
      lastName,
      parsedJoinDate
    );

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user and employee in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create user
      const user = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          role: UserRole.ADMIN,
          isVerified: true, // Bootstrap admin is auto-verified
          mustChangePassword: false, // User set their own password
        },
      });

      // Create employee record
      const employee = await tx.employee.create({
        data: {
          employeeCode,
          userId: user.id,
          firstName,
          lastName,
          jobTitle,
          department,
          joinDate: parsedJoinDate,
          joinYear,
          serialNumber,
        },
      });

      return { user, employee };
    });

    res.status(201);
    ok(res,
      {
        userId: result.user.id,
        email: result.user.email,
        role: result.user.role,
        employeeCode: result.employee.employeeCode,
      },
      "Admin account created successfully. You can now sign in."
    );
  })
);

// Admin creates new employee (replaces public signup)
router.post(
  "/auth/create-employee",
  authenticate,
  catchAsync(async (req, res) => {
    // Check if user is admin
    if (req.user?.role !== UserRole.ADMIN) {
      throw new ForbiddenError("Only admins can create new employees");
    }

    const {
      email,
      role,
      firstName,
      lastName,
      phone,
      jobTitle,
      department,
      joinDate,
    } = req.body;

    // Validate required fields
    if (!email || !role || !firstName || !lastName || !joinDate || !jobTitle || !department) {
      throw new ValidationError(
        "Missing required fields: email, role, firstName, lastName, jobTitle, department, joinDate"
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new ValidationError("Invalid email format");
    }

    // Validate role
    if (!Object.values(UserRole).includes(role)) {
      throw new ValidationError(
        `Invalid role. Must be one of: ${Object.values(UserRole).join(", ")}`
      );
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictError("Email already registered");
    }

    // Parse join date
    const parsedJoinDate = new Date(joinDate);
    if (isNaN(parsedJoinDate.getTime())) {
      throw new ValidationError("Invalid join date");
    }

    // Generate employee code
    const { employeeCode, serialNumber, joinYear } = await generateEmployeeCode(
      firstName,
      lastName,
      parsedJoinDate
    );

    // Generate temporary password
    const temporaryPassword = generatePassword(12);
    const hashedPassword = await bcrypt.hash(temporaryPassword, 10);

    // Create user and employee in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create user
      const user = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          role: role as UserRole,
          isVerified: true, // Auto-verified since created by admin
          mustChangePassword: true, // Must change password on first login
          createdBy: req.user!.id,
        },
      });

      // Create employee record
      const employee = await tx.employee.create({
        data: {
          employeeCode,
          userId: user.id,
          firstName,
          lastName,
          phone: phone || null,
          jobTitle,
          department,
          joinDate: parsedJoinDate,
          joinYear,
          serialNumber,
        },
      });

      return { user, employee };
    });

    // Send credentials email
    try {
      const fullName = `${result.employee.firstName} ${result.employee.lastName}`;
      await sendCredentialsEmail({
        email: result.user.email,
        name: fullName,
        employeeCode: result.employee.employeeCode,
        temporaryPassword,
      });
    } catch (emailError) {
      console.error("Failed to send credentials email:", emailError);
      // Continue even if email fails - admin can manually provide credentials
    }

    res.status(201);
    ok(res,
      {
        userId: result.user.id,
        email: result.user.email,
        role: result.user.role,
        employeeCode: result.employee.employeeCode,
        employeeId: result.employee.id,
        temporaryPassword, // Return password so admin can share it if email fails
      },
      "Employee created successfully. Login credentials have been sent to their email."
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

    ok(res,
      {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          employee: user.employee,
          mustChangePassword: user.mustChangePassword,
        },
        token,
      },
      "User successfully logged in"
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

    ok(res, null, "User successfully logged out");
  })
);

// Change password (for users to change their temporary password or update password)
router.post(
  "/auth/change-password",
  authenticate,
  catchAsync(async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    // Validate input
    if (!currentPassword || !newPassword) {
      throw new ValidationError("Current password and new password are required");
    }

    // Validate new password strength
    const validation = validatePasswordStrength(newPassword);
    if (!validation.isValid) {
      throw new ValidationError(validation.errors.join(", "));
    }

    // Get user
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    // Verify current password
    const isPassValid = await bcrypt.compare(currentPassword, user.password);
    if (!isPassValid) {
      throw new UnauthorizedError("Current password is incorrect");
    }

    // Check if new password is same as current
    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      throw new ValidationError("New password must be different from current password");
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password and reset mustChangePassword flag
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        mustChangePassword: false,
      },
    });

    ok(res, null, "Password changed successfully");
  })
);

router.post(
  "/auth/verify-otp",
  catchAsync(async (req, res) => {
    const { email, otp } = req.body;

    // Validate input
    if (!email || !otp) {
      throw new ValidationError("Email and OTP code are required");
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    // Verify OTP
    const isValid = await verifyOtp(user.id, otp);

    if (!isValid) {
      throw new ValidationError("Invalid or expired OTP code");
    }

    // Update user as verified
    await prisma.user.update({
      where: { id: user.id },
      data: { isVerified: true },
    });

    ok(res,
      {
        userId: user.id,
        email: user.email,
        verified: true,
      },
      "Email verified successfully. You can now sign in."
    );
  })
);

router.post(
  "/auth/resend-otp",
  catchAsync(async (req, res) => {
    const { email } = req.body;

    // Validate input
    if (!email) {
      throw new ValidationError("Email is required");
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        employee: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    // Check if already verified
    if (user.isVerified) {
      throw new ValidationError("Email is already verified");
    }

    // Generate new OTP
    const otpCode = await createOtp(user.id);
    const fullName = user.employee
      ? `${user.employee.firstName} ${user.employee.lastName}`
      : "there";

    // Send OTP email
    await sendOtpEmail({
      email: user.email,
      otp: otpCode,
      name: fullName,
    });

    ok(res,
      null,
      "Verification code has been sent to your email address."
    );
  })
);

export default router;
