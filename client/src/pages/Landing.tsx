import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-induct-navy-50 to-induct-navy-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="flex justify-center items-center space-x-3 mb-6">
            <div className="text-4xl font-bold text-induct-navy-900 dark:text-induct-navy-100">
              induct
            </div>
            <div className="bg-induct-red-600 text-white px-3 py-2 rounded-full text-lg font-semibold">
              ip
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-4">
            HRMS Portal
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
            Comprehensive attendance and leave management system designed for modern workplaces.
            Streamline your HR processes with our intuitive platform.
          </p>
          <Link href="/login">
            <Button size="lg" className="bg-induct-navy-600 hover:bg-induct-navy-700 text-white px-8 py-3">
              <i className="fas fa-sign-in-alt mr-2"></i>
              Access Portal
            </Button>
          </Link>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-induct-navy-100 dark:bg-induct-navy-800 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-clock text-induct-navy-600 dark:text-induct-navy-400 text-xl"></i>
              </div>
              <CardTitle className="text-gray-900 dark:text-white">Attendance Tracking</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-400">
                Easy check-in and check-out system with automatic time calculation and status tracking.
              </p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-800 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-calendar-alt text-green-600 dark:text-green-400 text-xl"></i>
              </div>
              <CardTitle className="text-gray-900 dark:text-white">Leave Management</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-400">
                Streamlined leave application process with approval workflows and balance tracking.
              </p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-800 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-chart-bar text-purple-600 dark:text-purple-400 text-xl"></i>
              </div>
              <CardTitle className="text-gray-900 dark:text-white">Analytics & Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-400">
                Comprehensive reporting and analytics for better workforce management insights.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Demo Credentials */}
        <Card className="max-w-2xl mx-auto border-none shadow-lg">
          <CardHeader>
            <CardTitle className="text-center text-gray-900 dark:text-white">
              Demo Access
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="text-center p-4 bg-induct-navy-50 dark:bg-induct-navy-900 rounded-lg">
                <h3 className="font-semibold text-induct-navy-900 dark:text-induct-navy-100 mb-2">
                  Administrator
                </h3>
                <div className="text-sm space-y-1">
                  <p className="text-gray-700 dark:text-gray-300">
                    <strong>Email:</strong> admin@inductip.com
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    <strong>Password:</strong> admin123
                  </p>
                </div>
              </div>
              <div className="text-center p-4 bg-green-50 dark:bg-green-900 rounded-lg">
                <h3 className="font-semibold text-green-900 dark:text-green-100 mb-2">
                  Employee
                </h3>
                <div className="text-sm space-y-1">
                  <p className="text-gray-700 dark:text-gray-300">
                    <strong>ID:</strong> EMP001
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    <strong>Password:</strong> emp123
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
