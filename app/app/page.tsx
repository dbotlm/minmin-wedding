"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthScreen } from "@/components/app/auth-screen";

const hashRoutes = new Set([
  "signup", "forgot", "email-code", "terms", "privacy", "dashboard", "tasks",
  "expenses", "guests", "gifts", "family", "settings",
]);

export default function LoginPage() {
  const router = useRouter();

  useEffect(() => {
    const requested = window.location.hash.replace(/^#\/?/, "").split("?")[0].toLowerCase();
    if (hashRoutes.has(requested)) router.replace(`/app/${requested}`);
  }, [router]);

  return <AuthScreen kind="login" />;
}
