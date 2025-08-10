export interface User {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  employeeId: string | null;
  role: 'admin' | 'employee';
  departmentId: string | null;
  designation: string | null;
  joiningDate: string | null;
  isActive: boolean | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface Department {
  id: string;
  name: string;
  description: string | null;
  createdAt: string | null;
}

export interface Attendance {
  id: string;
  userId: string;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  hoursWorked: string | null;
  status: 'present' | 'late' | 'half-day' | 'absent' | 'leave';
  notes: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface Leave {
  id: string;
  userId: string;
  type: 'casual' | 'sick' | 'paid' | 'unpaid';
  fromDate: string;
  toDate: string;
  days: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  adminComments: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface LeaveBalance {
  id: string;
  userId: string;
  year: number;
  casualLeave: number | null;
  sickLeave: number | null;
  paidLeave: number | null;
  casualUsed: number | null;
  sickUsed: number | null;
  paidUsed: number | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface DashboardStats {
  totalEmployees: number;
  presentToday: number;
  onLeave: number;
  lateArrivals: number;
}
