import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { User, Department } from "@/lib/types";

const employeeSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  employeeId: z.string().min(1, "Employee ID is required"),
  password: z.string().min(6, "Password must be at least 6 characters").optional(),
  departmentId: z.string().min(1, "Department is required"),
  designation: z.string().min(1, "Designation is required"),
  joiningDate: z.string().min(1, "Joining date is required"),
  isActive: z.boolean(),
  role: z.enum(['employee', 'admin']),
});

type EmployeeFormData = z.infer<typeof employeeSchema>;

interface EmployeeFormProps {
  employee?: User;
  onSuccess: () => void;
  departments: Department[];
}

export default function EmployeeForm({ employee, onSuccess, departments }: EmployeeFormProps) {
  const isEditing = !!employee;
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<EmployeeFormData>({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      firstName: employee?.firstName || "",
      lastName: employee?.lastName || "",
      email: employee?.email || "",
      employeeId: employee?.employeeId || "",
      password: "",
      departmentId: employee?.departmentId || "",
      designation: employee?.designation || "",
      joiningDate: employee?.joiningDate || new Date().toISOString().split('T')[0],
      isActive: employee?.isActive ?? true,
      role: employee?.role || 'employee',
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: EmployeeFormData) => {
      const url = isEditing ? `/api/employees/${employee.id}` : '/api/employees';
      const method = isEditing ? 'PUT' : 'POST';
      
      // Remove password field if empty during edit
      const payload = { ...data };
      if (isEditing && !data.password) {
        delete payload.password;
      }
      
      await apiRequest(method, url, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/employees'] });
      toast({
        title: isEditing ? "Employee updated" : "Employee created",
        description: isEditing 
          ? "The employee information has been updated successfully."
          : "The new employee has been added successfully.",
      });
      onSuccess();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save employee. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: EmployeeFormData) => {
    mutation.mutate(data);
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Personal Information */}
        <div className="space-y-4">
          <h3 className="text-sm font-medium text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
            Personal Information
          </h3>
          
          <div>
            <Label htmlFor="firstName">First Name</Label>
            <Input
              id="firstName"
              {...form.register("firstName")}
              placeholder="Enter first name"
            />
            {form.formState.errors.firstName && (
              <p className="text-sm text-red-600 mt-1">
                {form.formState.errors.firstName.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="lastName">Last Name</Label>
            <Input
              id="lastName"
              {...form.register("lastName")}
              placeholder="Enter last name"
            />
            {form.formState.errors.lastName && (
              <p className="text-sm text-red-600 mt-1">
                {form.formState.errors.lastName.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              {...form.register("email")}
              placeholder="Enter email address"
            />
            {form.formState.errors.email && (
              <p className="text-sm text-red-600 mt-1">
                {form.formState.errors.email.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="password">
              Password {isEditing && "(Leave blank to keep current)"}
            </Label>
            <Input
              id="password"
              type="password"
              {...form.register("password")}
              placeholder={isEditing ? "Enter new password" : "Enter password"}
            />
            {form.formState.errors.password && (
              <p className="text-sm text-red-600 mt-1">
                {form.formState.errors.password.message}
              </p>
            )}
          </div>
        </div>

        {/* Work Information */}
        <div className="space-y-4">
          <h3 className="text-sm font-medium text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
            Work Information
          </h3>
          
          <div>
            <Label htmlFor="employeeId">Employee ID</Label>
            <Input
              id="employeeId"
              {...form.register("employeeId")}
              placeholder="Enter employee ID"
            />
            {form.formState.errors.employeeId && (
              <p className="text-sm text-red-600 mt-1">
                {form.formState.errors.employeeId.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="departmentId">Department</Label>
            <Select value={form.watch("departmentId")} onValueChange={(value) => form.setValue("departmentId", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent>
                {departments.map((dept) => (
                  <SelectItem key={dept.id} value={dept.id}>
                    {dept.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.departmentId && (
              <p className="text-sm text-red-600 mt-1">
                {form.formState.errors.departmentId.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="designation">Designation</Label>
            <Input
              id="designation"
              {...form.register("designation")}
              placeholder="Enter designation"
            />
            {form.formState.errors.designation && (
              <p className="text-sm text-red-600 mt-1">
                {form.formState.errors.designation.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="joiningDate">Joining Date</Label>
            <Input
              id="joiningDate"
              type="date"
              {...form.register("joiningDate")}
            />
            {form.formState.errors.joiningDate && (
              <p className="text-sm text-red-600 mt-1">
                {form.formState.errors.joiningDate.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="role">Role</Label>
            <Select value={form.watch("role")} onValueChange={(value) => form.setValue("role", value as 'employee' | 'admin')}>
              <SelectTrigger>
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="employee">Employee</SelectItem>
                <SelectItem value="admin">Administrator</SelectItem>
              </SelectContent>
            </Select>
            {form.formState.errors.role && (
              <p className="text-sm text-red-600 mt-1">
                {form.formState.errors.role.message}
              </p>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="isActive"
              checked={form.watch("isActive")}
              onCheckedChange={(checked) => form.setValue("isActive", checked)}
            />
            <Label htmlFor="isActive">Active Employee</Label>
          </div>
        </div>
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
              {isEditing ? "Updating..." : "Creating..."}
            </div>
          ) : (
            <>
              <i className={`fas ${isEditing ? "fa-save" : "fa-plus"} mr-2`}></i>
              {isEditing ? "Update Employee" : "Create Employee"}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
