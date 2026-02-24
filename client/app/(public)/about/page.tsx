import { PublicLayout } from "@/components/layout";
import {
  Users,
  Target,
  Heart,
  Lightbulb,
  Globe2,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about LumiTab — the team, mission, and vision behind smart NFC & QR portfolio cards.",
  openGraph: {
    title: "About LumiTab",
    description:
      "Learn about LumiTab — the team, mission, and vision behind smart NFC & QR portfolio cards.",
  },
  twitter: {
    title: "About LumiTab",
    description:
      "Learn about LumiTab — the team, mission, and vision behind smart NFC & QR portfolio cards.",
  },
};

const values = [
  {
    icon: <Lightbulb className="h-6 w-6" />,
    title: "Innovation First",
    description:
      "We believe in pushing boundaries. NFC + QR + dynamic websites — that's the future of networking.",
  },
  {
    icon: <Heart className="h-6 w-6" />,
    title: "User-Centric Design",
    description:
      "Every feature is built around what professionals actually need — no bloat, no complexity.",
  },
  {
    icon: <Users className="h-6 w-6" />,
    title: "Community Driven",
    description:
      "Our roadmap is shaped by our users. Your feedback directly influences what we build next.",
  },
  {
    icon: <Globe2 className="h-6 w-6" />,
    title: "Made in India",
    description:
      "Built with pride in India for the world. Designed for the global professional community.",
  },
];

const stats = [
  { value: "2,000+", label: "Professionals" },
  { value: "5,000+", label: "Cards Created" },
  { value: "50K+", label: "Portfolio Views" },
  { value: "99.9%", label: "Uptime" },
];

export default function AboutPage() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white to-zinc-50 py-24 dark:from-zinc-950 dark:to-zinc-900">
        <div className="pointer-events-none absolute -right-32 -top-32 h-[500px] w-[500px] rounded-full bg-violet-200/30 blur-3xl dark:bg-violet-900/20" />

        <div className="container relative mx-auto max-w-3xl px-4 text-center">
          <Badge variant="secondary" className="mb-4">
            About LumiTab
          </Badge>
          <h1 className="mb-6 text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 md:text-5xl">
            Reimagining How Professionals{" "}
            <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
              Connect
            </span>
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400 md:text-xl">
            LumiTab was born from a simple idea: your first impression
            shouldn&apos;t be a paper card that ends up in a drawer. It should
            be a living, breathing digital presence that&apos;s always
            up-to-date.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="border-y border-zinc-200 bg-white py-20 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="grid gap-12 md:grid-cols-2 md:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <Target className="h-5 w-5 text-violet-600" />
                <span className="text-sm font-semibold uppercase tracking-wider text-violet-600">
                  Our Mission
                </span>
              </div>
              <h2 className="mb-4 text-3xl font-bold text-zinc-900 dark:text-zinc-50">
                Empower every professional with a smart digital identity
              </h2>
              <p className="text-zinc-600 dark:text-zinc-400">
                We&apos;re building the bridge between the physical and digital
                worlds of professional networking. Whether you&apos;re a
                freelancer, startup founder, or creative professional, LumiTab
                gives you the tools to make every introduction count.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-6">
              {stats.map((s) => (
                <div
                  key={s.label}
                  className="rounded-xl border border-zinc-200 bg-zinc-50 p-6 text-center dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <p className="text-3xl font-bold text-violet-600">
                    {s.value}
                  </p>
                  <p className="mt-1 text-sm text-zinc-500">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-zinc-50 dark:bg-zinc-900">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <Badge variant="secondary" className="mb-3">
              Our Values
            </Badge>
            <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 md:text-4xl">
              What Drives Us
            </h2>
          </div>

          <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-2">
            {values.map((v) => (
              <div
                key={v.title}
                className="flex gap-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-600 dark:bg-violet-950 dark:text-violet-400">
                  {v.icon}
                </div>
                <div>
                  <h3 className="mb-1 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                    {v.title}
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    {v.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="py-20 bg-white dark:bg-zinc-950">
        <div className="container mx-auto max-w-3xl px-4">
          <div className="prose prose-zinc dark:prose-invert mx-auto">
            <h2>Our Story</h2>
            <p>
              LumiTab started in early 2026 when our founding team noticed a
              recurring problem at networking events: everyone exchanges
              business cards, but nobody follows up. Physical cards get lost,
              contact info goes stale, and there&apos;s no way to showcase your
              actual work.
            </p>
            <p>
              We asked: what if your card could do more? What if a single tap
              could open a beautiful portfolio page — one that&apos;s always
              current, trackable, and uniquely yours? That question became
              LumiTab.
            </p>
            <p>
              Today, thousands of professionals across India use LumiTab to
              network smarter. Our platform combines NFC smart cards, QR codes,
              and customisable portfolio websites into one seamless experience.
              And we&apos;re just getting started.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-violet-600 to-indigo-600">
        <div className="container mx-auto max-w-2xl px-4 text-center">
          <h2 className="mb-4 text-3xl font-bold text-white md:text-4xl">
            Ready to Join Us?
          </h2>
          <p className="mb-8 text-lg text-violet-100">
            Create your smart portfolio card in under five minutes.
          </p>
          <Link href="/signup">
            <Button size="lg" variant="secondary" className="gap-2 text-base">
              Get Started Free <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
