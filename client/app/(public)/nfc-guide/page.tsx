import type { Metadata } from "next";
import Link from "next/link";
import {
  Smartphone,
  Wifi,
  QrCode,
  ArrowRight,
  Download,
  Settings,
  ShoppingBag,
} from "lucide-react";
import { PublicLayout } from "@/components/layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "NFC & QR Guide",
  description:
    "Learn how to program NFC cards and use QR codes with LumiTab. Step-by-step instructions for popular NFC tools and apps.",
  openGraph: {
    title: "NFC & QR Programming Guide - LumiTab",
    description:
      "Learn how to program NFC cards and use QR codes with LumiTab. Step-by-step instructions for popular NFC tools and apps.",
  },
  twitter: {
    title: "NFC & QR Programming Guide - LumiTab",
    description:
      "Learn how to program NFC cards and use QR codes with LumiTab. Step-by-step instructions for popular NFC tools and apps.",
  },
};

const nfcApps = [
  {
    name: "NFC Tools",
    platform: "Android & iOS",
    description:
      'Free app with an intuitive UI. Tap "Write", choose "URL/URI", paste your LumiTab portfolio URL, then hold your phone to the NFC card.',
    downloadUrl:
      "https://play.google.com/store/apps/details?id=com.wakdev.wdnfc",
  },
  {
    name: "NXP TagWriter",
    platform: "Android",
    description:
      'Developed by NXP (makers of most NFC chips). Tap "Write Tags", select "New Dataset → Link", paste your portfolio URL, and write to the card.',
    downloadUrl:
      "https://play.google.com/store/apps/details?id=com.nxp.nfc.tagwriter",
  },
  {
    name: "Apple Shortcuts",
    platform: "iOS 13+",
    description:
      'Built into iPhone. Create a new Automation → NFC, scan your card, then add the "Open URL" action with your portfolio link.',
    downloadUrl: null,
  },
];

export default function NFCGuidePage() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white to-zinc-50 py-20 dark:from-zinc-950 dark:to-zinc-900">
        <div className="pointer-events-none absolute -left-32 -top-32 h-[500px] w-[500px] rounded-full bg-violet-200/30 blur-3xl dark:bg-violet-900/20" />

        <div className="container relative mx-auto max-w-3xl px-4 text-center">
          <Badge variant="secondary" className="mb-4">
            Guide
          </Badge>
          <h1 className="mb-6 text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 md:text-5xl">
            NFC & QR Code{" "}
            <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
              Setup Guide
            </span>
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            Everything you need to know about programming your NFC card and
            using QR codes with your LumiTab portfolio.
          </p>
        </div>
      </section>

      {/* How NFC Works */}
      <section className="py-16 bg-white dark:bg-zinc-950">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="mb-12 text-center">
            <Badge variant="secondary" className="mb-3">
              <Wifi className="mr-1 h-3 w-3" />
              NFC Basics
            </Badge>
            <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              How NFC Cards Work
            </h2>
          </div>

          <div className="prose prose-zinc dark:prose-invert mx-auto max-w-3xl">
            <p>
              <strong>NFC (Near Field Communication)</strong> is a short-range
              wireless technology built into most modern smartphones. An NFC
              card contains a tiny chip and antenna that store a URL. When
              someone taps their phone against the card, the phone automatically
              reads the URL and opens it in the browser — no app required.
            </p>

            <h3>URL Payload Structure</h3>
            <p>Your LumiTab portfolio URL follows this pattern:</p>
            <pre className="rounded-lg bg-zinc-100 dark:bg-zinc-900 p-4 text-sm">
              <code>https://lumitab.in/p/your-slug</code>
            </pre>
            <p>
              This is the URL you will programme onto your NFC card. When
              someone taps the card, their phone opens this page directly. The
              URL never changes — even when you update your portfolio content.
            </p>

            <h3>Compatibility</h3>
            <ul>
              <li>
                <strong>Android</strong> — most Android phones from 2015 onwards
                support NFC. The portfolio opens automatically in the browser.
              </li>
              <li>
                <strong>iPhone</strong> — iPhone 7 and later support NFC tag
                reading natively (no app needed on iOS 13+). Older iPhones need
                the NFC shortcut.
              </li>
              <li>
                <strong>Fallback</strong> — for phones without NFC, the QR code
                on the back of your card provides the same link.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Programming Steps */}
      <section className="py-16 bg-zinc-50 dark:bg-zinc-900">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="mb-12 text-center">
            <Badge variant="secondary" className="mb-3">
              <Settings className="mr-1 h-3 w-3" />
              Step by Step
            </Badge>
            <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              Programming Your NFC Card
            </h2>
          </div>

          <div className="mx-auto max-w-3xl space-y-6">
            {[
              {
                step: 1,
                title: "Publish Your Portfolio",
                description:
                  'Log in to your LumiTab dashboard, create or edit your card, and click "Publish". Copy the portfolio URL from the card detail page.',
              },
              {
                step: 2,
                title: "Download an NFC Writer App",
                description:
                  "Install one of the recommended NFC writing apps (see below). Most are free and take under a minute to set up.",
              },
              {
                step: 3,
                title: "Write the URL to Your Card",
                description:
                  'Open the app, choose "Write" → "URL", paste your portfolio URL, and hold your phone flat against the NFC card until you see a success confirmation.',
              },
              {
                step: 4,
                title: "Test It",
                description:
                  "Hold your phone (or a friend's phone) against the card. The browser should open your portfolio page automatically.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="flex gap-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-100 text-lg font-bold text-violet-700 dark:bg-violet-950 dark:text-violet-300">
                  {item.step}
                </div>
                <div>
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recommended Apps */}
      <section className="py-16 bg-white dark:bg-zinc-950">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="mb-12 text-center">
            <Badge variant="secondary" className="mb-3">
              <Download className="mr-1 h-3 w-3" />
              Tools
            </Badge>
            <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              Recommended NFC Apps
            </h2>
          </div>

          <div className="mx-auto grid max-w-3xl gap-6 md:grid-cols-3">
            {nfcApps.map((app) => (
              <Card key={app.name}>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Smartphone className="h-5 w-5 text-violet-600" />
                    <CardTitle className="text-base">{app.name}</CardTitle>
                  </div>
                  <CardDescription className="text-xs">
                    {app.platform}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    {app.description}
                  </p>
                  {app.downloadUrl && (
                    <a
                      href={app.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full gap-1"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </Button>
                    </a>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* QR Code Section */}
      <section className="py-16 bg-zinc-50 dark:bg-zinc-900">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="mb-12 text-center">
            <Badge variant="secondary" className="mb-3">
              <QrCode className="mr-1 h-3 w-3" />
              QR Codes
            </Badge>
            <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              Using QR Codes
            </h2>
          </div>

          <div className="prose prose-zinc dark:prose-invert mx-auto max-w-3xl">
            <p>
              Every published LumiTab card automatically gets a QR code. You can
              download it in <strong>PNG</strong> or <strong>SVG</strong> format
              from your card detail page, and even customise the colours to
              match your brand.
            </p>

            <h3>Where to Use Your QR Code</h3>
            <ul>
              <li>
                <strong>Business cards</strong> — print the QR on the back of
                your physical card as a fallback for phones without NFC.
              </li>
              <li>
                <strong>Email signatures</strong> — embed the QR image so
                recipients can quickly save your contact.
              </li>
              <li>
                <strong>Event badges</strong> — add the QR to your conference or
                meetup badge for instant networking.
              </li>
              <li>
                <strong>Presentations</strong> — display the QR on your last
                slide so the audience can connect.
              </li>
              <li>
                <strong>Social media</strong> — share the QR image as a post or
                story.
              </li>
            </ul>

            <h3>Customisation</h3>
            <p>
              On your card detail page, you can change the QR foreground and
              background colours. Choose from built-in presets (Violet, Indigo,
              Blue, Emerald, Rose) or enter custom hex values to match your
              brand palette.
            </p>
          </div>
        </div>
      </section>

      {/* Ordering Physical Cards */}
      <section className="py-16 bg-white dark:bg-zinc-950">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="mb-12 text-center">
            <Badge variant="secondary" className="mb-3">
              <ShoppingBag className="mr-1 h-3 w-3" />
              Physical Cards
            </Badge>
            <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              Ordering Physical NFC Cards
            </h2>
          </div>

          <div className="prose prose-zinc dark:prose-invert mx-auto max-w-3xl">
            <p>
              LumiTab offers premium NFC cards pre-programmed with your
              portfolio URL. Here&apos;s what you need to know:
            </p>

            <h3>Card Specifications</h3>
            <ul>
              <li>
                <strong>Material:</strong> PVC (standard), Metal (premium)
              </li>
              <li>
                <strong>NFC chip:</strong> NTAG215 (540 bytes, compatible with
                all modern smartphones)
              </li>
              <li>
                <strong>Dimensions:</strong> 85.6 × 54 mm (standard credit card
                size)
              </li>
              <li>
                <strong>Print:</strong> Full-colour UV printing on both sides
              </li>
              <li>
                <strong>QR code:</strong> Printed on the back as a fallback
              </li>
            </ul>

            <h3>How to Order</h3>
            <ol>
              <li>
                Create and <strong>publish</strong> your portfolio in the
                dashboard.
              </li>
              <li>
                Go to{" "}
                <Link
                  href="/contact"
                  className="text-violet-600 hover:underline"
                >
                  Contact Us
                </Link>{" "}
                and select &ldquo;Card Order&rdquo; as the subject.
              </li>
              <li>We&apos;ll send you design proofs within 2 business days.</li>
              <li>
                After approval, cards ship within 5-7 business days across
                India.
              </li>
            </ol>

            <h3>Bulk Orders</h3>
            <p>
              Need cards for your team? Contact{" "}
              <a href="mailto:sales@lumitab.in" className="text-violet-600">
                sales@lumitab.in
              </a>{" "}
              for volume pricing starting at 10 cards.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-violet-600 to-indigo-600">
        <div className="container mx-auto max-w-2xl px-4 text-center">
          <h2 className="mb-4 text-3xl font-bold text-white md:text-4xl">
            Ready to Go Digital?
          </h2>
          <p className="mb-8 text-lg text-violet-100">
            Create your smart portfolio card and start networking smarter.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Link href="/signup">
              <Button size="lg" variant="secondary" className="gap-2 text-base">
                Get Started Free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/templates">
              <Button
                size="lg"
                variant="ghost"
                className="text-base text-white hover:text-white hover:bg-white/10"
              >
                Browse Templates
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
