import { Router } from "express";
import { catchAsync } from "@src/lib/catchAsync";
import { ok } from "@src/lib/response";
import { authenticate } from "@src/middleware/auth";
import prisma from "@src/lib/db";
import { NotFoundError, ForbiddenError, UnauthorizedError } from "@src/lib/error";

const router = Router();

// GET /api/employees - Get all employees (Admin only)
router.get(
  "/employees",
  authenticate,
  catchAsync(async (req, res) => {
    const user = req.user;

    if (!user || user.role !== "ADMIN") {
      throw new ForbiddenError("Only admins can view all employees");
    }

    const employees = await prisma.employee.findMany({
      include: {
        user: {
          select: {
            email: true,
            role: true,
          },
        },
        attendance: {
          where: {
            date: {
              gte: new Date(new Date().setHours(0, 0, 0, 0)),
              lt: new Date(new Date().setHours(23, 59, 59, 999)),
            },
          },
          orderBy: {
            date: "desc",
          },
          take: 1,
        },
        leaves: {
          where: {
            status: "APPROVED",
            startDate: {
              lte: new Date(),
            },
            endDate: {
              gte: new Date(),
            },
          },
          take: 1,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Format the response
    const formattedEmployees = employees.map((emp) => {
      let status = "absent";

      if (emp.leaves.length > 0) {
        status = "leave";
      } else if (emp.attendance.length > 0) {
        status = "present";
      }

      return {
        id: emp.id,
        employeeCode: emp.employeeCode,
        name: `${emp.firstName} ${emp.lastName}`,
        firstName: emp.firstName,
        lastName: emp.lastName,
        email: emp.user.email,
        jobTitle: emp.jobTitle,
        department: emp.department,
        profileImage: emp.profileImage,
        status,
        phone: emp.phone,
      };
    });

    ok(res, formattedEmployees);
  })
);

// GET /api/employees/:id - Get employee by ID
router.get(
  "/employees/:id",
  authenticate,
  catchAsync(async (req, res) => {
    const user = req.user;
    const { id } = req.params;

    if (!user) {
      throw new UnauthorizedError("Authentication required");
    }

    const employee = await prisma.employee.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            email: true,
            role: true,
          },
        },
        payroll: true,
      },
    });

    if (!employee) {
      throw new NotFoundError("Employee not found");
    }

    // Check permissions: Admin can view all, employees can only view their own
    if (user.role !== "ADMIN") {
      const currentEmployee = await prisma.employee.findUnique({
        where: { userId: user.id },
      });

      if (!currentEmployee || currentEmployee.id !== employee.id) {
        throw new ForbiddenError("You can only view your own profile");
      }
    }

    // Format the response
    const formattedEmployee = {
      id: employee.id,
      employeeCode: employee.employeeCode,
      email: employee.user.email,
      role: employee.user.role,

      // Basic Info
      name: `${employee.firstName} ${employee.lastName}`,
      firstName: employee.firstName,
      lastName: employee.lastName,
      jobTitle: employee.jobTitle,
      phone: employee.phone,
      profileImage: employee.profileImage,

      // Company Info
      company: employee.company,
      department: employee.department,
      manager: employee.manager,
      location: employee.location,

      // Private Info
      dateOfBirth: employee.dateOfBirth,
      residingAddress: employee.residingAddress,
      nationality: employee.nationality,
      personalEmail: employee.personalEmail,
      gender: employee.gender,
      maritalStatus: employee.maritalStatus,
      joinDate: employee.joinDate,

      // Security Info
      accountNumber: employee.accountNumber,
      bankName: employee.bankName,
      ifscCode: employee.ifscCode,
      panNo: employee.panNo,
      uanNo: employee.uanNo,
      empCode: employee.employeeCode,

      // Resume Info
      about: employee.about,
      skills: employee.skills,
      jobLove: employee.jobLove,
      interests: employee.interests,

      // Salary Info
      monthlyWage: employee.monthlyWage,
      yearlyWage: employee.yearlyWage,
      workingDaysPerWeek: employee.workingDaysPerWeek,
      breakTimeHours: employee.breakTimeHours,

      // Payroll Info (only for admin or own profile)
      payroll: employee.payroll
        ? {
            baseSalary: employee.payroll.baseSalary,
            basicSalary: employee.payroll.basicSalary,
            houseRentAllowance: employee.payroll.houseRentAllowance,
            standardAllowance: employee.payroll.standardAllowance,
            performanceBonus: employee.payroll.performanceBonus,
            leaveTravelAllowance: employee.payroll.leaveTravelAllowance,
            fixedAllowance: employee.payroll.fixedAllowance,
            pfEmployee: employee.payroll.pfEmployee,
            pfEmployer: employee.payroll.pfEmployer,
            pfEmployeeAmount: employee.payroll.pfEmployeeAmount,
            pfEmployerAmount: employee.payroll.pfEmployerAmount,
            professionalTax: employee.payroll.professionalTax,
            netSalary: employee.payroll.netSalary,
          }
        : null,
    };

    ok(res, formattedEmployee);
  })
);

// PUT /api/employees/:id - Update employee (Admin only for now)
router.put(
  "/employees/:id",
  authenticate,
  catchAsync(async (req, res) => {
    const user = req.user;
    const { id } = req.params;
    const data = req.body;

    if (!user || user.role !== "ADMIN") {
      throw new ForbiddenError("Only admins can update employee details");
    }

    // Check if employee exists
    const employee = await prisma.employee.findUnique({
      where: { id },
    });

    if (!employee) {
      throw new NotFoundError("Employee not found");
    }

    // Update employee
    const updatedEmployee = await prisma.employee.update({
      where: { id },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        jobTitle: data.jobTitle,
        department: data.department,
        company: data.company,
        manager: data.manager,
        location: data.location,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
        residingAddress: data.residingAddress,
        nationality: data.nationality,
        personalEmail: data.personalEmail,
        gender: data.gender,
        maritalStatus: data.maritalStatus,
        accountNumber: data.accountNumber,
        bankName: data.bankName,
        ifscCode: data.ifscCode,
        panNo: data.panNo,
        uanNo: data.uanNo,
        about: data.about,
        skills: data.skills,
        jobLove: data.jobLove,
        interests: data.interests,
        monthlyWage: data.monthlyWage,
        yearlyWage: data.yearlyWage,
        workingDaysPerWeek: data.workingDaysPerWeek,
        breakTimeHours: data.breakTimeHours,
      },
      include: {
        user: {
          select: {
            email: true,
            role: true,
          },
        },
      },
    });

    ok(res, updatedEmployee, "Employee updated successfully");
  })
);

// PUT /api/employees/:id/payroll - Update employee payroll (Admin only)
router.put(
  "/employees/:id/payroll",
  authenticate,
  catchAsync(async (req, res) => {
    const user = req.user;
    const { id } = req.params;
    const data = req.body;

    if (!user || user.role !== "ADMIN") {
      throw new ForbiddenError("Only admins can update payroll information");
    }

    // Check if employee exists
    const employee = await prisma.employee.findUnique({
      where: { id },
    });

    if (!employee) {
      throw new NotFoundError("Employee not found");
    }

    // Upsert payroll
    const payroll = await prisma.payroll.upsert({
      where: { employeeId: id },
      create: {
        employee: {
          connect: { id }
        },
        baseSalary: data.baseSalary || 0,
        netSalary: data.netSalary || 0,
        basicSalary: data.basicSalary,
        houseRentAllowance: data.houseRentAllowance,
        standardAllowance: data.standardAllowance,
        performanceBonus: data.performanceBonus,
        leaveTravelAllowance: data.leaveTravelAllowance,
        fixedAllowance: data.fixedAllowance,
        pfEmployee: data.pfEmployee,
        pfEmployer: data.pfEmployer,
        pfEmployeeAmount: data.pfEmployeeAmount,
        pfEmployerAmount: data.pfEmployerAmount,
        professionalTax: data.professionalTax,
      },
      update: {
        baseSalary: data.baseSalary,
        netSalary: data.netSalary,
        basicSalary: data.basicSalary,
        houseRentAllowance: data.houseRentAllowance,
        standardAllowance: data.standardAllowance,
        performanceBonus: data.performanceBonus,
        leaveTravelAllowance: data.leaveTravelAllowance,
        fixedAllowance: data.fixedAllowance,
        pfEmployee: data.pfEmployee,
        pfEmployer: data.pfEmployer,
        pfEmployeeAmount: data.pfEmployeeAmount,
        pfEmployerAmount: data.pfEmployerAmount,
        professionalTax: data.professionalTax,
      },
    });

    ok(res, {
      message: "Payroll updated successfully",
      payroll,
    });
  })
);

export default router;
