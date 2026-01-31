"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/stores";

interface GuestOnlyRouteProps {
  children: React.ReactNode;
}

/**
 * Redirects authenticated users to dashboard
 * Use this for login/signup pages
 */
export function GuestOnlyRoute({ children }: GuestOnlyRouteProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, isInitialized, initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (isInitialized && isAuthenticated) {
      const returnUrl = searchParams.get("returnUrl") || "/dashboard";
      router.replace(decodeURIComponent(returnUrl));
    }
  }, [isAuthenticated, isInitialized, router, searchParams]);

  // Don't render auth pages if already authenticated
  if (isInitialized && isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
