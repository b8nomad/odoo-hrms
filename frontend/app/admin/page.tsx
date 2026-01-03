"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("employees");
  const [searchQuery, setSearchQuery] = useState("");
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [checkInTime, setCheckInTime] = useState<string | null>(null);
  const [employees, setEmployees] = useState<any[]>([]);

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem("user");
    if (!userData) {
      router.push("/auth/signin");
      return;
    }

    const parsedUser = JSON.parse(userData);
    
    // Check if must change password
    if (parsedUser.mustChangePassword) {
      router.push("/auth/change-password");
      return;
    }

    // Redirect if employee
    if (parsedUser.role === "EMPLOYEE") {
      router.push("/employee");
      return;
    }

    setUser(parsedUser);
    fetchEmployees();
  }, [router]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await api.getEmployees();
      
      if (response.success && response.data) {
        setEmployees(response.data);
      }
    } catch (error) {
      console.error("Error fetching employees:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.signOut();
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      router.push("/auth/signin");
    } catch (error) {
      console.error("logout error:", error);
    }
  };

  const handleCheckIn = () => {
    const now = new Date();
    setCheckInTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    setIsCheckedIn(true);
  };

  const handleCheckOut = () => {
    setIsCheckedIn(false);
    setCheckInTime(null);
  };

  const handleMyProfile = () => {
    // Navigate to profile page
    router.push("/admin/profile");
  };

  const filteredEmployees = employees.filter((emp) =>
    emp.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "present":
        return "bg-green-500";
      case "leave":
        return "bg-blue-400";
      case "absent":
        return "bg-yellow-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusIcon = (status: string) => {
    if (status === "leave") {
      return "✈️";
    }
    return null;
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <p className="text-white">loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-4">
        {/* Header with Logo and User Profile */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-4">
            <div className="text-2xl font-bold">COMPANY LOGO</div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Check In/Out System */}
            <div className="flex flex-col items-end space-y-2 border-r border-gray-700 pr-4">
              {checkInTime && (
                <p className="text-xs text-gray-400">Since {checkInTime}</p>
              )}
              {!isCheckedIn ? (
                <Button
                  onClick={handleCheckIn}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2"
                >
                  Check IN →
                </Button>
              ) : (
                <Button
                  onClick={handleCheckOut}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2"
                >
                  Check Out →
                </Button>
              )}
            </div>

            {/* User Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger className="focus:outline-none">
                <div className="flex items-center space-x-2 cursor-pointer">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center">
                      <span className="text-lg">👤</span>
                    </div>
                    <div
                      className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${
                        isCheckedIn ? "bg-green-500" : "bg-red-500"
                      }`}
                    />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-white">
                      {user?.employee?.firstName} {user?.employee?.lastName}
                    </p>
                  </div>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-gray-800 border-gray-700">
                <DropdownMenuItem
                  onClick={handleMyProfile}
                  className="text-white cursor-pointer hover:bg-gray-700"
                >
                  My Profile
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-white cursor-pointer hover:bg-gray-700"
                >
                  Log Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center space-x-1 mb-6 border-b border-gray-800">
          <button
            onClick={() => setActiveTab("employees")}
            className={`px-4 py-2 ${
              activeTab === "employees"
                ? "bg-blue-600 text-white"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            Employees
          </button>
          <button
            onClick={() => setActiveTab("attendance")}
            className={`px-4 py-2 ${
              activeTab === "attendance"
                ? "bg-blue-600 text-white"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            Attendance
          </button>
          <button
            onClick={() => setActiveTab("timeoff")}
            className={`px-4 py-2 ${
              activeTab === "timeoff"
                ? "bg-blue-600 text-white"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            Time Off
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`px-4 py-2 ${
              activeTab === "settings"
                ? "bg-blue-600 text-white"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            Settings
          </button>
        </div>

        {/* Employees Tab Content */}
        {activeTab === "employees" && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <Button
                onClick={() => router.push("/admin/create-employee")}
                className="bg-pink-600 hover:bg-pink-700 text-white px-6 py-2 font-semibold"
              >
                + NEW
              </Button>
              
              <Input
                type="search"
                placeholder="Search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="max-w-md bg-gray-800 border-gray-700 text-white"
              />
            </div>

            {/* Employee Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredEmployees.map((employee) => (
                <Card
                  key={employee.id}
                  className="border-gray-800 bg-gray-900 cursor-pointer hover:border-gray-600 transition-all"
                  onClick={() => router.push(`/admin/employee/${employee.id}`)}
                >
                  <CardContent className="p-4">
                    <div className="relative">
                      {/* Status Indicator */}
                      <div className="absolute top-0 right-0">
                        {getStatusIcon(employee.status) ? (
                          <span className="text-2xl">{getStatusIcon(employee.status)}</span>
                        ) : (
                          <div
                            className={`w-3 h-3 rounded-full ${getStatusColor(
                              employee.status
                            )}`}
                          />
                        )}
                      </div>

                      <div className="flex flex-col items-center space-y-3">
                        {/* Avatar */}
                        <div className="w-20 h-20 rounded-full bg-gray-700 flex items-center justify-center">
                          <span className="text-3xl">👤</span>
                        </div>

                        {/* Employee Name */}
                        <div className="text-center">
                          <p className="text-white font-medium">{employee.name}</p>
                          <p className="text-gray-400 text-sm">{employee.jobTitle}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              {filteredEmployees.length === 0 && (
                <div className="col-span-3 text-center py-12">
                  <p className="text-gray-400">No employees found</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Attendance Tab Content */}
        {activeTab === "attendance" && (
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Attendance Records</h2>
            <p className="text-gray-400">
              View and manage attendance records for all employees.
            </p>
            <div className="mt-4">
              <p className="text-sm text-gray-500">Coming soon...</p>
            </div>
          </div>
        )}

        {/* Time Off Tab Content */}
        {activeTab === "timeoff" && (
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Time Off Requests</h2>
            <p className="text-gray-400">
              Review and approve employee time off requests.
            </p>
            <div className="mt-4">
              <p className="text-sm text-gray-500">Coming soon...</p>
            </div>
          </div>
        )}

        {/* Settings Tab Content */}
        {activeTab === "settings" && (
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Settings</h2>
            <p className="text-gray-400">Configure system settings and preferences.</p>
            <div className="mt-4">
              <p className="text-sm text-gray-500">Coming soon...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

