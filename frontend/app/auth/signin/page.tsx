"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { api } from "@/lib/api";

export default function SignInPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await api.signIn(formData);

      if (response.success && response.data) {
        // Store user data in localStorage
        localStorage.setItem("user", JSON.stringify(response.data.user));
        localStorage.setItem("token", response.data.token);

        // Check if user must change password
        if (response.data.user.mustChangePassword) {
          router.push("/auth/change-password");
          return;
        }

        // Redirect based on role
        if (response.data.user.role === "ADMIN") {
          router.push("/admin");
        } else {
          router.push("/employee");
        }
      } else {
        const message = response.error?.message || "sign in failed";
        setError(message);

        // if backend indicates email is not verified, guide user to otp verification page
        if (
          message.toLowerCase().includes("verify your email") ||
          response.error?.code === "FORBIDDEN"
        ) {
          router.push(`/auth/verify?email=${encodeURIComponent(formData.email)}`);
        }
      }
    } catch (err: any) {
      const message = err.message || "an error occurred";
      setError(message);

      if (message.toLowerCase().includes("verify your email")) {
        router.push(`/auth/verify?email=${encodeURIComponent(formData.email)}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-black p-4">
      <Card className="w-full max-w-md border-gray-800 bg-gray-900">
        <CardHeader>
          <CardTitle className="text-2xl text-white">sign in</CardTitle>
          <CardDescription className="text-gray-400">
            enter your credentials to access your account
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <div className="rounded-md bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email" className="text-white">
                email
              </Label>
              <Input
                id="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
                placeholder="john@example.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-white">
                password
              </Label>
              <Input
                id="password"
                type="password"
                required
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
                placeholder="••••••••"
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4 my-4">
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-black hover:bg-gray-200"
            >
              {loading ? "signing in..." : "sign in"}
            </Button>
            <p className="text-sm text-gray-400 text-center">
              Contact your HR administrator for account access
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

