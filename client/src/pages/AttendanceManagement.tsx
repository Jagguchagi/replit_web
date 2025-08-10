import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import MainLayout from "@/components/Layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import AttendanceForm from "@/components/Attendance/AttendanceForm";
import { Attendance, User } from "@/lib/types";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

export default function AttendanceManagement() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedEmployee, setSelectedEmployee] = useState<string>("all");
  const [isMarkAttendanceOpen, setIsMarkAttendanceOpen] = useState(false);
  const { user } = useAuth();

  const dateString = selectedDate.toISOString().split('T')[0];

  // Get attendance data
  const { data: attendanceData = [], isLoading: attendanceLoading } = useQuery<Attendance[]>({
    queryKey: ["/api/attendance/date", dateString],
    enabled: user?.role === 'admin',
  });

  // Get user's own attendance if employee
  const { data: userAttendance = [], isLoading: userAttendanceLoading } = useQuery<Attendance[]>({
    queryKey: ["/api/attendance/user", user?.id],
    enabled: user?.role === 'employee',
  });

  // Get employees list for admin
  const { data: employees = [] } = useQuery<User[]>({
    queryKey: ["/api/employees"],
    enabled: user?.role === 'admin',
  });

  const isAdmin = user?.role === 'admin';
  const displayData = isAdmin ? attendanceData : userAttendance;
  const isLoading = isAdmin ? attendanceLoading : userAttendanceLoading;

  const filteredAttendance = displayData.filter(record => {
    if (!isAdmin) return true;
    if (selectedEmployee === "all") return true;
    return record.userId === selectedEmployee;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'late':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'half-day':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'leave':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'absent':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const formatTime = (timeString: string | null) => {
    if (!timeString) return '--:--';
    return new Date(timeString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getEmployeeName = (userId: string) => {
    const employee = employees.find(emp => emp.id === userId);
    return employee ? `${employee.firstName} ${employee.lastName}` : `Employee #${userId.slice(-6)}`;
  };

  const getEmployeeId = (userId: string) => {
    const employee = employees.find(emp => emp.id === userId);
    return employee?.employeeId || 'N/A';
  };

  return (
    <MainLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Attendance Management</h1>
          <p className="text-gray-600 dark:text-gray-400">
            {isAdmin ? "Track and manage employee attendance" : "View your attendance records"}
          </p>
        </div>
        
        {isAdmin && (
          <Dialog open={isMarkAttendanceOpen} onOpenChange={setIsMarkAttendanceOpen}>
            <DialogTrigger asChild>
              <Button className="bg-induct-navy-600 hover:bg-induct-navy-700">
                <i className="fas fa-plus mr-2"></i>
                Mark Attendance
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Mark Attendance</DialogTitle>
              </DialogHeader>
              <AttendanceForm
                employees={employees}
                onSuccess={() => setIsMarkAttendanceOpen(false)}
                selectedDate={selectedDate}
              />
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Date Picker */}
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Select Date
              </label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !selectedDate && "text-muted-foreground"
                    )}
                  >
                    <i className="fas fa-calendar mr-2"></i>
                    {selectedDate ? formatDate(selectedDate.toISOString()) : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => date && setSelectedDate(date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Employee Filter (Admin only) */}
            {isAdmin && (
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Employee
                </label>
                <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select employee" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Employees</SelectItem>
                    {employees.map((employee) => (
                      <SelectItem key={employee.id} value={employee.id}>
                        {employee.firstName} {employee.lastName} ({employee.employeeId})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Attendance Records */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              {isAdmin 
                ? `Attendance Records - ${formatDate(selectedDate.toISOString())}`
                : "My Attendance History"
              }
            </CardTitle>
            <Badge variant="outline" className="text-induct-navy-600 border-induct-navy-300">
              {filteredAttendance.length} records
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center space-x-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg animate-pulse">
                  <div className="h-12 w-12 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
                  </div>
                  <div className="h-6 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
              ))}
            </div>
          ) : filteredAttendance.length === 0 ? (
            <div className="text-center py-12">
              <i className="fas fa-clock text-4xl text-gray-300 dark:text-gray-600 mb-4"></i>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No attendance records</h3>
              <p className="text-gray-500 dark:text-gray-400">
                {isAdmin 
                  ? "No attendance records found for the selected date and filters."
                  : "You don't have any attendance records yet."}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAttendance.map((record) => (
                <div key={record.id} className="flex items-center space-x-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <img
                    src={`https://ui-avatars.com/api/?name=${getEmployeeName(record.userId)}&background=3b82f6&color=fff`}
                    alt="Employee"
                    className="h-12 w-12 rounded-full object-cover"
                  />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                        {isAdmin ? getEmployeeName(record.userId) : `${user?.firstName} ${user?.lastName}`}
                      </h3>
                      <Badge className={getStatusColor(record.status)} variant="secondary">
                        {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500 dark:text-gray-400">
                      {isAdmin && (
                        <>
                          <span>{getEmployeeId(record.userId)}</span>
                          <span>•</span>
                        </>
                      )}
                      <span>{new Date(record.date).toLocaleDateString()}</span>
                      <span>•</span>
                      <span>In: {formatTime(record.checkIn)}</span>
                      <span>•</span>
                      <span>Out: {formatTime(record.checkOut)}</span>
                      {record.hoursWorked && (
                        <>
                          <span>•</span>
                          <span>Hours: {parseFloat(record.hoursWorked).toFixed(1)}h</span>
                        </>
                      )}
                    </div>
                    {record.notes && (
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        Note: {record.notes}
                      </p>
                    )}
                  </div>

                  {isAdmin && (
                    <div className="flex items-center space-x-2">
                      <Button variant="outline" size="sm">
                        <i className="fas fa-edit mr-1"></i>
                        Edit
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </MainLayout>
  );
}
