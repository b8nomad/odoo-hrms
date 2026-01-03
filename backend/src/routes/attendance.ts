import { Router } from "express";
import { catchAsync } from "@src/lib/catchAsync";
import { ok } from "@src/lib/response";
import { authenticate } from "@src/middleware/auth";
import prisma from "@src/lib/db";
import { NotFoundError, ForbiddenError, UnauthorizedError } from "@src/lib/error";

const router = Router();

// GET /api/attendance/my-attendance - Get logged-in employee's attendance
router.get(
  "/attendance/my-attendance",
  authenticate,
  catchAsync(async (req, res) => {
    const user = req.user;

    if (!user) {
      throw new UnauthorizedError("Authentication required");
    }

    const { month, year } = req.query;
    const currentDate = new Date();
    const targetMonth = month ? parseInt(month as string) - 1 : currentDate.getMonth();
    const targetYear = year ? parseInt(year as string) : currentDate.getFullYear();

    // Get employee
    const employee = await prisma.employee.findUnique({
      where: { userId: user.id },
    });

    if (!employee) {
      throw new NotFoundError("Employee record not found");
    }

    // Get attendance for the month
    const startDate = new Date(targetYear, targetMonth, 1);
    const endDate = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59);

    const attendanceRecords = await prisma.attendance.findMany({
      where: {
        employeeId: employee.id,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: {
        date: "asc",
      },
    });

    // Calculate statistics
    const presentDays = attendanceRecords.filter((a) => a.status === "PRESENT").length;
    const leaveDays = attendanceRecords.filter((a) => a.status === "LEAVE").length;
    const workingDaysPerWeek = employee.workingDaysPerWeek || 5;
    
    // Calculate total working days in month (excluding weekends)
    let totalWorkingDays = 0;
    const tempDate = new Date(startDate);
    while (tempDate <= endDate) {
      const dayOfWeek = tempDate.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Exclude Sunday (0) and Saturday (6)
        totalWorkingDays++;
      }
      tempDate.setDate(tempDate.getDate() + 1);
    }

    // Format attendance with calculated hours
    const formattedAttendance = attendanceRecords.map((record) => {
      let workHours = 0;
      let extraHours = 0;

      if (record.checkIn && record.checkOut) {
        const checkInTime = new Date(record.checkIn);
        const checkOutTime = new Date(record.checkOut);
        const totalMinutes = (checkOutTime.getTime() - checkInTime.getTime()) / (1000 * 60);
        const totalHours = totalMinutes / 60;
        
        const breakHours = employee.breakTimeHours || 1;
        workHours = totalHours - breakHours;
        
        const standardHours = 9; // Standard work day
        if (workHours > standardHours) {
          extraHours = workHours - standardHours;
          workHours = standardHours;
        }
      }

      return {
        date: record.date,
        checkIn: record.checkIn,
        checkOut: record.checkOut,
        status: record.status,
        workHours: workHours.toFixed(2),
        extraHours: extraHours.toFixed(2),
      };
    });

    ok(res, {
      attendance: formattedAttendance,
      statistics: {
        presentDays,
        leaveDays,
        totalWorkingDays,
        month: targetMonth + 1,
        year: targetYear,
      },
    });
  })
);

// POST /api/attendance/check-in - Check in for the day
router.post(
  "/attendance/check-in",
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

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if already checked in today
    const existingAttendance = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId: employee.id,
          date: today,
        },
      },
    });

    if (existingAttendance && existingAttendance.checkIn) {
      throw new ForbiddenError("Already checked in for today");
    }

    const attendance = await prisma.attendance.upsert({
      where: {
        employeeId_date: {
          employeeId: employee.id,
          date: today,
        },
      },
      create: {
        employeeId: employee.id,
        date: today,
        checkIn: new Date(),
        status: "PRESENT",
      },
      update: {
        checkIn: new Date(),
        status: "PRESENT",
      },
    });

    ok(res, attendance, "Checked in successfully");
  })
);

// POST /api/attendance/check-out - Check out for the day
router.post(
  "/attendance/check-out",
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

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existingAttendance = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId: employee.id,
          date: today,
        },
      },
    });

    if (!existingAttendance || !existingAttendance.checkIn) {
      throw new ForbiddenError("Must check in before checking out");
    }

    if (existingAttendance.checkOut) {
      throw new ForbiddenError("Already checked out for today");
    }

    const attendance = await prisma.attendance.update({
      where: {
        employeeId_date: {
          employeeId: employee.id,
          date: today,
        },
      },
      data: {
        checkOut: new Date(),
      },
    });

    ok(res, attendance, "Checked out successfully");
  })
);

// GET /api/attendance/all - Get all employees attendance (Admin only)
router.get(
  "/attendance/all",
  authenticate,
  catchAsync(async (req, res) => {
    const user = req.user;

    if (!user || user.role !== "ADMIN") {
      throw new ForbiddenError("Only admins can view all attendance");
    }

    const { date } = req.query;
    const targetDate = date ? new Date(date as string) : new Date();
    targetDate.setHours(0, 0, 0, 0);

    const attendanceRecords = await prisma.attendance.findMany({
      where: {
        date: targetDate,
      },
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
    });

    ok(res, attendanceRecords);
  })
);

export default router;
