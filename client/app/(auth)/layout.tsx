import Link from "next/link";
import { Suspense } from "react";
import { GuestOnlyRoute } from "@/components/auth";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-linear-to-br from-zinc-50 to-zinc-100 dark:from-zinc-950 dark:to-zinc-900">
      {/* Header */}
      <header className="w-full py-4 px-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-linear-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">L</span>
          </div>
          <span className="font-semibold text-xl text-zinc-900 dark:text-zinc-50">
            LumiTab
          </span>
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-6">
        <Suspense fallback={null}>
          <GuestOnlyRoute>{children}</GuestOnlyRoute>
        </Suspense>
      </main>

      {/* Footer */}
      <footer className="w-full py-4 px-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
        <p>&copy; {new Date().getFullYear()} LumiTab. All rights reserved.</p>
      </footer>
    </div>
  );
}
