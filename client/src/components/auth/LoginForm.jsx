import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { HelpCircle, AlertTriangle } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
const formSchema = z.object({
    email: z.string().email("Please enter a valid email address"),
    password: z.string().min(1, "Password is required")
});
const LoginForm = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [role, setRole] = useState("student");
    const [authError, setAuthError] = useState(null);
    const form = useForm({
        resolver: zodResolver(formSchema),
        defaultValues: {
            email: "",
            password: ""
        }
    });
    const onSubmit = async (data) => {
        setIsSubmitting(true);
        setAuthError(null);
        try {
            const userProfile = await login(data.email, data.password);
            toast.success("Login successful!");
            const targetRole = userProfile?.role || role;
            switch (targetRole.toLowerCase()) {
                case "student":
                    navigate("/student/dashboard");
                    break;
                case "faculty":
                    navigate("/faculty/dashboard");
                    break;
                case "admin":
                    navigate("/admin/dashboard");
                    break;
                default:
                    navigate("/");
            }
        }
        catch (error) {
            console.error("Login error:", error);
            const errorMessage = error.response?.data?.message || error.message || "Failed to login. Please check your credentials.";
            setAuthError(errorMessage);
            toast.error(errorMessage);
        }
        finally {
            setIsSubmitting(false);
        }
    };
    const getEmailPlaceholder = () => {
        switch (role) {
            case "student":
                return "e.g., student@vnrvjiet.in";
            case "faculty":
                return "e.g., faculty@vnrvjiet.in";
            case "admin":
                return "admin@vnrvjiet.in";
            default:
                return "Enter your email";
        }
    };
    const getSampleEmails = () => {
        switch (role) {
            case "student":
                return ["student@vnrvjiet.in", "21501A0501@vnrvjiet.in"];
            case "faculty":
                return ["faculty@vnrvjiet.in", "professor@vnrvjiet.in"];
            case "admin":
                return ["admin@vnrvjiet.in"];
            default:
                return [];
        }
    };
    return (<div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <Card className="w-full max-w-md border-t-4 border-t-college-maroon shadow-md">
        <CardHeader className="space-y-1 text-center pb-4">
          <div className="flex justify-center items-center mb-2">
            <h1 className="text-2xl font-bold text-college-maroon">MeriTrack</h1>
          </div>
          <CardTitle className="text-2xl font-bold">Sign In</CardTitle>
          <CardDescription>
            Enter your credentials to access your account
          </CardDescription>
        </CardHeader>

        <CardContent>
          {authError && (<Alert variant="destructive" className="mb-6">
              <AlertTriangle className="h-4 w-4"/>
              <AlertTitle>Authentication Error</AlertTitle>
              <AlertDescription className="text-sm">
                {authError}
              </AlertDescription>
            </Alert>)}

          <Tabs defaultValue="student" onValueChange={(value) => setRole(value)} className="w-full mb-6">
            <TabsList className="grid grid-cols-3 w-full">
              <TabsTrigger value="student">Student</TabsTrigger>
              <TabsTrigger value="faculty">Faculty</TabsTrigger>
              <TabsTrigger value="admin">Admin</TabsTrigger>
            </TabsList>
          </Tabs>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="email">College Email</Label>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Link to="/sample-emails" className="text-sm text-gray-500 flex items-center">
                          <HelpCircle className="h-4 w-4 mr-1"/>
                          <span>Valid Email Formats</span>
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Click to see valid email formats</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <FormField control={form.control} name="email" render={({ field }) => (<FormItem>
                      <FormControl>
                        <Input id="email" placeholder={getEmailPlaceholder()} type="email" {...field} className="h-12"/>
                      </FormControl>
                      <FormMessage />
                    </FormItem>)}/>
                <div className="text-xs text-gray-500 mt-1">
                  <span>Sample email{getSampleEmails().length > 1 ? "s" : ""}: </span>
                  {getSampleEmails().map((email, index) => (<span key={email} className="font-mono">
                      {email}{index < getSampleEmails().length - 1 ? ", " : ""}
                    </span>))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                </div>
                <FormField control={form.control} name="password" render={({ field }) => (<FormItem>
                      <FormControl>
                        <Input id="password" placeholder="Enter your password" type="password" {...field} className="h-12"/>
                      </FormControl>
                      <FormMessage />
                    </FormItem>)}/>
              </div>

              <Button type="submit" className="w-full h-12 bg-college-maroon hover:bg-college-darkmaroon text-white" disabled={isSubmitting}>
                {isSubmitting ? "Signing In..." : "Sign In"}
              </Button>
            </form>
          </Form>
        </CardContent>

        <CardFooter className="flex justify-center pb-6 pt-2">
          <p className="text-center text-sm">
            Don't have an account?{" "}
            <Link to="/signup" className="text-college-maroon hover:underline font-medium">
              Sign up
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>);
};
export default LoginForm;
