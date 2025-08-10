import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/ui/theme-provider";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();
  const [location] = useLocation();

  const getPageTitle = () => {
    switch (location) {
      case "/":
        return user?.role === 'admin' ? "Admin Dashboard" : "Employee Dashboard";
      case "/employees":
        return "Employee Management";
      case "/attendance":
        return "Attendance Management";
      case "/leaves":
        return "Leave Management";
      case "/reports":
        return "Reports & Analytics";
      case "/profile":
        return "Profile Settings";
      default:
        return "HRMS Portal";
    }
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden p-2"
              onClick={onMenuClick}
            >
              <i className="fas fa-bars"></i>
            </Button>
            <h1 className="ml-4 text-lg font-semibold text-gray-900 dark:text-white">
              {getPageTitle()}
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              className="p-2"
            >
              {theme === "dark" ? (
                <i className="fas fa-sun"></i>
              ) : (
                <i className="fas fa-moon"></i>
              )}
            </Button>

            {/* Notifications */}
            <Button
              variant="ghost"
              size="sm"
              className="p-2 relative"
            >
              <i className="fas fa-bell"></i>
              <span className="absolute top-0 right-0 h-2 w-2 bg-induct-red-600 rounded-full"></span>
            </Button>

            {/* User Menu */}
            <div className="flex items-center space-x-3">
              <img
                src={user?.profileImageUrl || "https://via.placeholder.com/32"}
                alt="User Profile"
                className="h-8 w-8 rounded-full object-cover"
              />
              <div className="hidden md:block">
                <div className="text-sm font-medium text-gray-900 dark:text-white">
                  {user?.firstName} {user?.lastName}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                  {user?.role}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
