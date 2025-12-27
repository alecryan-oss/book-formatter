import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Users, Calendar, Clock, Gift, TrendingUp,
  ClipboardCheck, LogOut, Home, UserPlus, Award, Cake
} from "lucide-react";
import EmployeeManagement from "@/components/hr/EmployeeManagement";
import LeaveManagement from "@/components/hr/LeaveManagement";
import AttendanceManagement from "@/components/hr/AttendanceManagement";
import PerksManagement from "@/components/hr/PerksManagement";
import PerformanceManagement from "@/components/hr/PerformanceManagement";
import HRScreeningManagement from "@/components/hr/HRScreeningManagement";
import BirthdayTracker from "@/components/hr/BirthdayTracker";

interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  pendingLeaves: number;
  todayAttendance: number;
  lateToday: number;
}

export default function HRAdminDashboard() {
  const [, setLocation] = useLocation();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<DashboardStats>({
    totalEmployees: 0,
    activeEmployees: 0,
    pendingLeaves: 0,
    todayAttendance: 0,
    lateToday: 0,
  });
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    const storedUser = localStorage.getItem("hrUser");
    if (!storedUser) {
      setLocation("/hr/login");
      return;
    }

    const userData = JSON.parse(storedUser);
    if (userData.role !== "admin" && userData.role !== "hr") {
      setLocation("/hr/employee");
      return;
    }

    setUser(userData);
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/hr/dashboard/stats");
      const data = await response.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("hrUser");
    setLocation("/hr/login");
  };

  if (!user) {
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
                <Users className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">HR Admin Portal</h1>
                <p className="text-sm text-gray-500">Welcome back, {user.username}</p>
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
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid grid-cols-4 lg:grid-cols-8 gap-2">
            <TabsTrigger value="overview">
              <Home className="h-4 w-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="employees">
              <Users className="h-4 w-4 mr-2" />
              Employees
            </TabsTrigger>
            <TabsTrigger value="leaves">
              <Calendar className="h-4 w-4 mr-2" />
              Leaves
            </TabsTrigger>
            <TabsTrigger value="attendance">
              <Clock className="h-4 w-4 mr-2" />
              Attendance
            </TabsTrigger>
            <TabsTrigger value="perks">
              <Gift className="h-4 w-4 mr-2" />
              Perks
            </TabsTrigger>
            <TabsTrigger value="performance">
              <TrendingUp className="h-4 w-4 mr-2" />
              Performance
            </TabsTrigger>
            <TabsTrigger value="screening">
              <ClipboardCheck className="h-4 w-4 mr-2" />
              Screening
            </TabsTrigger>
            <TabsTrigger value="birthdays">
              <Cake className="h-4 w-4 mr-2" />
              Birthdays
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalEmployees}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.activeEmployees} active employees
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Leaves</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.pendingLeaves}</div>
                  <p className="text-xs text-muted-foreground">
                    Require approval
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Today's Attendance</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.todayAttendance}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.lateToday} late arrivals
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Common HR tasks</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <Button
                    variant="outline"
                    className="h-20 flex flex-col items-center justify-center"
                    onClick={() => setActiveTab("employees")}
                  >
                    <UserPlus className="h-6 w-6 mb-2" />
                    Add Employee
                  </Button>
                  <Button
                    variant="outline"
                    className="h-20 flex flex-col items-center justify-center"
                    onClick={() => setActiveTab("leaves")}
                  >
                    <Calendar className="h-6 w-6 mb-2" />
                    Approve Leaves
                  </Button>
                  <Button
                    variant="outline"
                    className="h-20 flex flex-col items-center justify-center"
                    onClick={() => setActiveTab("attendance")}
                  >
                    <Clock className="h-6 w-6 mb-2" />
                    View Attendance
                  </Button>
                  <Button
                    variant="outline"
                    className="h-20 flex flex-col items-center justify-center"
                    onClick={() => setActiveTab("performance")}
                  >
                    <Award className="h-6 w-6 mb-2" />
                    Add Review
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Latest HR updates</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <div className="bg-blue-100 p-2 rounded">
                        <Users className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">System initialized</p>
                        <p className="text-xs text-gray-500">HR portal is ready to use</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Employees Tab */}
          <TabsContent value="employees">
            <EmployeeManagement />
          </TabsContent>

          {/* Leaves Tab */}
          <TabsContent value="leaves">
            <LeaveManagement isAdmin={true} />
          </TabsContent>

          {/* Attendance Tab */}
          <TabsContent value="attendance">
            <AttendanceManagement isAdmin={true} />
          </TabsContent>

          {/* Perks Tab */}
          <TabsContent value="perks">
            <PerksManagement />
          </TabsContent>

          {/* Performance Tab */}
          <TabsContent value="performance">
            <PerformanceManagement />
          </TabsContent>

          {/* Screening Tab */}
          <TabsContent value="screening">
            <HRScreeningManagement />
          </TabsContent>

          {/* Birthdays Tab */}
          <TabsContent value="birthdays">
            <BirthdayTracker />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
