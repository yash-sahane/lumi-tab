import Link from "next/link";
import { ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="mx-auto max-w-md">
        <div className="mb-8 text-8xl font-bold text-violet-600">404</div>
        <h1 className="mb-3 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Page Not Found
        </h1>
        <p className="mb-8 text-zinc-600 dark:text-zinc-400">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/">
            <Button className="gap-2">
              <Home className="h-4 w-4" />
              Go Home
            </Button>
          </Link>
          <Link href="/templates">
            <Button variant="outline" className="gap-2">
              Browse Templates
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
