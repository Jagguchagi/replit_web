import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const loginSchema = z.object({
  loginId: z.string().min(1, "Login ID is required"),
  password: z.string().min(1, "Password is required"),
  role: z.enum(['admin', 'employee']),
  remember: z.boolean().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const [selectedRole, setSelectedRole] = useState<'admin' | 'employee'>('employee');
  const { toast } = useToast();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      loginId: "",
      password: "",
      role: "employee",
      remember: false,
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const response = await apiRequest('POST', '/api/auth/login', {
        ...data,
        role: selectedRole,
      });
      
      const result = await response.json();
      
      if (result.user) {
        // Store auth info (in production, use proper token management)
        localStorage.setItem('user', JSON.stringify(result.user));
        localStorage.setItem('token', result.token);
        
        toast({
          title: "Login successful",
          description: `Welcome back, ${result.user.firstName || 'User'}!`,
        });
        
        // Redirect based on role
        setLocation('/');
      }
    } catch (error) {
      toast({
        title: "Login failed",
        description: "Invalid credentials. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          {/* Company Logo */}
          <div className="flex justify-center mb-6">
            <div className="flex items-center space-x-2">
              <div className="text-3xl font-bold text-induct-navy-900 dark:text-induct-navy-100">
                induct
              </div>
              <div className="bg-induct-red-600 text-white px-2 py-1 rounded-full text-sm font-semibold">
                ip
              </div>
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Sign in to HRMS</h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Access your attendance and leave management portal
          </p>
        </div>

        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="text-center">Login</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Role Selection */}
              <div>
                <Label className="block text-sm font-medium mb-2">Login As</Label>
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    type="button"
                    variant={selectedRole === 'employee' ? 'default' : 'outline'}
                    onClick={() => setSelectedRole('employee')}
                    className="w-full"
                  >
                    <i className="fas fa-user mr-2"></i>Employee
                  </Button>
                  <Button
                    type="button"
                    variant={selectedRole === 'admin' ? 'default' : 'outline'}
                    onClick={() => setSelectedRole('admin')}
                    className="w-full bg-induct-navy-600 hover:bg-induct-navy-700"
                  >
                    <i className="fas fa-user-shield mr-2"></i>Admin
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="loginId">Employee ID / Email</Label>
                  <Input
                    id="loginId"
                    {...form.register("loginId")}
                    placeholder="Enter your ID or email"
                    className="mt-1"
                  />
                  {form.formState.errors.loginId && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.loginId.message}
                    </p>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    {...form.register("password")}
                    placeholder="Enter your password"
                    className="mt-1"
                  />
                  {form.formState.errors.password && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.password.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox id="remember" {...form.register("remember")} />
                  <Label htmlFor="remember" className="text-sm">Remember me</Label>
                </div>
                <div className="text-sm">
                  <a href="#" className="font-medium text-induct-navy-600 hover:text-induct-navy-500">
                    Forgot password?
                  </a>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-induct-navy-600 hover:bg-induct-navy-700"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Signing in...
                  </div>
                ) : (
                  <>
                    <i className="fas fa-sign-in-alt mr-2"></i>
                    Sign In
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Demo Credentials */}
        <Card className="border-none shadow-lg bg-gray-100 dark:bg-gray-800">
          <CardContent className="pt-6">
            <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
              Demo Credentials
            </h3>
            <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
              <div><strong>Admin:</strong> admin@inductip.com / admin123</div>
              <div><strong>Employee:</strong> EMP001 / emp123</div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <Link href="/">
            <Button variant="ghost" className="text-induct-navy-600 hover:text-induct-navy-800">
              ← Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
