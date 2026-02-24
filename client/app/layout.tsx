import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://lumitab.in",
  ),
  title: {
    default: "LumiTab - Smart NFC & QR Portfolio Cards",
    template: "%s | LumiTab",
  },
  description:
    "Create professional digital portfolios with smart NFC and QR cards. Share your story with a single tap.",
  keywords: [
    "NFC",
    "QR",
    "portfolio",
    "digital business card",
    "networking",
    "smart card",
    "professional portfolio",
    "LumiTab",
  ],
  authors: [{ name: "LumiTab" }],
  creator: "LumiTab",
  openGraph: {
    title: "LumiTab - Smart NFC & QR Portfolio Cards",
    description:
      "Create professional digital portfolios with smart NFC and QR cards. Share your story with a single tap.",
    type: "website",
    locale: "en_IN",
    siteName: "LumiTab",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "LumiTab - Smart NFC & QR Portfolio Cards",
    description:
      "Create professional digital portfolios with smart NFC and QR cards. Share your story with a single tap.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
