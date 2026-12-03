import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import * as z from "zod";
import { Eye, EyeOff } from "lucide-react";
import { Link } from "react-router-dom";
const studentSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email format"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
    rollNo: z.string().min(1, "Roll number is required"),
    branch: z.string().min(1, "Branch is required"),
    year: z.string().min(1, "Year is required"),
    mobileNo: z.string().min(10, "Mobile number must be at least 10 characters"),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});
const facultySchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email format"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
    branch: z.string().min(1, "Branch is required"),
    mobileNo: z.string().min(10, "Mobile number must be at least 10 characters"),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});
const adminSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email format"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
    mobileNo: z.string().min(10, "Mobile number must be at least 10 characters"),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});
const branchOptions = [
    { value: "CSE", label: "Computer Science Engineering" },
    { value: "IT", label: "Information Technology" },
    { value: "ECE", label: "Electronics and Communication Engineering" },
    { value: "EEE", label: "Electrical and Electronics Engineering" },
    { value: "MECH", label: "Mechanical Engineering" },
    { value: "CIVIL", label: "Civil Engineering" }
];
const yearOptions = [
    { value: "1st Year", label: "1st Year" },
    { value: "2nd Year", label: "2nd Year" },
    { value: "3rd Year", label: "3rd Year" },
    { value: "4th Year", label: "4th Year" }
];
const SignupForm = () => {
    const navigate = useNavigate();
    const { register } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [role, setRole] = useState("student");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const studentForm = useForm({
        resolver: zodResolver(studentSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            confirmPassword: "",
            rollNo: "",
            branch: "CSE",
            year: "4th Year",
            mobileNo: "",
        },
    });
    const facultyForm = useForm({
        resolver: zodResolver(facultySchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            confirmPassword: "",
            branch: "CSE",
            mobileNo: "",
        },
    });
    const adminForm = useForm({
        resolver: zodResolver(adminSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            confirmPassword: "",
            mobileNo: "",
        },
    });
    const onSubmitStudent = async (values) => {
        setIsLoading(true);
        try {
            await register({
                name: values.name,
                email: values.email,
                password: values.password,
                role: "STUDENT",
                rollNumber: values.rollNo,
                branch: values.branch,
                graduationYear: values.year,
                phone: values.mobileNo
            });
            toast.success("Account created successfully!");
            navigate("/student/dashboard");
        }
        catch (error) {
            toast.error(error.message || "Failed to create account");
        }
        finally {
            setIsLoading(false);
        }
    };
    const onSubmitFaculty = async (values) => {
        setIsLoading(true);
        try {
            await register({
                name: values.name,
                email: values.email,
                password: values.password,
                role: "FACULTY",
                branch: values.branch,
                phone: values.mobileNo
            });
            toast.success("Faculty account created successfully!");
            navigate("/faculty/dashboard");
        }
        catch (error) {
            toast.error(error.message || "Failed to create faculty account");
        }
        finally {
            setIsLoading(false);
        }
    };
    const onSubmitAdmin = async (values) => {
        setIsLoading(true);
        try {
            await register({
                name: values.name,
                email: values.email,
                password: values.password,
                role: "ADMIN",
                phone: values.mobileNo
            });
            toast.success("Admin account created successfully!");
            navigate("/admin/dashboard");
        }
        catch (error) {
            toast.error(error.message || "Failed to create admin account");
        }
        finally {
            setIsLoading(false);
        }
    };
    return (<div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <Card className="w-full max-w-xl border-t-4 border-t-college-maroon shadow-lg">
        <CardHeader className="space-y-2 text-center">
          <CardTitle className="text-2xl font-bold text-college-gray">Create Account</CardTitle>
          <CardDescription>
            Fill in your details to create your MeriTrack account
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs defaultValue="student" onValueChange={(value) => setRole(value)} className="w-full mb-6">
            <TabsList className="grid grid-cols-3 w-full">
              <TabsTrigger value="student">Student</TabsTrigger>
              <TabsTrigger value="faculty">Faculty</TabsTrigger>
              <TabsTrigger value="admin">Admin</TabsTrigger>
            </TabsList>

            <TabsContent value="student">
              <Form {...studentForm}>
                <form onSubmit={studentForm.handleSubmit(onSubmitStudent)} className="space-y-4">
                  <FormField control={studentForm.control} name="name" render={({ field }) => (<FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter full name" {...field}/>
                        </FormControl>
                        <FormMessage />
                      </FormItem>)}/>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={studentForm.control} name="email" render={({ field }) => (<FormItem>
                          <FormLabel>College Email</FormLabel>
                          <FormControl>
                            <Input placeholder="student@vnrvjiet.in" {...field}/>
                          </FormControl>
                          <FormMessage />
                        </FormItem>)}/>

                    <FormField control={studentForm.control} name="rollNo" render={({ field }) => (<FormItem>
                          <FormLabel>Roll Number</FormLabel>
                          <FormControl>
                            <Input placeholder="21501A0501" {...field}/>
                          </FormControl>
                          <FormMessage />
                        </FormItem>)}/>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={studentForm.control} name="branch" render={({ field }) => (<FormItem>
                          <FormLabel>Branch</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select Branch"/>
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {branchOptions.map((opt) => (<SelectItem key={opt.value} value={opt.value}>
                                  {opt.label}
                                </SelectItem>))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>)}/>

                    <FormField control={studentForm.control} name="year" render={({ field }) => (<FormItem>
                          <FormLabel>Academic Year</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select Year"/>
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {yearOptions.map((opt) => (<SelectItem key={opt.value} value={opt.value}>
                                  {opt.label}
                                </SelectItem>))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>)}/>
                  </div>

                  <FormField control={studentForm.control} name="mobileNo" render={({ field }) => (<FormItem>
                        <FormLabel>Mobile Number</FormLabel>
                        <FormControl>
                          <Input placeholder="9876543210" {...field}/>
                        </FormControl>
                        <FormMessage />
                      </FormItem>)}/>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={studentForm.control} name="password" render={({ field }) => (<FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input type={showPassword ? "text" : "password"} {...field}/>
                              <button type="button" className="absolute right-3 top-3 text-gray-500" onClick={() => setShowPassword(!showPassword)}>
                                {showPassword ? <EyeOff size={16}/> : <Eye size={16}/>}
                              </button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>)}/>

                    <FormField control={studentForm.control} name="confirmPassword" render={({ field }) => (<FormItem>
                          <FormLabel>Confirm Password</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input type={showConfirmPassword ? "text" : "password"} {...field}/>
                              <button type="button" className="absolute right-3 top-3 text-gray-500" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                                {showConfirmPassword ? <EyeOff size={16}/> : <Eye size={16}/>}
                              </button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>)}/>
                  </div>

                  <Button type="submit" className="w-full h-11 bg-college-maroon hover:bg-college-darkmaroon text-white" disabled={isLoading}>
                    {isLoading ? "Creating Account..." : "Create Student Account"}
                  </Button>
                </form>
              </Form>
            </TabsContent>

            <TabsContent value="faculty">
              <Form {...facultyForm}>
                <form onSubmit={facultyForm.handleSubmit(onSubmitFaculty)} className="space-y-4">
                  <FormField control={facultyForm.control} name="name" render={({ field }) => (<FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Dr. Jane Doe" {...field}/>
                        </FormControl>
                        <FormMessage />
                      </FormItem>)}/>

                  <FormField control={facultyForm.control} name="email" render={({ field }) => (<FormItem>
                        <FormLabel>Faculty Email</FormLabel>
                        <FormControl>
                          <Input placeholder="faculty@vnrvjiet.in" {...field}/>
                        </FormControl>
                        <FormMessage />
                      </FormItem>)}/>

                  <FormField control={facultyForm.control} name="branch" render={({ field }) => (<FormItem>
                        <FormLabel>Department / Branch</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select Department"/>
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {branchOptions.map((opt) => (<SelectItem key={opt.value} value={opt.value}>
                                {opt.label}
                              </SelectItem>))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>)}/>

                  <FormField control={facultyForm.control} name="mobileNo" render={({ field }) => (<FormItem>
                        <FormLabel>Mobile Number</FormLabel>
                        <FormControl>
                          <Input placeholder="9876543210" {...field}/>
                        </FormControl>
                        <FormMessage />
                      </FormItem>)}/>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={facultyForm.control} name="password" render={({ field }) => (<FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input type="password" {...field}/>
                          </FormControl>
                          <FormMessage />
                        </FormItem>)}/>

                    <FormField control={facultyForm.control} name="confirmPassword" render={({ field }) => (<FormItem>
                          <FormLabel>Confirm Password</FormLabel>
                          <FormControl>
                            <Input type="password" {...field}/>
                          </FormControl>
                          <FormMessage />
                        </FormItem>)}/>
                  </div>

                  <Button type="submit" className="w-full h-11 bg-college-maroon hover:bg-college-darkmaroon text-white" disabled={isLoading}>
                    {isLoading ? "Creating Account..." : "Create Faculty Account"}
                  </Button>
                </form>
              </Form>
            </TabsContent>

            <TabsContent value="admin">
              <Form {...adminForm}>
                <form onSubmit={adminForm.handleSubmit(onSubmitAdmin)} className="space-y-4">
                  <FormField control={adminForm.control} name="name" render={({ field }) => (<FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Admin User" {...field}/>
                        </FormControl>
                        <FormMessage />
                      </FormItem>)}/>

                  <FormField control={adminForm.control} name="email" render={({ field }) => (<FormItem>
                        <FormLabel>Admin Email</FormLabel>
                        <FormControl>
                          <Input placeholder="admin@vnrvjiet.in" {...field}/>
                        </FormControl>
                        <FormMessage />
                      </FormItem>)}/>

                  <FormField control={adminForm.control} name="mobileNo" render={({ field }) => (<FormItem>
                        <FormLabel>Mobile Number</FormLabel>
                        <FormControl>
                          <Input placeholder="9876543210" {...field}/>
                        </FormControl>
                        <FormMessage />
                      </FormItem>)}/>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={adminForm.control} name="password" render={({ field }) => (<FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input type="password" {...field}/>
                          </FormControl>
                          <FormMessage />
                        </FormItem>)}/>

                    <FormField control={adminForm.control} name="confirmPassword" render={({ field }) => (<FormItem>
                          <FormLabel>Confirm Password</FormLabel>
                          <FormControl>
                            <Input type="password" {...field}/>
                          </FormControl>
                          <FormMessage />
                        </FormItem>)}/>
                  </div>

                  <Button type="submit" className="w-full h-11 bg-college-maroon hover:bg-college-darkmaroon text-white" disabled={isLoading}>
                    {isLoading ? "Creating Account..." : "Create Admin Account"}
                  </Button>
                </form>
              </Form>
            </TabsContent>
          </Tabs>
        </CardContent>

        <CardFooter className="flex justify-center pb-6 pt-2">
          <p className="text-center text-sm">
            Already have an account?{" "}
            <Link to="/login" className="text-college-maroon hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>);
};
export default SignupForm;
