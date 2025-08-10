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
import { User } from "@/lib/types";

const attendanceSchema = z.object({
  userId: z.string().min(1, "Employee is required"),
  date: z.string().min(1, "Date is required"),
  checkIn: z.string().optional(),
  checkOut: z.string().optional(),
  status: z.enum(['present', 'late', 'half-day', 'absent', 'leave']),
  notes: z.string().optional(),
});

type AttendanceFormData = z.infer<typeof attendanceSchema>;

interface AttendanceFormProps {
  employees: User[];
  onSuccess: () => void;
  selectedDate: Date;
}

export default function AttendanceForm({ employees, onSuccess, selectedDate }: AttendanceFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<AttendanceFormData>({
    resolver: zodResolver(attendanceSchema),
    defaultValues: {
      userId: "",
      date: selectedDate.toISOString().split('T')[0],
      checkIn: "",
      checkOut: "",
      status: 'present',
      notes: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: AttendanceFormData) => {
      // Convert time strings to full datetime
      const baseDate = data.date;
      const attendanceData = {
        ...data,
        checkIn: data.checkIn ? `${baseDate}T${data.checkIn}:00.000Z` : undefined,
        checkOut: data.checkOut ? `${baseDate}T${data.checkOut}:00.000Z` : undefined,
      };
      
      await apiRequest('POST', '/api/attendance/mark', {
        userId: data.userId,
        date: data.date,
        ...attendanceData,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/attendance'] });
      toast({
        title: "Attendance marked",
        description: "The attendance record has been created successfully.",
      });
      onSuccess();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to mark attendance. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AttendanceFormData) => {
    mutation.mutate(data);
  };

  const watchedStatus = form.watch("status");

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="userId">Employee</Label>
        <Select value={form.watch("userId")} onValueChange={(value) => form.setValue("userId", value)}>
          <SelectTrigger>
            <SelectValue placeholder="Select employee" />
          </SelectTrigger>
          <SelectContent>
            {employees.map((employee) => (
              <SelectItem key={employee.id} value={employee.id}>
                {employee.firstName} {employee.lastName} ({employee.employeeId})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {form.formState.errors.userId && (
          <p className="text-sm text-red-600 mt-1">
            {form.formState.errors.userId.message}
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="date">Date</Label>
        <Input
          id="date"
          type="date"
          {...form.register("date")}
        />
        {form.formState.errors.date && (
          <p className="text-sm text-red-600 mt-1">
            {form.formState.errors.date.message}
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="status">Status</Label>
        <Select value={form.watch("status")} onValueChange={(value) => form.setValue("status", value as any)}>
          <SelectTrigger>
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="present">Present</SelectItem>
            <SelectItem value="late">Late</SelectItem>
            <SelectItem value="half-day">Half Day</SelectItem>
            <SelectItem value="absent">Absent</SelectItem>
            <SelectItem value="leave">On Leave</SelectItem>
          </SelectContent>
        </Select>
        {form.formState.errors.status && (
          <p className="text-sm text-red-600 mt-1">
            {form.formState.errors.status.message}
          </p>
        )}
      </div>

      {/* Show time inputs only for present, late, or half-day */}
      {['present', 'late', 'half-day'].includes(watchedStatus) && (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="checkIn">Check In Time</Label>
            <Input
              id="checkIn"
              type="time"
              {...form.register("checkIn")}
            />
          </div>
          <div>
            <Label htmlFor="checkOut">Check Out Time</Label>
            <Input
              id="checkOut"
              type="time"
              {...form.register("checkOut")}
            />
          </div>
        </div>
      )}

      <div>
        <Label htmlFor="notes">Notes (Optional)</Label>
        <Textarea
          id="notes"
          {...form.register("notes")}
          placeholder="Add any additional notes..."
          rows={3}
        />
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
              Marking...
            </div>
          ) : (
            <>
              <i className="fas fa-save mr-2"></i>
              Mark Attendance
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
