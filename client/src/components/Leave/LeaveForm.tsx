import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const leaveSchema = z.object({
  type: z.enum(['casual', 'sick', 'paid', 'unpaid']),
  fromDate: z.string().min(1, "From date is required"),
  toDate: z.string().min(1, "To date is required"),
  reason: z.string().min(10, "Reason must be at least 10 characters"),
}).refine((data) => {
  const fromDate = new Date(data.fromDate);
  const toDate = new Date(data.toDate);
  return toDate >= fromDate;
}, {
  message: "To date must be after or equal to from date",
  path: ["toDate"],
});

type LeaveFormData = z.infer<typeof leaveSchema>;

interface LeaveFormProps {
  onSuccess: () => void;
}

export default function LeaveForm({ onSuccess }: LeaveFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<LeaveFormData>({
    resolver: zodResolver(leaveSchema),
    defaultValues: {
      type: 'casual',
      fromDate: '',
      toDate: '',
      reason: '',
    },
  });

  const calculateDays = (fromDate: string, toDate: string) => {
    if (!fromDate || !toDate) return 0;
    const from = new Date(fromDate);
    const to = new Date(toDate);
    const diffTime = Math.abs(to.getTime() - from.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  const mutation = useMutation({
    mutationFn: async (data: LeaveFormData) => {
      const days = calculateDays(data.fromDate, data.toDate);
      await apiRequest('POST', '/api/leaves', {
        ...data,
        days: days.toString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/leaves'] });
      toast({
        title: "Leave application submitted",
        description: "Your leave request has been submitted for approval.",
      });
      onSuccess();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit leave application. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: LeaveFormData) => {
    mutation.mutate(data);
  };

  const watchedFromDate = form.watch("fromDate");
  const watchedToDate = form.watch("toDate");
  const days = calculateDays(watchedFromDate, watchedToDate);

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="type">Leave Type</Label>
        <Select value={form.watch("type")} onValueChange={(value) => form.setValue("type", value as any)}>
          <SelectTrigger>
            <SelectValue placeholder="Select leave type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="casual">Casual Leave</SelectItem>
            <SelectItem value="sick">Sick Leave</SelectItem>
            <SelectItem value="paid">Paid Leave</SelectItem>
            <SelectItem value="unpaid">Unpaid Leave</SelectItem>
          </SelectContent>
        </Select>
        {form.formState.errors.type && (
          <p className="text-sm text-red-600 mt-1">
            {form.formState.errors.type.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="fromDate">From Date</Label>
          <Input
            id="fromDate"
            type="date"
            {...form.register("fromDate")}
            min={new Date().toISOString().split('T')[0]}
          />
          {form.formState.errors.fromDate && (
            <p className="text-sm text-red-600 mt-1">
              {form.formState.errors.fromDate.message}
            </p>
          )}
        </div>
        
        <div>
          <Label htmlFor="toDate">To Date</Label>
          <Input
            id="toDate"
            type="date"
            {...form.register("toDate")}
            min={watchedFromDate || new Date().toISOString().split('T')[0]}
          />
          {form.formState.errors.toDate && (
            <p className="text-sm text-red-600 mt-1">
              {form.formState.errors.toDate.message}
            </p>
          )}
        </div>
      </div>

      {days > 0 && (
        <div className="p-3 bg-blue-50 dark:bg-blue-900 rounded-lg">
          <div className="flex items-center text-blue-800 dark:text-blue-200">
            <i className="fas fa-info-circle mr-2"></i>
            <span className="text-sm">
              Duration: {days} day{days !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      )}

      <div>
        <Label htmlFor="reason">Reason for Leave</Label>
        <Textarea
          id="reason"
          {...form.register("reason")}
          placeholder="Please provide a detailed reason for your leave request..."
          rows={4}
        />
        {form.formState.errors.reason && (
          <p className="text-sm text-red-600 mt-1">
            {form.formState.errors.reason.message}
          </p>
        )}
      </div>

      <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <Button
          type="button"
          variant="outline"
          onClick={onSuccess}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={mutation.isPending}
          className="bg-induct-navy-600 hover:bg-induct-navy-700"
        >
          {mutation.isPending ? (
            <div className="flex items-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Submitting...
            </div>
          ) : (
            <>
              <i className="fas fa-paper-plane mr-2"></i>
              Submit Application
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
