import type { Express, Request, Response } from "express";
import { db } from "./db";
import {
  users, employees, departments, positions, leaves, attendance,
  perks, employeePerks, performanceReviews, hrScreenings,
  insertUserSchema, insertEmployeeSchema, insertDepartmentSchema,
  insertPositionSchema, insertLeaveSchema, insertAttendanceSchema,
  insertPerkSchema, insertEmployeePerkSchema, insertPerformanceReviewSchema,
  insertHrScreeningSchema
} from "@shared/schema";
import { eq, and, gte, lte, desc, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        username: string;
        email: string;
        role: 'admin' | 'employee' | 'hr';
      };
    }
  }
}

// Helper function to check if user is admin or HR
function isAuthorized(req: Request): boolean {
  return req.user !== undefined && (req.user.role === 'admin' || req.user.role === 'hr');
}

export function registerHRRoutes(app: Express) {

  // ============ AUTHENTICATION ============

  // Register new user
  app.post("/api/hr/register", async (req: Request, res: Response) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      const hashedPassword = await bcrypt.hash(validatedData.password, 10);

      const [user] = await db.insert(users).values({
        ...validatedData,
        password: hashedPassword,
      }).returning();

      res.json({ success: true, user: { id: user.id, username: user.username, email: user.email, role: user.role } });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Login
  app.post("/api/hr/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      const [user] = await db.select().from(users).where(eq(users.email, email));

      if (!user || !await bcrypt.compare(password, user.password)) {
        return res.status(401).json({ success: false, error: "Invalid credentials" });
      }

      // In production, you'd set up proper session management here
      res.json({
        success: true,
        user: { id: user.id, username: user.username, email: user.email, role: user.role }
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Get current user
  app.get("/api/hr/me", async (req: Request, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: "Not authenticated" });
    }
    res.json({ success: true, user: req.user });
  });

  // ============ EMPLOYEES ============

  // Get all employees
  app.get("/api/hr/employees", async (req: Request, res: Response) => {
    try {
      const allEmployees = await db.select({
        employee: employees,
        user: users,
        department: departments,
        position: positions,
      })
      .from(employees)
      .leftJoin(users, eq(employees.userId, users.id))
      .leftJoin(departments, eq(employees.departmentId, departments.id))
      .leftJoin(positions, eq(employees.positionId, positions.id))
      .orderBy(desc(employees.createdAt));

      res.json({ success: true, employees: allEmployees });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Get employee by ID
  app.get("/api/hr/employees/:id", async (req: Request, res: Response) => {
    try {
      const [employee] = await db.select({
        employee: employees,
        user: users,
        department: departments,
        position: positions,
      })
      .from(employees)
      .leftJoin(users, eq(employees.userId, users.id))
      .leftJoin(departments, eq(employees.departmentId, departments.id))
      .leftJoin(positions, eq(employees.positionId, positions.id))
      .where(eq(employees.id, parseInt(req.params.id)));

      if (!employee) {
        return res.status(404).json({ success: false, error: "Employee not found" });
      }

      res.json({ success: true, employee });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Create employee
  app.post("/api/hr/employees", async (req: Request, res: Response) => {
    try {
      const validatedData = insertEmployeeSchema.parse(req.body);

      const [employee] = await db.insert(employees).values(validatedData).returning();

      res.json({ success: true, employee });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Update employee
  app.put("/api/hr/employees/:id", async (req: Request, res: Response) => {
    try {
      const validatedData = insertEmployeeSchema.partial().parse(req.body);

      const [employee] = await db.update(employees)
        .set({ ...validatedData, updatedAt: new Date() })
        .where(eq(employees.id, parseInt(req.params.id)))
        .returning();

      if (!employee) {
        return res.status(404).json({ success: false, error: "Employee not found" });
      }

      res.json({ success: true, employee });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Delete employee
  app.delete("/api/hr/employees/:id", async (req: Request, res: Response) => {
    try {
      await db.delete(employees).where(eq(employees.id, parseInt(req.params.id)));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Get employees with upcoming birthdays
  app.get("/api/hr/employees/birthdays/upcoming", async (req: Request, res: Response) => {
    try {
      const allEmployees = await db.select().from(employees);

      const today = new Date();
      const nextMonth = new Date();
      nextMonth.setMonth(nextMonth.getMonth() + 1);

      const upcomingBirthdays = allEmployees.filter(emp => {
        if (!emp.dateOfBirth) return false;
        const bday = new Date(emp.dateOfBirth);
        const thisYearBday = new Date(today.getFullYear(), bday.getMonth(), bday.getDate());
        return thisYearBday >= today && thisYearBday <= nextMonth;
      }).sort((a, b) => {
        const aDate = new Date(a.dateOfBirth!);
        const bDate = new Date(b.dateOfBirth!);
        return aDate.getMonth() - bDate.getMonth() || aDate.getDate() - bDate.getDate();
      });

      res.json({ success: true, birthdays: upcomingBirthdays });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // ============ DEPARTMENTS ============

  app.get("/api/hr/departments", async (req: Request, res: Response) => {
    try {
      const allDepartments = await db.select().from(departments).orderBy(departments.name);
      res.json({ success: true, departments: allDepartments });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.post("/api/hr/departments", async (req: Request, res: Response) => {
    try {
      const validatedData = insertDepartmentSchema.parse(req.body);
      const [department] = await db.insert(departments).values(validatedData).returning();
      res.json({ success: true, department });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  app.put("/api/hr/departments/:id", async (req: Request, res: Response) => {
    try {
      const validatedData = insertDepartmentSchema.partial().parse(req.body);
      const [department] = await db.update(departments)
        .set(validatedData)
        .where(eq(departments.id, parseInt(req.params.id)))
        .returning();
      res.json({ success: true, department });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  app.delete("/api/hr/departments/:id", async (req: Request, res: Response) => {
    try {
      await db.delete(departments).where(eq(departments.id, parseInt(req.params.id)));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // ============ POSITIONS ============

  app.get("/api/hr/positions", async (req: Request, res: Response) => {
    try {
      const allPositions = await db.select({
        position: positions,
        department: departments,
      })
      .from(positions)
      .leftJoin(departments, eq(positions.departmentId, departments.id))
      .orderBy(positions.title);

      res.json({ success: true, positions: allPositions });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.post("/api/hr/positions", async (req: Request, res: Response) => {
    try {
      const validatedData = insertPositionSchema.parse(req.body);
      const [position] = await db.insert(positions).values(validatedData).returning();
      res.json({ success: true, position });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  app.put("/api/hr/positions/:id", async (req: Request, res: Response) => {
    try {
      const validatedData = insertPositionSchema.partial().parse(req.body);
      const [position] = await db.update(positions)
        .set(validatedData)
        .where(eq(positions.id, parseInt(req.params.id)))
        .returning();
      res.json({ success: true, position });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  app.delete("/api/hr/positions/:id", async (req: Request, res: Response) => {
    try {
      await db.delete(positions).where(eq(positions.id, parseInt(req.params.id)));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // ============ LEAVES ============

  // Get all leaves
  app.get("/api/hr/leaves", async (req: Request, res: Response) => {
    try {
      const allLeaves = await db.select({
        leave: leaves,
        employee: employees,
      })
      .from(leaves)
      .leftJoin(employees, eq(leaves.employeeId, employees.id))
      .orderBy(desc(leaves.createdAt));

      res.json({ success: true, leaves: allLeaves });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Get leaves for specific employee
  app.get("/api/hr/leaves/employee/:employeeId", async (req: Request, res: Response) => {
    try {
      const employeeLeaves = await db.select()
        .from(leaves)
        .where(eq(leaves.employeeId, parseInt(req.params.employeeId)))
        .orderBy(desc(leaves.createdAt));

      res.json({ success: true, leaves: employeeLeaves });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Create leave request
  app.post("/api/hr/leaves", async (req: Request, res: Response) => {
    try {
      const validatedData = insertLeaveSchema.parse(req.body);
      const [leave] = await db.insert(leaves).values(validatedData).returning();
      res.json({ success: true, leave });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Approve/Reject leave
  app.put("/api/hr/leaves/:id/status", async (req: Request, res: Response) => {
    try {
      const { status, rejectionReason, approvedBy } = req.body;

      const updateData: any = {
        status,
        updatedAt: new Date()
      };

      if (status === 'approved') {
        updateData.approvedBy = approvedBy;
        updateData.approvedAt = new Date();
      } else if (status === 'rejected' && rejectionReason) {
        updateData.rejectionReason = rejectionReason;
      }

      const [leave] = await db.update(leaves)
        .set(updateData)
        .where(eq(leaves.id, parseInt(req.params.id)))
        .returning();

      res.json({ success: true, leave });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Delete leave
  app.delete("/api/hr/leaves/:id", async (req: Request, res: Response) => {
    try {
      await db.delete(leaves).where(eq(leaves.id, parseInt(req.params.id)));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // ============ ATTENDANCE ============

  // Get attendance records
  app.get("/api/hr/attendance", async (req: Request, res: Response) => {
    try {
      const { employeeId, startDate, endDate } = req.query;

      let query = db.select({
        attendance: attendance,
        employee: employees,
      })
      .from(attendance)
      .leftJoin(employees, eq(attendance.employeeId, employees.id));

      const attendanceRecords = await query.orderBy(desc(attendance.date));

      res.json({ success: true, attendance: attendanceRecords });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Check in
  app.post("/api/hr/attendance/check-in", async (req: Request, res: Response) => {
    try {
      const { employeeId } = req.body;
      const now = new Date();
      const today = now.toISOString().split('T')[0];

      // Check if already checked in today
      const [existing] = await db.select()
        .from(attendance)
        .where(and(
          eq(attendance.employeeId, employeeId),
          eq(attendance.date, today)
        ));

      if (existing) {
        return res.status(400).json({ success: false, error: "Already checked in today" });
      }

      // Check if late (assuming 9 AM is standard time)
      const checkInTime = now.getHours() * 60 + now.getMinutes();
      const standardTime = 9 * 60; // 9 AM in minutes
      const isLate = checkInTime > standardTime;
      const lateMinutes = isLate ? checkInTime - standardTime : 0;

      const [record] = await db.insert(attendance).values({
        employeeId,
        date: today,
        checkIn: now.toISOString(),
        status: isLate ? 'late' : 'present',
        isLate,
        lateMinutes,
      } as any).returning();

      res.json({ success: true, attendance: record });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Check out
  app.post("/api/hr/attendance/check-out", async (req: Request, res: Response) => {
    try {
      const { employeeId } = req.body;
      const today = new Date().toISOString().split('T')[0];

      const [record] = await db.update(attendance)
        .set({ checkOut: new Date() })
        .where(and(
          eq(attendance.employeeId, employeeId),
          eq(attendance.date, today)
        ))
        .returning();

      if (!record) {
        return res.status(404).json({ success: false, error: "No check-in record found for today" });
      }

      res.json({ success: true, attendance: record });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Manual attendance entry (for admins)
  app.post("/api/hr/attendance", async (req: Request, res: Response) => {
    try {
      const validatedData = insertAttendanceSchema.parse(req.body);
      const [record] = await db.insert(attendance).values(validatedData as any).returning();
      res.json({ success: true, attendance: record });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Update attendance
  app.put("/api/hr/attendance/:id", async (req: Request, res: Response) => {
    try {
      const validatedData = insertAttendanceSchema.partial().parse(req.body);
      const [record] = await db.update(attendance)
        .set(validatedData as any)
        .where(eq(attendance.id, parseInt(req.params.id)))
        .returning();
      res.json({ success: true, attendance: record });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Get late employees
  app.get("/api/hr/attendance/late", async (req: Request, res: Response) => {
    try {
      const lateRecords = await db.select({
        attendance: attendance,
        employee: employees,
      })
      .from(attendance)
      .leftJoin(employees, eq(attendance.employeeId, employees.id))
      .where(eq(attendance.isLate, true))
      .orderBy(desc(attendance.date));

      res.json({ success: true, lateRecords });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // ============ PERKS ============

  // Get all perks
  app.get("/api/hr/perks", async (req: Request, res: Response) => {
    try {
      const allPerks = await db.select().from(perks).orderBy(perks.name);
      res.json({ success: true, perks: allPerks });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Create perk
  app.post("/api/hr/perks", async (req: Request, res: Response) => {
    try {
      const validatedData = insertPerkSchema.parse(req.body);
      const [perk] = await db.insert(perks).values(validatedData).returning();
      res.json({ success: true, perk });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Update perk
  app.put("/api/hr/perks/:id", async (req: Request, res: Response) => {
    try {
      const validatedData = insertPerkSchema.partial().parse(req.body);
      const [perk] = await db.update(perks)
        .set(validatedData)
        .where(eq(perks.id, parseInt(req.params.id)))
        .returning();
      res.json({ success: true, perk });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Delete perk
  app.delete("/api/hr/perks/:id", async (req: Request, res: Response) => {
    try {
      await db.delete(perks).where(eq(perks.id, parseInt(req.params.id)));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Assign perk to employee
  app.post("/api/hr/employee-perks", async (req: Request, res: Response) => {
    try {
      const validatedData = insertEmployeePerkSchema.parse(req.body);
      const [employeePerk] = await db.insert(employeePerks).values(validatedData).returning();
      res.json({ success: true, employeePerk });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Get employee perks
  app.get("/api/hr/employee-perks/:employeeId", async (req: Request, res: Response) => {
    try {
      const empPerks = await db.select({
        employeePerk: employeePerks,
        perk: perks,
      })
      .from(employeePerks)
      .leftJoin(perks, eq(employeePerks.perkId, perks.id))
      .where(eq(employeePerks.employeeId, parseInt(req.params.employeeId)));

      res.json({ success: true, perks: empPerks });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Remove perk from employee
  app.delete("/api/hr/employee-perks/:id", async (req: Request, res: Response) => {
    try {
      await db.delete(employeePerks).where(eq(employeePerks.id, parseInt(req.params.id)));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // ============ PERFORMANCE REVIEWS ============

  // Get all performance reviews
  app.get("/api/hr/performance-reviews", async (req: Request, res: Response) => {
    try {
      const reviews = await db.select({
        review: performanceReviews,
        employee: employees,
      })
      .from(performanceReviews)
      .leftJoin(employees, eq(performanceReviews.employeeId, employees.id))
      .orderBy(desc(performanceReviews.reviewDate));

      res.json({ success: true, reviews });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Get reviews for specific employee
  app.get("/api/hr/performance-reviews/employee/:employeeId", async (req: Request, res: Response) => {
    try {
      const reviews = await db.select()
        .from(performanceReviews)
        .where(eq(performanceReviews.employeeId, parseInt(req.params.employeeId)))
        .orderBy(desc(performanceReviews.reviewDate));

      res.json({ success: true, reviews });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Create performance review
  app.post("/api/hr/performance-reviews", async (req: Request, res: Response) => {
    try {
      const validatedData = insertPerformanceReviewSchema.parse(req.body);
      const [review] = await db.insert(performanceReviews).values(validatedData).returning();
      res.json({ success: true, review });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Update performance review
  app.put("/api/hr/performance-reviews/:id", async (req: Request, res: Response) => {
    try {
      const validatedData = insertPerformanceReviewSchema.partial().parse(req.body);
      const [review] = await db.update(performanceReviews)
        .set({ ...validatedData, updatedAt: new Date() })
        .where(eq(performanceReviews.id, parseInt(req.params.id)))
        .returning();
      res.json({ success: true, review });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Delete performance review
  app.delete("/api/hr/performance-reviews/:id", async (req: Request, res: Response) => {
    try {
      await db.delete(performanceReviews).where(eq(performanceReviews.id, parseInt(req.params.id)));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // ============ HR SCREENINGS ============

  // Get all screenings
  app.get("/api/hr/screenings", async (req: Request, res: Response) => {
    try {
      const screenings = await db.select().from(hrScreenings).orderBy(desc(hrScreenings.createdAt));
      res.json({ success: true, screenings });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Get screening by ID
  app.get("/api/hr/screenings/:id", async (req: Request, res: Response) => {
    try {
      const [screening] = await db.select()
        .from(hrScreenings)
        .where(eq(hrScreenings.id, parseInt(req.params.id)));

      if (!screening) {
        return res.status(404).json({ success: false, error: "Screening not found" });
      }

      res.json({ success: true, screening });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Create screening
  app.post("/api/hr/screenings", async (req: Request, res: Response) => {
    try {
      const validatedData = insertHrScreeningSchema.parse(req.body);
      const [screening] = await db.insert(hrScreenings).values(validatedData as any).returning();
      res.json({ success: true, screening });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Update screening
  app.put("/api/hr/screenings/:id", async (req: Request, res: Response) => {
    try {
      const validatedData = insertHrScreeningSchema.partial().parse(req.body);
      const [screening] = await db.update(hrScreenings)
        .set({ ...validatedData, updatedAt: new Date() } as any)
        .where(eq(hrScreenings.id, parseInt(req.params.id)))
        .returning();
      res.json({ success: true, screening });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Delete screening
  app.delete("/api/hr/screenings/:id", async (req: Request, res: Response) => {
    try {
      await db.delete(hrScreenings).where(eq(hrScreenings.id, parseInt(req.params.id)));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // ============ DASHBOARD STATS ============

  // Get dashboard statistics
  app.get("/api/hr/dashboard/stats", async (req: Request, res: Response) => {
    try {
      const [totalEmployees] = await db.select({ count: sql<number>`count(*)` }).from(employees);
      const [activeEmployees] = await db.select({ count: sql<number>`count(*)` }).from(employees).where(eq(employees.status, 'active'));
      const [pendingLeaves] = await db.select({ count: sql<number>`count(*)` }).from(leaves).where(eq(leaves.status, 'pending'));
      const [todayAttendance] = await db.select({ count: sql<number>`count(*)` }).from(attendance).where(eq(attendance.date, new Date().toISOString().split('T')[0]));
      const [lateToday] = await db.select({ count: sql<number>`count(*)` }).from(attendance).where(and(
        eq(attendance.date, new Date().toISOString().split('T')[0]),
        eq(attendance.isLate, true)
      ));

      res.json({
        success: true,
        stats: {
          totalEmployees: totalEmployees.count,
          activeEmployees: activeEmployees.count,
          pendingLeaves: pendingLeaves.count,
          todayAttendance: todayAttendance.count,
          lateToday: lateToday.count,
        }
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });
}
