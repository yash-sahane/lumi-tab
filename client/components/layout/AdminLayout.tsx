"use client";

import { useEffect } from "react";
import { DashboardHeader } from "./DashboardHeader";
import { AdminSidebar } from "./AdminSidebar";
import { ProtectedRoute } from "@/components/auth";
import { useUIStore } from "@/stores";
import { cn } from "@/lib/utils";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const { sidebarCollapsed, mobileMenuOpen, setMobileMenuOpen } = useUIStore();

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
    <ProtectedRoute requireAdmin>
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
            sidebarCollapsed ? "w-16" : "w-64",
          )}
        >
          <AdminSidebar />
        </aside>

        {/* Sidebar - Mobile */}
        <aside
          className={cn(
            "fixed left-0 top-0 z-50 h-full w-64 transition-transform duration-300 ease-in-out md:hidden",
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <AdminSidebar />
        </aside>

        {/* Main content */}
        <div
          className={cn(
            "transition-all duration-300 ease-in-out",
            sidebarCollapsed ? "md:ml-16" : "md:ml-64",
          )}
        >
          <DashboardHeader />

          {/* Admin badge bar */}
          <div className="border-b bg-red-50 px-4 py-1.5 text-center text-xs font-medium text-red-700 dark:bg-red-950 dark:text-red-300">
            Admin Panel
          </div>

          <main className="p-4 md:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
