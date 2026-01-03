"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem("user");
    if (userData) {
      const user = JSON.parse(userData);
      // Redirect based on role
      if (user.role === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/employee");
      }
    } else {
      // Redirect to sign in if not logged in
      router.push("/auth/signin");
    }
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-black">
      <p className="text-white">loading...</p>
    </div>
  );
}
