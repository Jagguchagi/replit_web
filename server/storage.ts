import {
  users,
  departments,
  attendance,
  leaves,
  leaveBalances,
  type User,
  type UpsertUser,
  type InsertUser,
  type Department,
  type InsertDepartment,
  type Attendance,
  type InsertAttendance,
  type Leave,
  type InsertLeave,
  type LeaveBalance,
  type InsertLeaveBalance,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, count, sum, gte, lte, sql } from "drizzle-orm";
import bcrypt from "bcrypt";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Auth operations
  getUserByEmployeeId(employeeId: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(userData: InsertUser): Promise<User>;
  validatePassword(password: string, hashedPassword: string): Promise<boolean>;
  
  // Employee management
  getEmployees(): Promise<User[]>;
  updateUser(id: string, data: Partial<InsertUser>): Promise<User>;
  deleteUser(id: string): Promise<void>;
  
  // Department operations
  getDepartments(): Promise<Department[]>;
  createDepartment(data: InsertDepartment): Promise<Department>;
  
  // Attendance operations
  markAttendance(data: InsertAttendance): Promise<Attendance>;
  getAttendanceByUser(userId: string, date?: string): Promise<Attendance[]>;
  getAttendanceByDate(date: string): Promise<Attendance[]>;
  updateAttendance(id: string, data: Partial<InsertAttendance>): Promise<Attendance>;
  
  // Leave operations
  createLeave(data: InsertLeave): Promise<Leave>;
  getLeavesByUser(userId: string): Promise<Leave[]>;
  getPendingLeaves(): Promise<Leave[]>;
  updateLeave(id: string, data: Partial<InsertLeave>): Promise<Leave>;
  
  // Leave balance operations
  getLeaveBalance(userId: string, year: number): Promise<LeaveBalance | undefined>;
  updateLeaveBalance(userId: string, year: number, data: Partial<InsertLeaveBalance>): Promise<LeaveBalance>;
  
  // Dashboard statistics
  getDashboardStats(): Promise<{
    totalEmployees: number;
    presentToday: number;
    onLeave: number;
    lateArrivals: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Auth operations
  async getUserByEmployeeId(employeeId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.employeeId, employeeId));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        password: hashedPassword,
      })
      .returning();
    return user;
  }

  async validatePassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  // Employee management
  async getEmployees(): Promise<User[]> {
    return db.select().from(users).where(eq(users.role, 'employee')).orderBy(desc(users.createdAt));
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User> {
    const updateData: any = { ...data, updatedAt: new Date() };
    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, 10);
    }
    
    const [user] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  // Department operations
  async getDepartments(): Promise<Department[]> {
    return db.select().from(departments).orderBy(departments.name);
  }

  async createDepartment(data: InsertDepartment): Promise<Department> {
    const [department] = await db.insert(departments).values(data).returning();
    return department;
  }

  // Attendance operations
  async markAttendance(data: InsertAttendance): Promise<Attendance> {
    const [attendanceRecord] = await db.insert(attendance).values(data).returning();
    return attendanceRecord;
  }

  async getAttendanceByUser(userId: string, date?: string): Promise<Attendance[]> {
    const query = db.select().from(attendance).where(eq(attendance.userId, userId));
    
    if (date) {
      query.where(and(eq(attendance.userId, userId), eq(attendance.date, date)));
    }
    
    return query.orderBy(desc(attendance.date));
  }

  async getAttendanceByDate(date: string): Promise<Attendance[]> {
    return db.select().from(attendance).where(eq(attendance.date, date));
  }

  async updateAttendance(id: string, data: Partial<InsertAttendance>): Promise<Attendance> {
    const [updated] = await db
      .update(attendance)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(attendance.id, id))
      .returning();
    return updated;
  }

  // Leave operations
  async createLeave(data: InsertLeave): Promise<Leave> {
    const [leave] = await db.insert(leaves).values(data).returning();
    return leave;
  }

  async getLeavesByUser(userId: string): Promise<Leave[]> {
    return db.select().from(leaves).where(eq(leaves.userId, userId)).orderBy(desc(leaves.createdAt));
  }

  async getPendingLeaves(): Promise<Leave[]> {
    return db.select().from(leaves).where(eq(leaves.status, 'pending')).orderBy(desc(leaves.createdAt));
  }

  async updateLeave(id: string, data: Partial<InsertLeave>): Promise<Leave> {
    const [updated] = await db
      .update(leaves)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(leaves.id, id))
      .returning();
    return updated;
  }

  // Leave balance operations
  async getLeaveBalance(userId: string, year: number): Promise<LeaveBalance | undefined> {
    const [balance] = await db
      .select()
      .from(leaveBalances)
      .where(and(eq(leaveBalances.userId, userId), eq(leaveBalances.year, year)));
    return balance;
  }

  async updateLeaveBalance(userId: string, year: number, data: Partial<InsertLeaveBalance>): Promise<LeaveBalance> {
    const [updated] = await db
      .update(leaveBalances)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(leaveBalances.userId, userId), eq(leaveBalances.year, year)))
      .returning();
    return updated;
  }

  // Dashboard statistics
  async getDashboardStats(): Promise<{
    totalEmployees: number;
    presentToday: number;
    onLeave: number;
    lateArrivals: number;
  }> {
    const today = new Date().toISOString().split('T')[0];
    
    const [totalEmployees] = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.role, 'employee'));

    const [presentToday] = await db
      .select({ count: count() })
      .from(attendance)
      .where(and(eq(attendance.date, today), eq(attendance.status, 'present')));

    const [onLeave] = await db
      .select({ count: count() })
      .from(attendance)
      .where(and(eq(attendance.date, today), eq(attendance.status, 'leave')));

    const [lateArrivals] = await db
      .select({ count: count() })
      .from(attendance)
      .where(and(eq(attendance.date, today), eq(attendance.status, 'late')));

    return {
      totalEmployees: totalEmployees.count,
      presentToday: presentToday.count,
      onLeave: onLeave.count,
      lateArrivals: lateArrivals.count,
    };
  }
}

export const storage = new DatabaseStorage();
