import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertUserSchema,
  insertAttendanceSchema,
  insertLeaveSchema,
  insertDepartmentSchema,
} from "@shared/schema";
import { z } from "zod";

// Custom authentication schemas
const loginSchema = z.object({
  loginId: z.string().min(1, "Login ID is required"),
  password: z.string().min(1, "Password is required"),
  role: z.enum(['admin', 'employee']),
});

const markAttendanceSchema = z.object({
  type: z.enum(['check-in', 'check-out']),
  timestamp: z.string().datetime(),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Custom login endpoint for HRMS
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { loginId, password, role } = loginSchema.parse(req.body);
      
      let user;
      if (loginId.includes('@')) {
        user = await storage.getUserByEmail(loginId);
      } else {
        user = await storage.getUserByEmployeeId(loginId);
      }

      if (!user || user.role !== role) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await storage.validatePassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // For demo purposes, we'll return user data directly
      // In production, you'd set up proper JWT tokens
      res.json({ user, token: 'demo-token' });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  // Employee management routes (Admin only)
  app.get('/api/employees', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const employees = await storage.getEmployees();
      res.json(employees);
    } catch (error) {
      console.error("Error fetching employees:", error);
      res.status(500).json({ message: "Failed to fetch employees" });
    }
  });

  app.post('/api/employees', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const userData = insertUserSchema.parse(req.body);
      const newEmployee = await storage.createUser(userData);
      res.json(newEmployee);
    } catch (error) {
      console.error("Error creating employee:", error);
      res.status(500).json({ message: "Failed to create employee" });
    }
  });

  app.put('/api/employees/:id', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const userData = insertUserSchema.partial().parse(req.body);
      const updatedEmployee = await storage.updateUser(req.params.id, userData);
      res.json(updatedEmployee);
    } catch (error) {
      console.error("Error updating employee:", error);
      res.status(500).json({ message: "Failed to update employee" });
    }
  });

  app.delete('/api/employees/:id', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      await storage.deleteUser(req.params.id);
      res.json({ message: "Employee deleted successfully" });
    } catch (error) {
      console.error("Error deleting employee:", error);
      res.status(500).json({ message: "Failed to delete employee" });
    }
  });

  // Department routes
  app.get('/api/departments', isAuthenticated, async (req, res) => {
    try {
      const departments = await storage.getDepartments();
      res.json(departments);
    } catch (error) {
      console.error("Error fetching departments:", error);
      res.status(500).json({ message: "Failed to fetch departments" });
    }
  });

  app.post('/api/departments', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const departmentData = insertDepartmentSchema.parse(req.body);
      const department = await storage.createDepartment(departmentData);
      res.json(department);
    } catch (error) {
      console.error("Error creating department:", error);
      res.status(500).json({ message: "Failed to create department" });
    }
  });

  // Attendance routes
  app.post('/api/attendance/mark', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { type, timestamp } = markAttendanceSchema.parse(req.body);
      const date = new Date(timestamp).toISOString().split('T')[0];
      
      // Check if attendance already exists for today
      const existingAttendance = await storage.getAttendanceByUser(userId, date);
      
      if (existingAttendance.length > 0) {
        // Update existing attendance
        const attendance = existingAttendance[0];
        const updateData: any = { updatedAt: new Date() };
        
        if (type === 'check-out') {
          updateData.checkOut = new Date(timestamp);
          if (attendance.checkIn) {
            const checkIn = new Date(attendance.checkIn);
            const checkOut = new Date(timestamp);
            const hoursWorked = (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60);
            updateData.hoursWorked = hoursWorked.toFixed(2);
          }
        }
        
        const updated = await storage.updateAttendance(attendance.id, updateData);
        res.json(updated);
      } else {
        // Create new attendance record
        const attendanceData = {
          userId,
          date,
          checkIn: type === 'check-in' ? new Date(timestamp) : undefined,
          checkOut: type === 'check-out' ? new Date(timestamp) : undefined,
          status: 'present' as const,
          hoursWorked: '0',
        };
        
        const attendance = await storage.markAttendance(attendanceData);
        res.json(attendance);
      }
    } catch (error) {
      console.error("Error marking attendance:", error);
      res.status(500).json({ message: "Failed to mark attendance" });
    }
  });

  app.get('/api/attendance/user/:userId?', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.params.userId || req.user.claims.sub;
      const date = req.query.date as string;
      
      const attendance = await storage.getAttendanceByUser(userId, date);
      res.json(attendance);
    } catch (error) {
      console.error("Error fetching attendance:", error);
      res.status(500).json({ message: "Failed to fetch attendance" });
    }
  });

  app.get('/api/attendance/date/:date', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const attendance = await storage.getAttendanceByDate(req.params.date);
      res.json(attendance);
    } catch (error) {
      console.error("Error fetching attendance:", error);
      res.status(500).json({ message: "Failed to fetch attendance" });
    }
  });

  // Leave management routes
  app.post('/api/leaves', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const leaveData = insertLeaveSchema.parse({ ...req.body, userId });
      
      const leave = await storage.createLeave(leaveData);
      res.json(leave);
    } catch (error) {
      console.error("Error creating leave:", error);
      res.status(500).json({ message: "Failed to create leave" });
    }
  });

  app.get('/api/leaves/user/:userId?', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.params.userId || req.user.claims.sub;
      const leaves = await storage.getLeavesByUser(userId);
      res.json(leaves);
    } catch (error) {
      console.error("Error fetching leaves:", error);
      res.status(500).json({ message: "Failed to fetch leaves" });
    }
  });

  app.get('/api/leaves/pending', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const pendingLeaves = await storage.getPendingLeaves();
      res.json(pendingLeaves);
    } catch (error) {
      console.error("Error fetching pending leaves:", error);
      res.status(500).json({ message: "Failed to fetch pending leaves" });
    }
  });

  app.put('/api/leaves/:id', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const updateData = {
        ...req.body,
        approvedBy: req.user.claims.sub,
        approvedAt: new Date(),
      };
      
      const updatedLeave = await storage.updateLeave(req.params.id, updateData);
      res.json(updatedLeave);
    } catch (error) {
      console.error("Error updating leave:", error);
      res.status(500).json({ message: "Failed to update leave" });
    }
  });

  // Dashboard stats
  app.get('/api/dashboard/stats', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Seed data endpoint (for initial setup)
  app.post('/api/seed', async (req, res) => {
    try {
      // Create departments
      const hrDept = await storage.createDepartment({
        name: "Human Resources",
        description: "HR and Administration",
      });

      const itDept = await storage.createDepartment({
        name: "Information Technology",
        description: "IT and Development",
      });

      // Create admin user
      await storage.createUser({
        email: "admin@inductip.com",
        firstName: "John",
        lastName: "Smith",
        employeeId: "ADM001",
        role: "admin",
        password: "admin123",
        departmentId: hrDept.id,
        designation: "HR Manager",
        joiningDate: "2020-01-15",
        isActive: true,
      });

      // Create sample employees
      await storage.createUser({
        email: "sarah.johnson@inductip.com",
        firstName: "Sarah",
        lastName: "Johnson",
        employeeId: "EMP001",
        role: "employee",
        password: "emp123",
        departmentId: itDept.id,
        designation: "Software Developer",
        joiningDate: "2022-03-01",
        isActive: true,
      });

      await storage.createUser({
        email: "michael.chen@inductip.com",
        firstName: "Michael",
        lastName: "Chen",
        employeeId: "EMP002",
        role: "employee",
        password: "emp123",
        departmentId: itDept.id,
        designation: "Senior Developer",
        joiningDate: "2021-08-15",
        isActive: true,
      });

      res.json({ message: "Seed data created successfully" });
    } catch (error) {
      console.error("Error seeding data:", error);
      res.status(500).json({ message: "Failed to seed data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
