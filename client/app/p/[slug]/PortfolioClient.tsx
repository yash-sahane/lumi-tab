"use client";

import { useEffect, useCallback } from "react";
import Link from "next/link";
import {
  HeroSection,
  AboutSection,
  ContactSection,
  SocialLinksSection,
  PortfolioGallerySection,
  CTASection,
  getFontFamily,
  getSpacingClass,
} from "@/components/portfolio/PortfolioSections";
import type { ProfileData, StyleData } from "@/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

interface PortfolioData {
  id: string;
  slug: string;
  profileData: ProfileData;
  styleData: StyleData | null;
  template: {
    id: string;
    name: string;
    slug: string;
    templateData: Record<string, unknown>;
  };
  publishedAt: string | null;
}

export function PortfolioClient({ portfolio }: { portfolio: PortfolioData }) {
  const { profileData, styleData, slug } = portfolio;

  // Track view event on mount
  useEffect(() => {
    fetch(`${API_BASE_URL}/portfolio/${slug}/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType: "view" }),
    }).catch(() => {});
  }, [slug]);

  // Track click events via data-track attributes (event delegation)
  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      const target = (e.target as HTMLElement).closest("[data-track]");
      if (!target) return;
      const eventType = target.getAttribute("data-track") || "click";
      const platform = target.getAttribute("data-platform");

      fetch(`${API_BASE_URL}/portfolio/${slug}/track`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventType,
          eventData: platform ? { platform } : undefined,
        }),
      }).catch(() => {});
    },
    [slug],
  );

  // Download vCard handler
  const handleVCardDownload = () => {
    window.open(`${API_BASE_URL}/portfolio/${slug}/vcard`, "_blank");
    fetch(`${API_BASE_URL}/portfolio/${slug}/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType: "download_vcard" }),
    }).catch(() => {});
  };

  const fontFamily = getFontFamily(styleData?.fontFamily);
  const spacingClass = getSpacingClass(styleData?.spacingPreset);

  return (
    <div
      className={`min-h-screen bg-white dark:bg-zinc-950 ${spacingClass}`}
      style={{ fontFamily }}
      onClick={handleClick}
    >
      <div className="max-w-lg mx-auto pb-16">
        {/* Hero */}
        <HeroSection profile={profileData} style={styleData} />

        {/* Divider */}
        <div className="mx-6 border-t border-zinc-200 dark:border-zinc-800" />

        {/* About */}
        <AboutSection profile={profileData} style={styleData} />

        {/* Contact */}
        <ContactSection profile={profileData} style={styleData} />

        {/* Social Links */}
        <SocialLinksSection profile={profileData} style={styleData} />

        {/* Portfolio Gallery */}
        <PortfolioGallerySection profile={profileData} style={styleData} />

        {/* CTA */}
        <CTASection profile={profileData} style={styleData} />

        {/* Save Contact (vCard) */}
        <div className="px-6 pb-6">
          <button
            onClick={handleVCardDownload}
            className="w-full py-3 rounded-xl border-2 border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 font-medium hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors flex items-center justify-center gap-2"
          >
            <DownloadIcon />
            Save Contact
          </button>
        </div>

        {/* Footer badge */}
        <div className="text-center py-6 text-xs text-zinc-400 dark:text-zinc-600">
          Powered by{" "}
          <Link
            href="/"
            className="font-medium text-zinc-500 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-400 transition-colors"
          >
            LumiTab
          </Link>
        </div>
      </div>
    </div>
  );
}

function DownloadIcon() {
  return (
    <svg
      className="w-5 h-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
      />
    </svg>
  );
}
