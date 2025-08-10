import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import MainLayout from "@/components/Layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import LeaveForm from "@/components/Leave/LeaveForm";
import { Leave, User } from "@/lib/types";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function LeaveManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isApplyLeaveOpen, setIsApplyLeaveOpen] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const isAdmin = user?.role === 'admin';

  // Get leaves data
  const { data: allLeaves = [], isLoading } = useQuery<Leave[]>({
    queryKey: ["/api/leaves/pending"],
    enabled: isAdmin,
  });

  const { data: userLeaves = [], isLoading: userLeavesLoading } = useQuery<Leave[]>({
    queryKey: ["/api/leaves/user", user?.id],
    enabled: !isAdmin,
  });

  const { data: employees = [] } = useQuery<User[]>({
    queryKey: ["/api/employees"],
    enabled: isAdmin,
  });

  const displayLeaves = isAdmin ? allLeaves : userLeaves;
  const loading = isAdmin ? isLoading : userLeavesLoading;

  const updateLeaveMutation = useMutation({
    mutationFn: async ({ id, status, adminComments }: { id: string; status: string; adminComments?: string }) => {
      await apiRequest('PUT', `/api/leaves/${id}`, { status, adminComments });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/leaves'] });
      toast({
        title: "Leave request updated",
        description: "The leave request has been processed successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update leave request. Please try again.",
        variant: "destructive",
      });
    },
  });

  const filteredLeaves = displayLeaves.filter(leave => {
    const matchesSearch = 
      leave.reason?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      leave.type.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || leave.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const pendingLeaves = displayLeaves.filter(leave => leave.status === 'pending');
  const approvedLeaves = displayLeaves.filter(leave => leave.status === 'approved');
  const rejectedLeaves = displayLeaves.filter(leave => leave.status === 'rejected');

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getLeaveTypeColor = (type: string) => {
    switch (type) {
      case 'casual':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'sick':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'paid':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'unpaid':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatDateRange = (fromDate: string, toDate: string) => {
    if (fromDate === toDate) {
      return formatDate(fromDate);
    }
    return `${formatDate(fromDate)} - ${formatDate(toDate)}`;
  };

  const getEmployeeName = (userId: string) => {
    const employee = employees.find(emp => emp.id === userId);
    return employee ? `${employee.firstName} ${employee.lastName}` : `Employee #${userId.slice(-6)}`;
  };

  const getEmployeeId = (userId: string) => {
    const employee = employees.find(emp => emp.id === userId);
    return employee?.employeeId || 'N/A';
  };

  const LeaveCard = ({ leave }: { leave: Leave }) => (
    <div key={leave.id} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          {isAdmin && (
            <img
              src={`https://ui-avatars.com/api/?name=${getEmployeeName(leave.userId)}&background=3b82f6&color=fff`}
              alt="Employee"
              className="h-10 w-10 rounded-full object-cover"
            />
          )}
          <div>
            <div className="flex items-center space-x-2 mb-1">
              <h3 className="font-medium text-gray-900 dark:text-white">
                {isAdmin ? getEmployeeName(leave.userId) : "My Leave Request"}
              </h3>
              <Badge className={getLeaveTypeColor(leave.type)} variant="secondary">
                {leave.type.charAt(0).toUpperCase() + leave.type.slice(1)} Leave
              </Badge>
            </div>
            {isAdmin && (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {getEmployeeId(leave.userId)}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Badge className={getStatusColor(leave.status)} variant="secondary">
            {leave.status.charAt(0).toUpperCase() + leave.status.slice(1)}
          </Badge>
        </div>
      </div>

      <div className="space-y-2 mb-3">
        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
          <i className="fas fa-calendar mr-2"></i>
          {formatDateRange(leave.fromDate, leave.toDate)} ({leave.days} day{parseFloat(leave.days) !== 1 ? 's' : ''})
        </div>
        
        <div className="text-sm text-gray-600 dark:text-gray-400">
          <i className="fas fa-comment mr-2"></i>
          {leave.reason}
        </div>

        <div className="flex items-center text-xs text-gray-500 dark:text-gray-500">
          <i className="fas fa-clock mr-2"></i>
          Applied: {formatDate(leave.createdAt || '')}
        </div>

        {leave.adminComments && (
          <div className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 p-2 rounded">
            <i className="fas fa-user-tie mr-2"></i>
            Admin: {leave.adminComments}
          </div>
        )}
      </div>

      {isAdmin && leave.status === 'pending' && (
        <div className="flex space-x-2">
          <Button
            size="sm"
            onClick={() => handleApprove(leave.id)}
            disabled={updateLeaveMutation.isPending}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            <i className="fas fa-check mr-1"></i>
            Approve
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleReject(leave.id)}
            disabled={updateLeaveMutation.isPending}
            className="text-red-600 border-red-300 hover:bg-red-50 dark:hover:bg-red-900"
          >
            <i className="fas fa-times mr-1"></i>
            Reject
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <MainLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Leave Management</h1>
          <p className="text-gray-600 dark:text-gray-400">
            {isAdmin ? "Manage employee leave requests" : "Apply for and track your leaves"}
          </p>
        </div>
        
        {!isAdmin && (
          <Dialog open={isApplyLeaveOpen} onOpenChange={setIsApplyLeaveOpen}>
            <DialogTrigger asChild>
              <Button className="bg-induct-navy-600 hover:bg-induct-navy-700">
                <i className="fas fa-plus mr-2"></i>
                Apply for Leave
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Apply for Leave</DialogTitle>
              </DialogHeader>
              <LeaveForm onSuccess={() => setIsApplyLeaveOpen(false)} />
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Leave Balance (Employee only) */}
      {!isAdmin && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Leave Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">12</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Casual Leave</div>
                <div className="text-xs text-gray-500">Available</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">10</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Sick Leave</div>
                <div className="text-xs text-gray-500">Available</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">18</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Paid Leave</div>
                <div className="text-xs text-gray-500">Available</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">∞</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Unpaid Leave</div>
                <div className="text-xs text-gray-500">Available</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by reason or leave type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Leave Requests */}
      <Card>
        <CardHeader>
          <CardTitle>Leave Requests</CardTitle>
        </CardHeader>
        <CardContent>
          {isAdmin ? (
            <Tabs defaultValue="pending" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="pending" className="relative">
                  Pending
                  {pendingLeaves.length > 0 && (
                    <Badge variant="secondary" className="ml-2 bg-yellow-100 text-yellow-800">
                      {pendingLeaves.length}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="approved">Approved</TabsTrigger>
                <TabsTrigger value="rejected">Rejected</TabsTrigger>
              </TabsList>

              <TabsContent value="pending" className="space-y-4 mt-6">
                {loading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg animate-pulse">
                        <div className="flex items-center space-x-4">
                          <div className="h-10 w-10 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                          <div className="flex-1 space-y-2">
                            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
                            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : pendingLeaves.length === 0 ? (
                  <div className="text-center py-8">
                    <i className="fas fa-calendar-check text-4xl text-gray-300 dark:text-gray-600 mb-4"></i>
                    <p className="text-gray-500 dark:text-gray-400">No pending leave requests</p>
                  </div>
                ) : (
                  pendingLeaves.map((leave) => <LeaveCard key={leave.id} leave={leave} />)
                )}
              </TabsContent>

              <TabsContent value="approved" className="space-y-4 mt-6">
                {approvedLeaves.length === 0 ? (
                  <div className="text-center py-8">
                    <i className="fas fa-check-circle text-4xl text-gray-300 dark:text-gray-600 mb-4"></i>
                    <p className="text-gray-500 dark:text-gray-400">No approved leaves</p>
                  </div>
                ) : (
                  approvedLeaves.map((leave) => <LeaveCard key={leave.id} leave={leave} />)
                )}
              </TabsContent>

              <TabsContent value="rejected" className="space-y-4 mt-6">
                {rejectedLeaves.length === 0 ? (
                  <div className="text-center py-8">
                    <i className="fas fa-times-circle text-4xl text-gray-300 dark:text-gray-600 mb-4"></i>
                    <p className="text-gray-500 dark:text-gray-400">No rejected leaves</p>
                  </div>
                ) : (
                  rejectedLeaves.map((leave) => <LeaveCard key={leave.id} leave={leave} />)
                )}
              </TabsContent>
            </Tabs>
          ) : (
            <div className="space-y-4">
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg animate-pulse">
                      <div className="space-y-2">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredLeaves.length === 0 ? (
                <div className="text-center py-12">
                  <i className="fas fa-calendar-alt text-4xl text-gray-300 dark:text-gray-600 mb-4"></i>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No leave requests</h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-4">
                    You haven't applied for any leaves yet.
                  </p>
                  <Button onClick={() => setIsApplyLeaveOpen(true)} className="bg-induct-navy-600 hover:bg-induct-navy-700">
                    <i className="fas fa-plus mr-2"></i>
                    Apply for Leave
                  </Button>
                </div>
              ) : (
                filteredLeaves.map((leave) => <LeaveCard key={leave.id} leave={leave} />)
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </MainLayout>
  );
}
