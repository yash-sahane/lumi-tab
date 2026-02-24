import { Badge } from "@/components/ui/badge";
import { ChevronDown } from "lucide-react";

export const metadata = {
  title: "FAQ",
  description:
    "Frequently asked questions about LumiTab smart NFC and QR portfolio cards.",
  openGraph: {
    title: "FAQ - LumiTab",
    description:
      "Frequently asked questions about LumiTab smart NFC and QR portfolio cards.",
  },
  twitter: {
    title: "FAQ - LumiTab",
    description:
      "Frequently asked questions about LumiTab smart NFC and QR portfolio cards.",
  },
};

const faqs = [
  {
    category: "General",
    items: [
      {
        q: "What is LumiTab?",
        a: "LumiTab is a SaaS platform that lets you create smart NFC and QR cards linked to beautiful, dynamic portfolio websites. Update your information anytime — no reprinting needed.",
      },
      {
        q: "Who is LumiTab for?",
        a: "LumiTab is for anyone who wants a modern digital business card: freelancers, designers, developers, sales professionals, startups, agencies, and anyone who networks regularly.",
      },
      {
        q: "Do I need technical skills to use LumiTab?",
        a: "Not at all. LumiTab is a no-code platform. Choose a template, fill in your details, and publish. It takes less than five minutes.",
      },
    ],
  },
  {
    category: "NFC & QR Cards",
    items: [
      {
        q: "How does the NFC card work?",
        a: "Your NFC card contains a tiny chip. When someone taps it against their smartphone, it instantly opens your unique portfolio page. No app is required on the recipient's phone.",
      },
      {
        q: "What is a QR code and how do I use it?",
        a: "A QR code is a scannable barcode generated for your portfolio. Anyone can scan it with their phone camera to visit your page. We auto-generate one for every published card.",
      },
      {
        q: "Can I order physical NFC cards?",
        a: "We provide the digital card and QR code. For physical NFC cards, you can use our programming guide to write your portfolio URL to any NFC tag or card purchased separately.",
      },
    ],
  },
  {
    category: "Plans & Billing",
    items: [
      {
        q: "Is the Basic plan really free?",
        a: "Yes! The Basic plan is free forever. It includes 1 digital card, basic templates, QR code generation, and basic analytics.",
      },
      {
        q: "Can I upgrade or downgrade at any time?",
        a: "Yes. You can switch plans from your billing settings. Upgrades take effect immediately; downgrades apply at the end of your current billing cycle.",
      },
      {
        q: "What payment methods do you accept?",
        a: "We accept all major credit/debit cards and UPI payments through Stripe's secure checkout system.",
      },
      {
        q: "Do you offer refunds?",
        a: "We offer a 7-day money-back guarantee on all paid plans. Contact our support team to request a refund within 7 days of purchase.",
      },
      {
        q: "What happens to my cards if I downgrade?",
        a: "Your existing cards remain active. However, you won't be able to create new cards beyond your plan's limit or use Pro-only templates for new cards.",
      },
    ],
  },
  {
    category: "Portfolio & Templates",
    items: [
      {
        q: "Can I change my portfolio after publishing?",
        a: "Absolutely! Your portfolio is always editable. Any changes you make are live immediately — no waiting, no republishing.",
      },
      {
        q: "Can I use a custom domain?",
        a: "Currently, portfolios are hosted at lumitab.in/p/your-slug. Custom domain support is on our roadmap for a future release.",
      },
      {
        q: "What information can I put on my portfolio?",
        a: "You can include your name, title, bio, contact details, social media links, portfolio items with images and descriptions, and more.",
      },
    ],
  },
];

export default function FAQPage() {
  return (
    <div className="py-16 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-3">
            FAQ
          </Badge>
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50 mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            Everything you need to know about LumiTab
          </p>
        </div>

        <div className="space-y-10">
          {faqs.map((section) => (
            <div key={section.category}>
              <h2 className="mb-4 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                {section.category}
              </h2>
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
                {section.items.map((faq) => (
                  <details
                    key={faq.q}
                    className="group px-5 py-4 [&_summary::-webkit-details-marker]:hidden"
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
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
