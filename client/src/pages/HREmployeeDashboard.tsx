import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  User, Calendar, Clock, Gift, LogOut, Home, CheckCircle, XCircle
} from "lucide-react";
import LeaveManagement from "@/components/hr/LeaveManagement";
import AttendanceManagement from "@/components/hr/AttendanceManagement";

interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  position: string;
  department: string;
  hireDate: string;
}

export default function HREmployeeDashboard() {
  const [, setLocation] = useLocation();
  const [user, setUser] = useState<any>(null);
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [perks, setPerks] = useState<any[]>([]);
  const [todayAttendance, setTodayAttendance] = useState<any>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("hrUser");
    if (!storedUser) {
      setLocation("/hr/login");
      return;
    }

    const userData = JSON.parse(storedUser);
    setUser(userData);
    fetchEmployeeData(userData.id);
  }, []);

  const fetchEmployeeData = async (userId: number) => {
    try {
      // Fetch employee profile
      const empResponse = await fetch(`/api/hr/employees`);
      const empData = await empResponse.json();

      if (empData.success && empData.employees) {
        const myProfile = empData.employees.find((e: any) => e.user?.id === userId);
        if (myProfile) {
          setEmployee(myProfile.employee);

          // Fetch perks
          const perksResponse = await fetch(`/api/hr/employee-perks/${myProfile.employee.id}`);
          const perksData = await perksResponse.json();
          if (perksData.success) {
            setPerks(perksData.perks);
          }

          // Check today's attendance
          const today = new Date().toISOString().split('T')[0];
          const attResponse = await fetch(`/api/hr/attendance`);
          const attData = await attResponse.json();
          if (attData.success && attData.attendance) {
            const myTodayAtt = attData.attendance.find(
              (a: any) => a.attendance.employeeId === myProfile.employee.id && a.attendance.date === today
            );
            setTodayAttendance(myTodayAtt?.attendance);
          }
        }
      }
    } catch (error) {
      console.error("Failed to fetch employee data:", error);
    }
  };

  const handleCheckIn = async () => {
    if (!employee) return;

    try {
      const response = await fetch("/api/hr/attendance/check-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId: employee.id }),
      });

      const data = await response.json();
      if (data.success) {
        setTodayAttendance(data.attendance);
        alert("Check-in successful!");
      } else {
        alert(data.error || "Check-in failed");
      }
    } catch (error) {
      alert("An error occurred during check-in");
    }
  };

  const handleCheckOut = async () => {
    if (!employee) return;

    try {
      const response = await fetch("/api/hr/attendance/check-out", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId: employee.id }),
      });

      const data = await response.json();
      if (data.success) {
        setTodayAttendance(data.attendance);
        alert("Check-out successful!");
      } else {
        alert(data.error || "Check-out failed");
      }
    } catch (error) {
      alert("An error occurred during check-out");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("hrUser");
    setLocation("/hr/login");
  };

  if (!user || !employee) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="bg-indigo-600 p-2 rounded-lg">
                <User className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Employee Portal</h1>
                <p className="text-sm text-gray-500">Welcome, {employee.firstName} {employee.lastName}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={() => setLocation("/")}>
                <Home className="h-4 w-4 mr-2" />
                Home
              </Button>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            <TabsTrigger value="leaves">My Leaves</TabsTrigger>
            <TabsTrigger value="perks">My Perks</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Profile Card */}
              <Card>
                <CardHeader>
                  <CardTitle>My Profile</CardTitle>
                  <CardDescription>Your employee information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Full Name</p>
                    <p className="text-base">{employee.firstName} {employee.lastName}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Email</p>
                    <p className="text-base">{employee.email}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Phone</p>
                    <p className="text-base">{employee.phone || "Not provided"}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Hire Date</p>
                    <p className="text-base">{new Date(employee.hireDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Status</p>
                    <p className="text-base capitalize">{employee.status}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Attendance Card */}
              <Card>
                <CardHeader>
                  <CardTitle>Today's Attendance</CardTitle>
                  <CardDescription>Check in/out for today</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {todayAttendance ? (
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <div>
                          <p className="text-sm font-medium">Checked In</p>
                          <p className="text-xs text-gray-500">
                            {new Date(todayAttendance.checkIn).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                      {todayAttendance.isLate && (
                        <div className="bg-yellow-50 p-2 rounded border border-yellow-200">
                          <p className="text-xs text-yellow-800">
                            Late by {todayAttendance.lateMinutes} minutes
                          </p>
                        </div>
                      )}
                      {todayAttendance.checkOut ? (
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="h-5 w-5 text-blue-500" />
                          <div>
                            <p className="text-sm font-medium">Checked Out</p>
                            <p className="text-xs text-gray-500">
                              {new Date(todayAttendance.checkOut).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <Button onClick={handleCheckOut} className="w-full">
                          <Clock className="h-4 w-4 mr-2" />
                          Check Out
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2 text-gray-500">
                        <XCircle className="h-5 w-5" />
                        <p className="text-sm">Not checked in today</p>
                      </div>
                      <Button onClick={handleCheckIn} className="w-full">
                        <Clock className="h-4 w-4 mr-2" />
                        Check In
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* My Perks */}
            <Card>
              <CardHeader>
                <CardTitle>My Benefits & Perks</CardTitle>
                <CardDescription>Benefits assigned to you</CardDescription>
              </CardHeader>
              <CardContent>
                {perks.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {perks.map((perkItem: any) => (
                      <div
                        key={perkItem.employeePerk.id}
                        className="flex items-start space-x-3 p-3 border rounded-lg"
                      >
                        <Gift className="h-5 w-5 text-indigo-600 mt-0.5" />
                        <div>
                          <p className="font-medium">{perkItem.perk.name}</p>
                          <p className="text-sm text-gray-500">{perkItem.perk.description}</p>
                          {perkItem.perk.value && (
                            <p className="text-sm font-medium text-indigo-600 mt-1">
                              Value: ${perkItem.perk.value}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-gray-500 py-4">No perks assigned yet</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Attendance Tab */}
          <TabsContent value="attendance">
            <AttendanceManagement isAdmin={false} employeeId={employee.id} />
          </TabsContent>

          {/* Leaves Tab */}
          <TabsContent value="leaves">
            <LeaveManagement isAdmin={false} employeeId={employee.id} />
          </TabsContent>

          {/* Perks Tab */}
          <TabsContent value="perks">
            <Card>
              <CardHeader>
                <CardTitle>My Benefits & Perks</CardTitle>
                <CardDescription>All benefits and perks assigned to you</CardDescription>
              </CardHeader>
              <CardContent>
                {perks.length > 0 ? (
                  <div className="space-y-4">
                    {perks.map((perkItem: any) => (
                      <div
                        key={perkItem.employeePerk.id}
                        className="flex items-start space-x-4 p-4 border rounded-lg hover:bg-gray-50"
                      >
                        <div className="bg-indigo-100 p-3 rounded-lg">
                          <Gift className="h-6 w-6 text-indigo-600" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{perkItem.perk.name}</h3>
                          <p className="text-gray-600 mt-1">{perkItem.perk.description}</p>
                          <div className="mt-2 flex items-center space-x-4 text-sm">
                            {perkItem.perk.type && (
                              <span className="text-gray-500">
                                Type: <span className="font-medium capitalize">{perkItem.perk.type}</span>
                              </span>
                            )}
                            {perkItem.perk.value && (
                              <span className="text-indigo-600 font-semibold">
                                Value: ${perkItem.perk.value}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-400 mt-2">
                            Assigned on: {new Date(perkItem.employeePerk.assignedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Gift className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No perks assigned yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
