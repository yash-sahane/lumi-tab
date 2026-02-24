import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with the LumiTab team. We'd love to hear from you — questions, feedback, or partnership enquiries.",
  openGraph: {
    title: "Contact Us - LumiTab",
    description:
      "Get in touch with the LumiTab team. We'd love to hear from you — questions, feedback, or partnership enquiries.",
  },
  twitter: {
    title: "Contact Us - LumiTab",
    description:
      "Get in touch with the LumiTab team. We'd love to hear from you — questions, feedback, or partnership enquiries.",
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
