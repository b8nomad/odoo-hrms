"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { api } from "@/lib/api";

export default function CreateEmployeePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    employeeCode: string;
    password: string;
  } | null>(null);
  const [formData, setFormData] = useState({
    email: "",
    role: "EMPLOYEE" as "ADMIN" | "EMPLOYEE",
    firstName: "",
    lastName: "",
    phone: "",
    jobTitle: "",
    department: "",
    joinDate: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const response = await api.createEmployee(formData);

      if (response.success && response.data) {
        setSuccess({
          employeeCode: response.data.employeeCode,
          password: response.data.temporaryPassword,
        });
        // Reset form
        setFormData({
          email: "",
          role: "EMPLOYEE",
          firstName: "",
          lastName: "",
          phone: "",
          jobTitle: "",
          department: "",
          joinDate: "",
        });
      } else {
        setError(response.error?.message || "Failed to create employee");
      }
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-black p-4">
      <Card className="w-full max-w-2xl border-gray-800 bg-gray-900">
        <CardHeader>
          <CardTitle className="text-2xl text-white">
            Create New Employee
          </CardTitle>
          <CardDescription className="text-gray-400">
            Add a new employee to the system. Login credentials will be auto-generated and emailed.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <div className="rounded-md bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-400">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-md bg-green-500/10 border border-green-500/20 p-4 space-y-2">
                <p className="text-sm text-green-400 font-medium">
                  Employee created successfully!
                </p>
                <div className="space-y-1 text-sm text-gray-300">
                  <p>
                    <span className="font-semibold">Employee ID:</span>{" "}
                    <span className="font-mono">{success.employeeCode}</span>
                  </p>
                  <p>
                    <span className="font-semibold">Temporary Password:</span>{" "}
                    <span className="font-mono">{success.password}</span>
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    Credentials have been sent to the employee's email. They must
                    change their password on first login.
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName" className="text-white">
                  First Name *
                </Label>
                <Input
                  id="firstName"
                  type="text"
                  required
                  value={formData.firstName}
                  onChange={(e) =>
                    setFormData({ ...formData, firstName: e.target.value })
                  }
                  className="bg-gray-800 border-gray-700 text-white"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="lastName" className="text-white">
                  Last Name *
                </Label>
                <Input
                  id="lastName"
                  type="text"
                  required
                  value={formData.lastName}
                  onChange={(e) =>
                    setFormData({ ...formData, lastName: e.target.value })
                  }
                  className="bg-gray-800 border-gray-700 text-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-white">
                Email *
              </Label>
              <Input
                id="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="bg-gray-800 border-gray-700 text-white"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-white">
                Phone
              </Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="bg-gray-800 border-gray-700 text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="jobTitle" className="text-white">
                  Job Title *
                </Label>
                <Input
                  id="jobTitle"
                  type="text"
                  required
                  value={formData.jobTitle}
                  onChange={(e) =>
                    setFormData({ ...formData, jobTitle: e.target.value })
                  }
                  className="bg-gray-800 border-gray-700 text-white"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="department" className="text-white">
                  Department *
                </Label>
                <Input
                  id="department"
                  type="text"
                  required
                  value={formData.department}
                  onChange={(e) =>
                    setFormData({ ...formData, department: e.target.value })
                  }
                  className="bg-gray-800 border-gray-700 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="joinDate" className="text-white">
                  Join Date *
                </Label>
                <Input
                  id="joinDate"
                  type="date"
                  required
                  value={formData.joinDate}
                  onChange={(e) =>
                    setFormData({ ...formData, joinDate: e.target.value })
                  }
                  className="bg-gray-800 border-gray-700 text-white"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role" className="text-white">
                  Role *
                </Label>
                <select
                  id="role"
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      role: e.target.value as "ADMIN" | "EMPLOYEE",
                    })
                  }
                  className="flex h-10 w-full rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="EMPLOYEE">Employee</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white"
            >
              {loading ? "Creating..." : "Create Employee"}
            </Button>
          </CardContent>
        </form>
      </Card>
    </div>
  );
}
