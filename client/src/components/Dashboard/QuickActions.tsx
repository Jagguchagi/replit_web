import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function QuickActions() {
  const [, setLocation] = useLocation();

  const actions = [
    {
      name: "Add New Employee",
      icon: "fas fa-user-plus",
      color: "induct-navy",
      onClick: () => setLocation("/employees"),
    },
    {
      name: "Mark Attendance",
      icon: "fas fa-clock",
      color: "green",
      onClick: () => setLocation("/attendance"),
    },
    {
      name: "Review Leaves",
      icon: "fas fa-calendar-check",
      color: "yellow",
      onClick: () => setLocation("/leaves"),
    },
    {
      name: "Generate Reports",
      icon: "fas fa-chart-line",
      color: "purple",
      onClick: () => setLocation("/reports"),
    },
  ];

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'induct-navy':
        return 'bg-induct-navy-50 dark:bg-induct-navy-900 hover:bg-induct-navy-100 dark:hover:bg-induct-navy-800 text-induct-navy-700 dark:text-induct-navy-300';
      case 'green':
        return 'bg-green-50 dark:bg-green-900 hover:bg-green-100 dark:hover:bg-green-800 text-green-700 dark:text-green-300';
      case 'yellow':
        return 'bg-yellow-50 dark:bg-yellow-900 hover:bg-yellow-100 dark:hover:bg-yellow-800 text-yellow-700 dark:text-yellow-300';
      case 'purple':
        return 'bg-purple-50 dark:bg-purple-900 hover:bg-purple-100 dark:hover:bg-purple-800 text-purple-700 dark:text-purple-300';
      default:
        return 'bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300';
    }
  };

  const getIconColor = (color: string) => {
    switch (color) {
      case 'induct-navy':
        return 'text-induct-navy-600';
      case 'green':
        return 'text-green-600';
      case 'yellow':
        return 'text-yellow-600';
      case 'purple':
        return 'text-purple-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <Card className="border border-gray-200 dark:border-gray-700">
      <CardHeader>
        <CardTitle className="text-gray-900 dark:text-white">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {actions.map((action) => (
            <Button
              key={action.name}
              variant="ghost"
              onClick={action.onClick}
              className={`w-full justify-start ${getColorClasses(action.color)} transition-colors`}
            >
              <i className={`${action.icon} ${getIconColor(action.color)} mr-3`}></i>
              <span className="font-medium">{action.name}</span>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
