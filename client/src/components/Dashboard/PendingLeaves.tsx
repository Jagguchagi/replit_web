import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Leave } from "@/lib/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface PendingLeavesProps {
  leaves: Leave[];
  loading: boolean;
}

export default function PendingLeaves({ leaves, loading }: PendingLeavesProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const updateLeaveMutation = useMutation({
    mutationFn: async ({ id, status, adminComments }: { id: string; status: string; adminComments?: string }) => {
      await apiRequest('PUT', `/api/leaves/${id}`, { status, adminComments });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/leaves/pending'] });
      toast({
        title: "Leave request updated",
        description: "The leave request has been processed successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update leave request. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleApprove = (leaveId: string) => {
    updateLeaveMutation.mutate({ 
      id: leaveId, 
      status: 'approved',
      adminComments: 'Approved by administrator'
    });
  };

  const handleReject = (leaveId: string) => {
    updateLeaveMutation.mutate({ 
      id: leaveId, 
      status: 'rejected',
      adminComments: 'Rejected by administrator'
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatDateRange = (fromDate: string, toDate: string) => {
    if (fromDate === toDate) {
      return formatDate(fromDate);
    }
    return `${formatDate(fromDate)} - ${formatDate(toDate)}`;
  };

  return (
    <Card className="border border-gray-200 dark:border-gray-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-gray-900 dark:text-white">Pending Leave Requests</CardTitle>
          <Badge variant="destructive" className="bg-induct-red-100 text-induct-red-800 dark:bg-induct-red-900 dark:text-induct-red-200">
            {leaves.length} Pending
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="h-10 w-10 bg-gray-200 dark:bg-gray-600 rounded-full animate-pulse"></div>
                  <div className="space-y-2">
                    <div className="h-4 w-32 bg-gray-200 dark:bg-gray-600 rounded animate-pulse"></div>
                    <div className="h-3 w-24 bg-gray-200 dark:bg-gray-600 rounded animate-pulse"></div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <div className="h-8 w-16 bg-gray-200 dark:bg-gray-600 rounded animate-pulse"></div>
                  <div className="h-8 w-16 bg-gray-200 dark:bg-gray-600 rounded animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        ) : leaves.length === 0 ? (
          <div className="text-center py-8">
            <i className="fas fa-calendar-check text-4xl text-gray-300 dark:text-gray-600 mb-4"></i>
            <p className="text-gray-500 dark:text-gray-400">No pending leave requests</p>
          </div>
        ) : (
          <div className="space-y-4">
            {leaves.map((leave) => (
              <div key={leave.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-center space-x-4">
                  <img
                    src="https://via.placeholder.com/40"
                    alt="Employee"
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      Employee #{leave.userId.slice(-6)}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">
                      {leave.type} Leave • {formatDateRange(leave.fromDate, leave.toDate)}
                    </p>
                    {leave.reason && (
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        {leave.reason}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    onClick={() => handleApprove(leave.id)}
                    disabled={updateLeaveMutation.isPending}
                    className="bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900 dark:text-green-200 dark:hover:bg-green-800"
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleReject(leave.id)}
                    disabled={updateLeaveMutation.isPending}
                    className="bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-900 dark:text-red-200 dark:hover:bg-red-800"
                  >
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {leaves.length > 0 && (
          <div className="mt-4">
            <button className="text-induct-navy-600 dark:text-induct-navy-400 hover:text-induct-navy-800 dark:hover:text-induct-navy-300 text-sm font-medium">
              View All Requests →
            </button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
