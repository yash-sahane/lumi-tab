import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LumiTab - Smart NFC & QR Portfolio Cards",
  description:
    "Create professional digital portfolios with smart NFC and QR cards. Share your story with a single tap.",
  keywords: ["NFC", "QR", "portfolio", "digital business card", "networking"],
  authors: [{ name: "LumiTab" }],
  openGraph: {
    title: "LumiTab - Smart NFC & QR Portfolio Cards",
    description:
      "Create professional digital portfolios with smart NFC and QR cards. Share your story with a single tap.",
    type: "website",
    locale: "en_US",
    siteName: "LumiTab",
  },
  twitter: {
    card: "summary_large_image",
    title: "LumiTab - Smart NFC & QR Portfolio Cards",
    description:
      "Create professional digital portfolios with smart NFC and QR cards. Share your story with a single tap.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
