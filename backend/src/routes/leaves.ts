import { Router } from "express";
import { catchAsync } from "@src/lib/catchAsync";
import { ok } from "@src/lib/response";
import { authenticate } from "@src/middleware/auth";
import prisma from "@src/lib/db";
import { NotFoundError, ForbiddenError, UnauthorizedError, ValidationError } from "@src/lib/error";

const router = Router();

// GET /api/leaves/my-leaves - Get logged-in employee's leave requests
router.get(
  "/leaves/my-leaves",
  authenticate,
  catchAsync(async (req, res) => {
    const user = req.user;

    if (!user) {
      throw new UnauthorizedError("Authentication required");
    }

    const employee = await prisma.employee.findUnique({
      where: { userId: user.id },
    });

    if (!employee) {
      throw new NotFoundError("Employee record not found");
    }

    const leaves = await prisma.leaveRequest.findMany({
      where: {
        employeeId: employee.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    ok(res, leaves);
  })
);

// GET /api/leaves/balance - Get leave balance for employee
router.get(
  "/leaves/balance",
  authenticate,
  catchAsync(async (req, res) => {
    const user = req.user;

    if (!user) {
      throw new UnauthorizedError("Authentication required");
    }

    const employee = await prisma.employee.findUnique({
      where: { userId: user.id },
    });

    if (!employee) {
      throw new NotFoundError("Employee record not found");
    }

    // Calculate leave balances
    const currentYear = new Date().getFullYear();
    const yearStart = new Date(currentYear, 0, 1);
    const yearEnd = new Date(currentYear, 11, 31, 23, 59, 59);

    const approvedLeaves = await prisma.leaveRequest.findMany({
      where: {
        employeeId: employee.id,
        status: "APPROVED",
        startDate: {
          gte: yearStart,
          lte: yearEnd,
        },
      },
    });

    // Calculate days used for each type
    const paidUsed = approvedLeaves
      .filter((l) => l.type === "PAID")
      .reduce((sum, l) => {
        const days = Math.ceil(
          (new Date(l.endDate).getTime() - new Date(l.startDate).getTime()) /
            (1000 * 60 * 60 * 24)
        ) + 1;
        return sum + days;
      }, 0);

    const sickUsed = approvedLeaves
      .filter((l) => l.type === "SICK")
      .reduce((sum, l) => {
        const days = Math.ceil(
          (new Date(l.endDate).getTime() - new Date(l.startDate).getTime()) /
            (1000 * 60 * 60 * 24)
        ) + 1;
        return sum + days;
      }, 0);

    // Standard allocations (can be customized per employee)
    const paidAllocation = 24;
    const sickAllocation = 7;

    ok(res, {
      paid: {
        total: paidAllocation,
        used: paidUsed,
        available: paidAllocation - paidUsed,
      },
      sick: {
        total: sickAllocation,
        used: sickUsed,
        available: sickAllocation - sickUsed,
      },
    });
  })
);

// POST /api/leaves/request - Create leave request
router.post(
  "/leaves/request",
  authenticate,
  catchAsync(async (req, res) => {
    const user = req.user;

    if (!user) {
      throw new UnauthorizedError("Authentication required");
    }

    const { type, startDate, endDate, reason } = req.body;

    if (!type || !startDate || !endDate) {
      throw new ValidationError("Type, start date, and end date are required");
    }

    const employee = await prisma.employee.findUnique({
      where: { userId: user.id },
    });

    if (!employee) {
      throw new NotFoundError("Employee record not found");
    }

    // Validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start > end) {
      throw new ValidationError("Start date must be before end date");
    }

    // Create leave request
    const leaveRequest = await prisma.leaveRequest.create({
      data: {
        employeeId: employee.id,
        type,
        startDate: start,
        endDate: end,
        reason,
        status: "PENDING",
      },
    });

    ok(res, leaveRequest, "Leave request submitted successfully");
  })
);

// GET /api/leaves/all - Get all leave requests (Admin only)
router.get(
  "/leaves/all",
  authenticate,
  catchAsync(async (req, res) => {
    const user = req.user;

    if (!user || user.role !== "ADMIN") {
      throw new ForbiddenError("Only admins can view all leave requests");
    }

    const leaves = await prisma.leaveRequest.findMany({
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
            department: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    ok(res, leaves);
  })
);

// PUT /api/leaves/:id/approve - Approve/reject leave request (Admin only)
router.put(
  "/leaves/:id/:action",
  authenticate,
  catchAsync(async (req, res) => {
    const user = req.user;
    const { id, action } = req.params;
    const { comment } = req.body;

    if (!user || user.role !== "ADMIN") {
      throw new ForbiddenError("Only admins can approve/reject leave requests");
    }

    if (action !== "approve" && action !== "reject") {
      throw new ValidationError("Action must be 'approve' or 'reject'");
    }

    const leaveRequest = await prisma.leaveRequest.findUnique({
      where: { id },
    });

    if (!leaveRequest) {
      throw new NotFoundError("Leave request not found");
    }

    const updatedLeave = await prisma.leaveRequest.update({
      where: { id },
      data: {
        status: action === "approve" ? "APPROVED" : "REJECTED",
        reviewedBy: user.id,
        reviewedAt: new Date(),
        comment,
      },
    });

    ok(res, updatedLeave, `Leave request ${action}d successfully`);
  })
);

export default router;
