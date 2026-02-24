import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Compare LumiTab plans — Basic (free), Pro, and Custom. Find the right plan for your professional networking needs.",
  openGraph: {
    title: "Pricing - LumiTab",
    description:
      "Compare LumiTab plans — Basic (free), Pro, and Custom. Find the right plan for your professional networking needs.",
  },
  twitter: {
    title: "Pricing - LumiTab",
    description:
      "Compare LumiTab plans — Basic (free), Pro, and Custom. Find the right plan for your professional networking needs.",
  },
};

export default function PricingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
