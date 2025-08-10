import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const [location] = useLocation();
  const { user } = useAuth();

  const adminNavigation = [
    { name: "Dashboard", href: "/", icon: "fas fa-tachometer-alt" },
    { name: "Employees", href: "/employees", icon: "fas fa-users" },
    { name: "Attendance", href: "/attendance", icon: "fas fa-clock" },
    { name: "Leave Management", href: "/leaves", icon: "fas fa-calendar-alt" },
    { name: "Reports", href: "/reports", icon: "fas fa-chart-bar" },
    { name: "Profile", href: "/profile", icon: "fas fa-user-circle" },
  ];

  const employeeNavigation = [
    { name: "Dashboard", href: "/", icon: "fas fa-tachometer-alt" },
    { name: "Attendance", href: "/attendance", icon: "fas fa-clock" },
    { name: "Leave Management", href: "/leaves", icon: "fas fa-calendar-alt" },
    { name: "Profile", href: "/profile", icon: "fas fa-user-circle" },
  ];

  const navigation = user?.role === 'admin' ? adminNavigation : employeeNavigation;

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.href = '/';
  };

  return (
    <div
      className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 shadow-lg transform transition-transform duration-300",
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}
    >
      {/* Logo */}
      <div className="flex items-center justify-center h-16 px-4 bg-induct-navy-600">
        <div className="flex items-center space-x-2">
          <div className="text-xl font-bold text-white">induct</div>
          <div className="bg-induct-red-600 text-white px-2 py-1 rounded-full text-xs font-semibold">
            ip
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="mt-6 px-4 flex-1">
        <div className="space-y-2">
          {navigation.map((item) => (
            <Link key={item.name} href={item.href}>
              <a
                className={cn(
                  "flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors",
                  location === item.href
                    ? "text-white bg-induct-navy-600"
                    : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                )}
                onClick={onClose}
              >
                <i className={cn(item.icon, "mr-3")}></i>
                {item.name}
              </a>
            </Link>
          ))}
        </div>
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <Button
          variant="ghost"
          onClick={handleLogout}
          className="w-full justify-start text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <i className="fas fa-sign-out-alt mr-3"></i>
          Logout
        </Button>
      </div>
    </div>
  );
}
