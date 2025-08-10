import { useQuery } from "@tanstack/react-query";
import MainLayout from "@/components/Layout/MainLayout";
import StatsCard from "@/components/Dashboard/StatsCard";
import QuickActions from "@/components/Dashboard/QuickActions";
import PendingLeaves from "@/components/Dashboard/PendingLeaves";
import RecentAttendance from "@/components/Dashboard/RecentAttendance";
import { DashboardStats } from "@/lib/types";

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: pendingLeaves, isLoading: leavesLoading } = useQuery({
    queryKey: ["/api/leaves/pending"],
  });

  const { data: todayAttendance, isLoading: attendanceLoading } = useQuery({
    queryKey: ["/api/attendance/date", new Date().toISOString().split('T')[0]],
  });

  return (
    <MainLayout>
      {/* Dashboard Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Employees"
          value={stats?.totalEmployees || 0}
          icon="fas fa-users"
          color="induct-navy"
          loading={statsLoading}
        />
        <StatsCard
          title="Present Today"
          value={stats?.presentToday || 0}
          icon="fas fa-check-circle"
          color="green"
          loading={statsLoading}
        />
        <StatsCard
          title="On Leave"
          value={stats?.onLeave || 0}
          icon="fas fa-calendar-times"
          color="yellow"
          loading={statsLoading}
        />
        <StatsCard
          title="Late Arrivals"
          value={stats?.lateArrivals || 0}
          icon="fas fa-clock"
          color="induct-red"
          loading={statsLoading}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Quick Actions */}
        <QuickActions />

        {/* Pending Leave Requests */}
        <div className="lg:col-span-2">
          <PendingLeaves leaves={pendingLeaves || []} loading={leavesLoading} />
        </div>
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Attendance */}
        <RecentAttendance attendance={todayAttendance || []} loading={attendanceLoading} />

        {/* Monthly Overview Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Monthly Attendance Overview
          </h3>
          
          {/* Chart Placeholder */}
          <div className="h-48 bg-gradient-to-br from-induct-navy-50 to-induct-navy-100 dark:from-induct-navy-900 dark:to-induct-navy-800 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <i className="fas fa-chart-line text-4xl text-induct-navy-400 mb-2"></i>
              <p className="text-sm text-induct-navy-600 dark:text-induct-navy-400">Chart Component</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Attendance trends for {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Avg. Attendance</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">94.2%</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">On Time</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">88.7%</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Leaves Taken</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">32</p>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
