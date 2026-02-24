import Link from "next/link";

export default function PortfolioNotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-zinc-950 px-4">
      <div className="text-center max-w-md">
        <div className="text-6xl font-bold text-zinc-200 dark:text-zinc-800 mb-4">
          404
        </div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
          Portfolio Not Found
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 mb-8">
          This portfolio page doesn&apos;t exist or has been unpublished.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors"
        >
          Go to LumiTab
        </Link>
      </div>
    </div>
  );
}
