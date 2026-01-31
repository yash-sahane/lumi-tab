import Link from "next/link";
import { ArrowRight, Zap, Palette, BarChart3, Shield, Smartphone, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PublicLayout } from "@/components/layout";

export default function Home() {
  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white to-zinc-50 dark:from-zinc-950 dark:to-zinc-900">
        <div className="container mx-auto px-4 py-20 md:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-200 dark:border-violet-900 bg-violet-50 dark:bg-violet-950 px-4 py-2 text-sm text-violet-700 dark:text-violet-300">
              <Zap className="h-4 w-4" />
              <span>Smart NFC & QR Portfolio Cards</span>
            </div>
            <h1 className="mb-6 text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 md:text-6xl lg:text-7xl">
              Share Your Story with a{" "}
              <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                Single Tap
              </span>
            </h1>
            <p className="mb-8 text-lg text-zinc-600 dark:text-zinc-400 md:text-xl">
              Create stunning digital portfolios linked to NFC and QR cards. Update anytime,
              share instantly, and make lasting impressions.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Link href="/signup">
                <Button size="lg" className="gap-2">
                  Get Started Free <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/templates">
                <Button size="lg" variant="outline">
                  View Templates
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-zinc-950">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 md:text-4xl mb-4">
              Everything You Need to Stand Out
            </h2>
            <p className="text-lg text-zinc-600 dark:text-zinc-400">
              Professional features designed for modern networking
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            <FeatureCard
              icon={<Smartphone className="h-6 w-6" />}
              title="NFC & QR Integration"
              description="Smart cards with both NFC and QR codes for maximum compatibility. One tap on mobile, one scan everywhere else."
            />
            <FeatureCard
              icon={<Palette className="h-6 w-6" />}
              title="Beautiful Templates"
              description="Choose from professionally designed templates or create custom designs with our intuitive builder."
            />
            <FeatureCard
              icon={<Globe className="h-6 w-6" />}
              title="Always Up-to-Date"
              description="Update your portfolio anytime. Changes reflect instantly without reprinting cards or changing links."
            />
            <FeatureCard
              icon={<BarChart3 className="h-6 w-6" />}
              title="Analytics Dashboard"
              description="Track scans, views, and engagement. Know exactly who's viewing your portfolio and when."
            />
            <FeatureCard
              icon={<Shield className="h-6 w-6" />}
              title="SEO Optimized"
              description="Every portfolio is optimized for search engines, helping you get discovered online."
            />
            <FeatureCard
              icon={<Zap className="h-6 w-6" />}
              title="Lightning Fast"
              description="Portfolios load instantly with optimized images and modern web technologies."
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-violet-600 to-indigo-600">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-white md:text-4xl mb-4">
              Ready to Make an Impression?
            </h2>
            <p className="text-lg text-violet-100 mb-8">
              Join thousands of professionals using LumiTab to share their story
            </p>
            <Link href="/signup">
              <Button size="lg" variant="secondary" className="gap-2">
                Start Your Free Trial <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 transition-shadow hover:shadow-lg">
      <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-violet-100 dark:bg-violet-950 text-violet-600 dark:text-violet-400">
        {icon}
      </div>
      <h3 className="mb-2 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
        {title}
      </h3>
      <p className="text-zinc-600 dark:text-zinc-400">{description}</p>
    </div>
  );
}
