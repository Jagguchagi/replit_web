import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: number | string;
  icon: string;
  color: 'induct-navy' | 'green' | 'yellow' | 'purple' | 'induct-red';
  loading?: boolean;
}

const colorClasses = {
  'induct-navy': 'bg-induct-navy-100 dark:bg-induct-navy-900 text-induct-navy-600 dark:text-induct-navy-400',
  'green': 'bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400',
  'yellow': 'bg-yellow-100 dark:bg-yellow-900 text-yellow-600 dark:text-yellow-400',
  'purple': 'bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-400',
  'induct-red': 'bg-induct-red-100 dark:bg-induct-red-900 text-induct-red-600 dark:text-induct-red-400',
};

export default function StatsCard({ title, value, icon, color, loading = false }: StatsCardProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center">
        <div className={cn("p-3 rounded-full", colorClasses[color])}>
          <i className={cn(icon, "text-xl")}></i>
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {title}
          </p>
          {loading ? (
            <div className="h-8 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          ) : (
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {value}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
