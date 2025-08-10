import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import MainLayout from "@/components/Layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import LeaveForm from "@/components/Leave/LeaveForm";

export default function EmployeeDashboard() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Get today's attendance
  const today = new Date().toISOString().split('T')[0];
  const { data: todayAttendance } = useQuery({
    queryKey: ["/api/attendance/user", user?.id, today],
  });

  // Get user's leaves
  const { data: userLeaves } = useQuery({
    queryKey: ["/api/leaves/user", user?.id],
  });

  // Mark attendance mutation
  const markAttendanceMutation = useMutation({
    mutationFn: async (type: 'check-in' | 'check-out') => {
      await apiRequest('POST', '/api/attendance/mark', {
        type,
        timestamp: new Date().toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/attendance/user'] });
      toast({
        title: "Attendance marked successfully",
        description: "Your attendance has been recorded.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to mark attendance. Please try again.",
        variant: "destructive",
      });
    },
  });

  const attendanceRecord = todayAttendance?.[0];
  const hasCheckedIn = attendanceRecord?.checkIn;
  const hasCheckedOut = attendanceRecord?.checkOut;

  const formatTime = (timeString: string | null | undefined) => {
    if (!timeString) return '--:--';
    return new Date(timeString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const calculateHoursWorked = () => {
    if (!attendanceRecord?.checkIn) return '0h 0m';
    
    const checkIn = new Date(attendanceRecord.checkIn);
    const checkOut = attendanceRecord.checkOut 
      ? new Date(attendanceRecord.checkOut) 
      : currentTime;
    
    const diffMs = checkOut.getTime() - checkIn.getTime();
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours}h ${minutes}m`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'late':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const pendingLeaves = userLeaves?.filter((leave: any) => leave.status === 'pending') || [];
  const recentLeaves = userLeaves?.slice(0, 3) || [];

  return (
    <MainLayout>
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Welcome back, {user?.firstName} {user?.lastName}!
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {currentTime.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </p>
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Attendance Panel */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Mark Attendance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Current Time */}
                <div className="space-y-4">
                  <div className="text-center p-6 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900 dark:to-green-800 rounded-lg">
                    <div className="text-3xl font-bold text-green-700 dark:text-green-300 mb-2">
                      {currentTime.toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                        hour12: true,
                      })}
                    </div>
                    <div className="text-sm text-green-600 dark:text-green-400">
                      {currentTime.toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </div>
                  </div>
                  
                  <div className="flex space-x-4">
                    <Button
                      onClick={() => markAttendanceMutation.mutate('check-in')}
                      disabled={hasCheckedIn || markAttendanceMutation.isPending}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                    >
                      <i className="fas fa-sign-in-alt mr-2"></i>
                      Check In
                    </Button>
                    <Button
                      onClick={() => markAttendanceMutation.mutate('check-out')}
                      disabled={!hasCheckedIn || hasCheckedOut || markAttendanceMutation.isPending}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                    >
                      <i className="fas fa-sign-out-alt mr-2"></i>
                      Check Out
                    </Button>
                  </div>
                </div>
                
                {/* Today's Status */}
                <div className="space-y-4">
                  <h3 className="font-medium text-gray-900 dark:text-white">Today's Status</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Check In</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {formatTime(attendanceRecord?.checkIn)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Check Out</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {formatTime(attendanceRecord?.checkOut)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Status</span>
                      {attendanceRecord ? (
                        <Badge className={getStatusColor(attendanceRecord.status)} variant="secondary">
                          {attendanceRecord.status.charAt(0).toUpperCase() + attendanceRecord.status.slice(1)}
                        </Badge>
                      ) : (
                        <span className="text-sm text-gray-500 dark:text-gray-400">Not marked</span>
                      )}
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Hours Worked</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {calculateHoursWorked()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Leave Balance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Casual</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">12 / 12</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Sick</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">10 / 12</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Paid</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">18 / 21</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {pendingLeaves.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center justify-between">
                  Pending Requests
                  <Badge variant="outline">{pendingLeaves.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {pendingLeaves.map((leave: any) => (
                    <div key={leave.id} className="text-sm">
                      <div className="font-medium text-gray-900 dark:text-white capitalize">
                        {leave.type} Leave
                      </div>
                      <div className="text-gray-500 dark:text-gray-400">
                        {new Date(leave.fromDate).toLocaleDateString()} - {new Date(leave.toDate).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Leave Application Form */}
      <LeaveForm />
    </MainLayout>
  );
}
