import Link from "next/link";
import {
  ArrowRight,
  Zap,
  Palette,
  BarChart3,
  Shield,
  Smartphone,
  Globe,
  Check,
  Star,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PublicLayout } from "@/components/layout";
import {
  FadeIn,
  StaggerChildren,
  StaggerItem,
  ScaleIn,
} from "@/components/ui/motion";

// ─── Data ────────────────────────────────────────────────────────────────────

const features = [
  {
    icon: <Smartphone className="h-6 w-6" />,
    title: "NFC & QR Integration",
    description:
      "Smart cards with both NFC and QR codes for maximum compatibility. One tap on mobile, one scan everywhere else.",
  },
  {
    icon: <Palette className="h-6 w-6" />,
    title: "Beautiful Templates",
    description:
      "Choose from professionally designed templates or request custom designs with our intuitive builder.",
  },
  {
    icon: <Globe className="h-6 w-6" />,
    title: "Always Up-to-Date",
    description:
      "Update your portfolio anytime. Changes reflect instantly without reprinting cards or changing links.",
  },
  {
    icon: <BarChart3 className="h-6 w-6" />,
    title: "Analytics Dashboard",
    description:
      "Track scans, views, and engagement. Know exactly who's viewing your portfolio and when.",
  },
  {
    icon: <Shield className="h-6 w-6" />,
    title: "SEO Optimized",
    description:
      "Every portfolio is optimized for search engines, helping you get discovered online.",
  },
  {
    icon: <Zap className="h-6 w-6" />,
    title: "Lightning Fast",
    description:
      "Portfolios load instantly with optimized images and modern web technologies.",
  },
];

const steps = [
  {
    number: "01",
    title: "Choose a Template",
    description: "Browse our gallery and pick a design that fits your style.",
  },
  {
    number: "02",
    title: "Fill In Your Details",
    description:
      "Add your name, bio, social links, and portfolio items through a simple form.",
  },
  {
    number: "03",
    title: "Publish & Share",
    description:
      "Hit publish to get your unique link and QR code. Share it anywhere instantly.",
  },
];

const plans = [
  {
    name: "Basic",
    price: "Free",
    detail: "forever",
    features: [
      "1 Digital Card",
      "Basic templates",
      "QR code generation",
      "Portfolio page",
      "Basic analytics",
    ],
    cta: "Get Started",
    href: "/signup",
    popular: false,
  },
  {
    name: "Pro",
    price: "₹499",
    detail: "/month",
    features: [
      "Up to 5 Digital Cards",
      "All templates (Basic + Pro)",
      "Advanced analytics",
      "Priority support",
      "Custom branding",
      "vCard download",
    ],
    cta: "Start Pro Trial",
    href: "/signup?plan=pro",
    popular: true,
  },
  {
    name: "Custom",
    price: "Custom",
    detail: "contact us",
    features: [
      "Unlimited Digital Cards",
      "Custom template design",
      "Full analytics suite",
      "Dedicated support",
      "API access",
    ],
    cta: "Contact Sales",
    href: "mailto:sales@lumitab.in",
    popular: false,
  },
];

const testimonials = [
  {
    quote:
      "LumiTab completely transformed how I network. I just tap my card and people are instantly impressed.",
    name: "Priya Sharma",
    role: "UX Designer",
    avatar: "PS",
  },
  {
    quote:
      "We ordered custom cards for our whole team. The analytics alone justified the Pro plan.",
    name: "Arjun Mehta",
    role: "Startup Founder",
    avatar: "AM",
  },
  {
    quote:
      "The templates look incredible and the setup took less than five minutes. Highly recommend!",
    name: "Neha Patel",
    role: "Freelance Developer",
    avatar: "NP",
  },
];

const faqs = [
  {
    q: "What is LumiTab?",
    a: "LumiTab is a SaaS platform that lets you create smart NFC and QR cards linked to beautiful, dynamic portfolio websites. Update your info anytime — no reprinting needed.",
  },
  {
    q: "How does the NFC card work?",
    a: "Your NFC card contains a tiny chip that, when tapped against a smartphone, instantly opens your unique portfolio page. No app required for the person scanning.",
  },
  {
    q: "Can I change my portfolio after publishing?",
    a: "Absolutely! Your portfolio is always editable. Any changes you make are live immediately.",
  },
  {
    q: "Can I upgrade or downgrade any time?",
    a: "Yes. You can switch plans from your billing settings. Upgrades take effect immediately; downgrades apply at the end of your billing cycle.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept all major credit/debit cards and UPI payments through Stripe's secure checkout.",
  },
  {
    q: "Do you offer refunds?",
    a: "We offer a 7-day money-back guarantee on all paid plans. No questions asked.",
  },
];

// ─── JSON-LD Structured Data ─────────────────────────────────────────────────

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "LumiTab",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  description:
    "Create smart NFC & QR portfolio cards linked to beautiful, dynamic websites. Share your story with a single tap.",
  url: "https://lumitab.in",
  offers: [
    {
      "@type": "Offer",
      name: "Starter",
      price: "0",
      priceCurrency: "INR",
      description: "Free plan – 1 card, 1 template",
    },
    {
      "@type": "Offer",
      name: "Pro",
      price: "499",
      priceCurrency: "INR",
      description: "3 cards, all templates, analytics",
    },
    {
      "@type": "Offer",
      name: "Business",
      price: "999",
      priceCurrency: "INR",
      description: "10 cards, custom domain, priority support",
    },
  ],
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "4.9",
    ratingCount: "2400",
  },
};

// ─── Page ────────────────────────────────────────────────────────────────────

export default function Home() {
  return (
    <PublicLayout>
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* ─── Hero ─────────────────────────────────── */}
      <section
        id="hero"
        className="relative overflow-hidden bg-gradient-to-b from-white to-zinc-50 dark:from-zinc-950 dark:to-zinc-900"
      >
        {/* Decorative blobs */}
        <div className="pointer-events-none absolute -left-40 -top-40 h-[600px] w-[600px] rounded-full bg-violet-200/30 blur-3xl dark:bg-violet-900/20" />
        <div className="pointer-events-none absolute -right-40 top-20 h-[500px] w-[500px] rounded-full bg-indigo-200/30 blur-3xl dark:bg-indigo-900/20" />

        <div className="container relative mx-auto px-4 py-24 md:py-36">
          <FadeIn className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-4 py-2 text-sm text-violet-700 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-300">
              <Zap className="h-4 w-4" />
              <span>Smart NFC & QR Portfolio Cards</span>
            </div>

            <h1 className="mb-6 text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 md:text-6xl lg:text-7xl">
              Share Your Story with a{" "}
              <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                Single Tap
              </span>
            </h1>

            <p className="mx-auto mb-10 max-w-2xl text-lg text-zinc-600 dark:text-zinc-400 md:text-xl">
              Create stunning digital portfolios linked to NFC and QR cards.
              Update anytime, share instantly, and make lasting impressions.
            </p>

            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Link href="/signup">
                <Button size="lg" className="gap-2 text-base">
                  Get Started Free <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/templates">
                <Button size="lg" variant="outline" className="text-base">
                  Browse Templates
                </Button>
              </Link>
            </div>

            {/* Social proof nugget */}
            <p className="mt-8 text-sm text-zinc-500 dark:text-zinc-500">
              Trusted by{" "}
              <strong className="text-zinc-700 dark:text-zinc-300">
                2,000+
              </strong>{" "}
              professionals across India
            </p>
          </FadeIn>
        </div>
      </section>

      {/* ─── How It Works ─────────────────────────── */}
      <section
        id="how-it-works"
        className="border-y border-zinc-200 bg-white py-20 dark:border-zinc-800 dark:bg-zinc-950"
      >
        <div className="container mx-auto px-4">
          <FadeIn className="mx-auto mb-16 max-w-2xl text-center">
            <Badge variant="secondary" className="mb-3">
              How It Works
            </Badge>
            <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 md:text-4xl">
              Three simple steps to go live
            </h2>
          </FadeIn>

          <StaggerChildren className="mx-auto grid max-w-4xl gap-12 md:grid-cols-3">
            {steps.map((step) => (
              <StaggerItem key={step.number} className="text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-violet-100 text-xl font-bold text-violet-700 dark:bg-violet-950 dark:text-violet-300">
                  {step.number}
                </div>
                <h3 className="mb-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                  {step.title}
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  {step.description}
                </p>
              </StaggerItem>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── Features ─────────────────────────────── */}
      <section id="features" className="py-20 bg-zinc-50 dark:bg-zinc-900">
        <div className="container mx-auto px-4">
          <FadeIn className="mx-auto mb-16 max-w-2xl text-center">
            <Badge variant="secondary" className="mb-3">
              Features
            </Badge>
            <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 md:text-4xl mb-4">
              Everything You Need to Stand Out
            </h2>
            <p className="text-lg text-zinc-600 dark:text-zinc-400">
              Professional features designed for modern networking
            </p>
          </FadeIn>

          <StaggerChildren className="mx-auto grid max-w-6xl gap-8 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <StaggerItem
                key={f.title}
                className="rounded-xl border border-zinc-200 bg-white p-6 transition-shadow hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-violet-100 text-violet-600 dark:bg-violet-950 dark:text-violet-400">
                  {f.icon}
                </div>
                <h3 className="mb-2 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                  {f.title}
                </h3>
                <p className="text-zinc-600 dark:text-zinc-400">
                  {f.description}
                </p>
              </StaggerItem>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── Template Preview ─────────────────────── */}
      <section id="templates" className="py-20 bg-white dark:bg-zinc-950">
        <div className="container mx-auto px-4">
          <FadeIn className="mx-auto mb-16 max-w-2xl text-center">
            <Badge variant="secondary" className="mb-3">
              Templates
            </Badge>
            <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 md:text-4xl mb-4">
              Designs That Impress
            </h2>
            <p className="text-lg text-zinc-600 dark:text-zinc-400">
              Pick a template and make it yours in minutes
            </p>
          </FadeIn>

          {/* Scrollable template preview row */}
          <ScaleIn className="mx-auto max-w-5xl">
            <div className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory">
              {[
                {
                  name: "Minimal",
                  plan: "BASIC",
                  gradient:
                    "from-zinc-200 to-zinc-300 dark:from-zinc-700 dark:to-zinc-800",
                },
                {
                  name: "Modern",
                  plan: "BASIC",
                  gradient:
                    "from-blue-200 to-indigo-300 dark:from-blue-800 dark:to-indigo-900",
                },
                {
                  name: "Creative",
                  plan: "PRO",
                  gradient:
                    "from-pink-200 to-rose-300 dark:from-pink-800 dark:to-rose-900",
                },
                {
                  name: "Professional",
                  plan: "PRO",
                  gradient:
                    "from-emerald-200 to-teal-300 dark:from-emerald-800 dark:to-teal-900",
                },
                {
                  name: "Bold",
                  plan: "PRO",
                  gradient:
                    "from-amber-200 to-orange-300 dark:from-amber-800 dark:to-orange-900",
                },
              ].map((t) => (
                <div
                  key={t.name}
                  className="shrink-0 snap-center w-64 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden transition-transform hover:scale-[1.03]"
                >
                  <div
                    className={`aspect-[3/4] bg-gradient-to-br ${t.gradient} flex items-end justify-center p-6`}
                  >
                    <div className="w-full rounded-lg bg-white/80 dark:bg-zinc-900/80 backdrop-blur p-4 text-center">
                      <div className="mx-auto mb-2 h-10 w-10 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                      <div className="mx-auto mb-1 h-3 w-24 rounded bg-zinc-300 dark:bg-zinc-600" />
                      <div className="mx-auto h-2 w-16 rounded bg-zinc-200 dark:bg-zinc-700" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3">
                    <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                      {t.name}
                    </span>
                    <Badge
                      variant="outline"
                      className={
                        t.plan === "PRO"
                          ? "border-violet-300 text-violet-700 dark:border-violet-700 dark:text-violet-300"
                          : ""
                      }
                    >
                      {t.plan}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 text-center">
              <Link href="/templates">
                <Button variant="outline" className="gap-2">
                  View All Templates <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </ScaleIn>
        </div>
      </section>

      {/* ─── Pricing ──────────────────────────────── */}
      <section id="pricing" className="py-20 bg-zinc-50 dark:bg-zinc-900">
        <div className="container mx-auto px-4">
          <FadeIn className="mx-auto mb-16 max-w-2xl text-center">
            <Badge variant="secondary" className="mb-3">
              Pricing
            </Badge>
            <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 md:text-4xl mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-lg text-zinc-600 dark:text-zinc-400">
              Start free, upgrade when you&apos;re ready
            </p>
          </FadeIn>

          <StaggerChildren className="mx-auto grid max-w-5xl gap-8 md:grid-cols-3">
            {plans.map((plan) => (
              <StaggerItem
                key={plan.name}
                className={`relative flex flex-col rounded-xl border bg-white p-8 dark:bg-zinc-950 ${
                  plan.popular
                    ? "border-violet-500 shadow-xl ring-1 ring-violet-500 md:scale-105"
                    : "border-zinc-200 dark:border-zinc-800"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-violet-600 px-4 py-1 text-white">
                      <Zap className="mr-1 h-3 w-3" /> Most Popular
                    </Badge>
                  </div>
                )}

                <div className="mb-6 text-center">
                  <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                    {plan.name}
                  </h3>
                  <div className="mt-3">
                    <span className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">
                      {plan.price}
                    </span>
                    <span className="ml-1 text-zinc-500">{plan.detail}</span>
                  </div>
                </div>

                <ul className="mb-8 flex-1 space-y-3">
                  {plan.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300"
                    >
                      <Check className="h-4 w-4 shrink-0 text-green-500" />
                      {f}
                    </li>
                  ))}
                </ul>

                <Link href={plan.href}>
                  <Button
                    className="w-full"
                    variant={plan.popular ? "default" : "outline"}
                  >
                    {plan.cta}
                  </Button>
                </Link>
              </StaggerItem>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── Testimonials ─────────────────────────── */}
      <section className="py-20 bg-white dark:bg-zinc-950">
        <div className="container mx-auto px-4">
          <FadeIn className="mx-auto mb-16 max-w-2xl text-center">
            <Badge variant="secondary" className="mb-3">
              Testimonials
            </Badge>
            <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 md:text-4xl">
              Loved by Professionals
            </h2>
          </FadeIn>

          <StaggerChildren className="mx-auto grid max-w-5xl gap-8 md:grid-cols-3">
            {testimonials.map((t) => (
              <StaggerItem
                key={t.name}
                className="rounded-xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="mb-4 flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <p className="mb-6 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 text-sm font-semibold text-violet-700 dark:bg-violet-950 dark:text-violet-300">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                      {t.name}
                    </p>
                    <p className="text-xs text-zinc-500">{t.role}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── FAQ ──────────────────────────────────── */}
      <section id="faq" className="py-20 bg-zinc-50 dark:bg-zinc-900">
        <div className="container mx-auto px-4">
          <FadeIn className="mx-auto mb-16 max-w-2xl text-center">
            <Badge variant="secondary" className="mb-3">
              FAQ
            </Badge>
            <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 md:text-4xl">
              Frequently Asked Questions
            </h2>
          </FadeIn>

          <FadeIn
            delay={0.15}
            className="mx-auto max-w-3xl divide-y divide-zinc-200 dark:divide-zinc-800"
          >
            {faqs.map((faq) => (
              <details
                key={faq.q}
                className="group py-5 [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex cursor-pointer items-center justify-between font-medium text-zinc-900 dark:text-zinc-50">
                  {faq.q}
                  <ChevronDown className="h-5 w-5 shrink-0 text-zinc-500 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {faq.a}
                </p>
              </details>
            ))}
          </FadeIn>
        </div>
      </section>

      {/* ─── CTA ──────────────────────────────────── */}
      <section className="py-24 bg-gradient-to-br from-violet-600 to-indigo-600">
        <div className="container mx-auto px-4">
          <FadeIn className="mx-auto max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold text-white md:text-4xl">
              Ready to Make an Impression?
            </h2>
            <p className="mb-8 text-lg text-violet-100">
              Join thousands of professionals using LumiTab to share their story
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Link href="/signup">
                <Button
                  size="lg"
                  variant="secondary"
                  className="gap-2 text-base"
                >
                  Start Your Free Trial <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/pricing">
                <Button
                  size="lg"
                  variant="ghost"
                  className="text-base text-white hover:text-white hover:bg-white/10"
                >
                  View Pricing
                </Button>
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>
    </PublicLayout>
  );
}
