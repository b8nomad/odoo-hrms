"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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

export default function VerifyOtpPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") || "";

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(
    initialEmail
      ? `we sent a verification code to ${initialEmail}. enter it below to verify your account.`
      : "enter your email and the verification code that was sent to you."
  );

  useEffect(() => {
    // keep local state in sync if query param changes
    if (initialEmail && initialEmail !== email) {
      setEmail(initialEmail);
    }
  }, [initialEmail, email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      const response = await api.verifyOtp({ email, otp });

      if (response.success) {
        router.push("/auth/signin");
      } else {
        setError(response.error?.message || "verification failed");
      }
    } catch (err: any) {
      setError(err.message || "an error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    setInfo(null);

    if (!email) {
      setError("please enter your email to resend the code");
      return;
    }

    setResending(true);
    try {
      const response = await api.resendOtp(email);
      if (response.success) {
        setInfo(
          "a new verification code has been sent to your email address if it exists in our system."
        );
      } else {
        setError(response.error?.message || "could not resend verification code");
      }
    } catch (err: any) {
      setError(err.message || "an error occurred while resending the code");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-black p-4">
      <Card className="w-full max-w-md border-gray-800 bg-gray-900">
        <CardHeader>
          <CardTitle className="text-2xl text-white">verify email</CardTitle>
          <CardDescription className="text-gray-400">
            complete your registration by confirming the code sent to your email
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <div className="rounded-md bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-400">
                {error}
              </div>
            )}
            {info && !error && (
              <div className="rounded-md bg-emerald-500/10 border border-emerald-500/20 p-3 text-sm text-emerald-300">
                {info}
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
                placeholder="john@example.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="otp" className="text-white">
                verification code
              </Label>
              <Input
                id="otp"
                type="text"
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 tracking-[0.35em]"
                placeholder="123456"
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4 my-4">
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-black hover:bg-gray-200"
            >
              {loading ? "verifying..." : "verify email"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={resending}
              onClick={handleResend}
              className="w-full border-gray-700 text-white hover:bg-gray-800"
            >
              {resending ? "resending code..." : "resend code"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
