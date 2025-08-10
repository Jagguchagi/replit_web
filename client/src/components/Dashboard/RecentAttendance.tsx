import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Attendance } from "@/lib/types";

interface RecentAttendanceProps {
  attendance: Attendance[];
  loading: boolean;
}

export default function RecentAttendance({ attendance, loading }: RecentAttendanceProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'late':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'leave':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'half-day':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const formatTime = (timeString: string | null) => {
    if (!timeString) return '-';
    return new Date(timeString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <Card className="border border-gray-200 dark:border-gray-700">
      <CardHeader>
        <CardTitle className="text-gray-900 dark:text-white">Today's Attendance</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="h-8 w-8 bg-gray-200 dark:bg-gray-600 rounded-full animate-pulse"></div>
                  <div className="space-y-2">
                    <div className="h-4 w-24 bg-gray-200 dark:bg-gray-600 rounded animate-pulse"></div>
                    <div className="h-3 w-16 bg-gray-200 dark:bg-gray-600 rounded animate-pulse"></div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="h-4 w-16 bg-gray-200 dark:bg-gray-600 rounded animate-pulse"></div>
                  <div className="h-6 w-16 bg-gray-200 dark:bg-gray-600 rounded-full animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        ) : attendance.length === 0 ? (
          <div className="text-center py-8">
            <i className="fas fa-clock text-4xl text-gray-300 dark:text-gray-600 mb-4"></i>
            <p className="text-gray-500 dark:text-gray-400">No attendance records for today</p>
          </div>
        ) : (
          <div className="space-y-4">
            {attendance.slice(0, 5).map((record, index) => (
              <div key={record.id} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <img
                    src="https://via.placeholder.com/32"
                    alt="Employee"
                    className="h-8 w-8 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      Employee #{record.userId.slice(-6)}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      EMP{String(index + 1).padStart(3, '0')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {formatTime(record.checkIn)}
                  </span>
                  <Badge className={getStatusColor(record.status)} variant="secondary">
                    {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}

        {attendance.length > 5 && (
          <div className="mt-4">
            <button className="text-induct-navy-600 dark:text-induct-navy-400 hover:text-induct-navy-800 dark:hover:text-induct-navy-300 text-sm font-medium">
              View Full Attendance →
            </button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
