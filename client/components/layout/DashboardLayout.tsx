"use client";

import { useEffect } from "react";
import { DashboardHeader } from "./DashboardHeader";
import { DashboardSidebar } from "./DashboardSidebar";
import { ProtectedRoute } from "@/components/auth";
import { useUIStore } from "@/stores";
import { cn } from "@/lib/utils";

interface DashboardLayoutProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

export function DashboardLayout({ children, requireAdmin = false }: DashboardLayoutProps) {
  const { sidebarCollapsed, mobileMenuOpen, setMobileMenuOpen } = useUIStore();

  // Close mobile menu on route change
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [setMobileMenuOpen]);

  return (
    <ProtectedRoute requireAdmin={requireAdmin}>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900">
        {/* Mobile overlay */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 md:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Sidebar - Desktop */}
        <aside
          className={cn(
            "fixed left-0 top-0 z-50 hidden h-full transition-all duration-300 ease-in-out md:block",
            sidebarCollapsed ? "w-16" : "w-64"
          )}
        >
          <DashboardSidebar />
        </aside>

        {/* Sidebar - Mobile */}
        <aside
          className={cn(
            "fixed left-0 top-0 z-50 h-full w-64 transition-transform duration-300 ease-in-out md:hidden",
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <DashboardSidebar />
        </aside>

        {/* Main content */}
        <div
          className={cn(
            "transition-all duration-300 ease-in-out",
            sidebarCollapsed ? "md:pl-16" : "md:pl-64"
          )}
        >
          <DashboardHeader />
          <main className="p-4 md:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
