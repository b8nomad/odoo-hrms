"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";

export default function EmployeePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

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

    // Redirect if admin
    if (parsedUser.role === "ADMIN") {
      router.push("/admin");
      return;
    }

    setUser(parsedUser);
    setLoading(false);
  }, [router]);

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

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <p className="text-white">loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">employee dashboard</h1>
          <Button
            onClick={handleLogout}
            variant="outline"
            className="border-gray-700 text-white hover:bg-gray-800"
          >
            logout
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="border-gray-800 bg-gray-900">
            <CardHeader>
              <CardTitle className="text-white">profile</CardTitle>
              <CardDescription className="text-gray-400">
                view and edit your profile
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-300">
                {user?.employee?.firstName} {user?.employee?.lastName}
              </p>
              <p className="text-sm text-gray-400">{user?.email}</p>
            </CardContent>
          </Card>

          <Card className="border-gray-800 bg-gray-900">
            <CardHeader>
              <CardTitle className="text-white">attendance</CardTitle>
              <CardDescription className="text-gray-400">
                view your attendance records
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-300">coming soon</p>
            </CardContent>
          </Card>

          <Card className="border-gray-800 bg-gray-900">
            <CardHeader>
              <CardTitle className="text-white">leave requests</CardTitle>
              <CardDescription className="text-gray-400">
                manage your leave requests
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-300">coming soon</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

