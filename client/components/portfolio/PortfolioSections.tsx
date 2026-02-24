"use client";

import Image from "next/image";
import type { ProfileData, StyleData } from "@/types";

interface SectionProps {
  profile: ProfileData;
  style: StyleData | null;
}

// ==================== Hero Section ====================
export function HeroSection({ profile, style }: SectionProps) {
  const primaryColor = getColorFromPalette(style?.colorPalette, 0);

  return (
    <section className="text-center py-12 px-4">
      {/* Profile Image */}
      {profile.profileImage && (
        <div className="mb-6">
          <Image
            src={profile.profileImage}
            alt={profile.displayName}
            width={112}
            height={112}
            className="w-28 h-28 rounded-full object-cover mx-auto border-4 shadow-lg"
            style={{ borderColor: primaryColor }}
            unoptimized
          />
        </div>
      )}

      {/* Fallback avatar */}
      {!profile.profileImage && (
        <div
          className="w-28 h-28 rounded-full mx-auto mb-6 flex items-center justify-center text-4xl font-bold text-white shadow-lg"
          style={{ backgroundColor: primaryColor }}
        >
          {profile.displayName.charAt(0).toUpperCase()}
        </div>
      )}

      <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
        {profile.displayName}
      </h1>

      {profile.title && (
        <p className="text-lg text-zinc-600 dark:text-zinc-400 mt-2">
          {profile.title}
        </p>
      )}

      {profile.company && (
        <p className="text-sm text-zinc-500 dark:text-zinc-500 mt-1">
          {profile.company}
        </p>
      )}

      {profile.location && (
        <p className="text-sm text-zinc-500 dark:text-zinc-500 mt-1 flex items-center justify-center gap-1">
          <MapPinIcon />
          {profile.location}
        </p>
      )}
    </section>
  );
}

// ==================== About Section ====================
export function AboutSection({ profile }: SectionProps) {
  if (!profile.bio) return null;

  return (
    <section className="px-6 py-8">
      <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
        About
      </h2>
      <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed whitespace-pre-line">
        {profile.bio}
      </p>
    </section>
  );
}

// ==================== Contact Section ====================
export function ContactSection({ profile, style }: SectionProps) {
  const primaryColor = getColorFromPalette(style?.colorPalette, 0);
  const hasContactInfo = profile.email || profile.phone || profile.website;

  if (!hasContactInfo) return null;

  return (
    <section className="px-6 py-8">
      <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
        Contact
      </h2>
      <div className="space-y-3">
        {profile.email && (
          <a
            href={`mailto:${profile.email}`}
            className="flex items-center gap-3 p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            data-track="click_email"
          >
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0"
              style={{ backgroundColor: primaryColor }}
            >
              <EmailIcon />
            </div>
            <div className="min-w-0">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">Email</p>
              <p className="text-zinc-900 dark:text-zinc-100 truncate">
                {profile.email}
              </p>
            </div>
          </a>
        )}

        {profile.phone && (
          <a
            href={`tel:${profile.phone}`}
            className="flex items-center gap-3 p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            data-track="click_phone"
          >
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0"
              style={{ backgroundColor: primaryColor }}
            >
              <PhoneIcon />
            </div>
            <div className="min-w-0">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">Phone</p>
              <p className="text-zinc-900 dark:text-zinc-100 truncate">
                {profile.phone}
              </p>
            </div>
          </a>
        )}

        {profile.website && (
          <a
            href={profile.website}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            data-track="click_website"
          >
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0"
              style={{ backgroundColor: primaryColor }}
            >
              <GlobeIcon />
            </div>
            <div className="min-w-0">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Website
              </p>
              <p className="text-zinc-900 dark:text-zinc-100 truncate">
                {profile.website}
              </p>
            </div>
          </a>
        )}
      </div>
    </section>
  );
}

// ==================== Social Links Section ====================
export function SocialLinksSection({ profile, style }: SectionProps) {
  if (!profile.socialLinks?.length) return null;

  const primaryColor = getColorFromPalette(style?.colorPalette, 0);

  return (
    <section className="px-6 py-8">
      <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
        Social
      </h2>
      <div className="flex flex-wrap gap-3">
        {profile.socialLinks.map((link, i) => (
          <a
            key={i}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-sm font-medium text-zinc-700 dark:text-zinc-300"
            data-track="click_social"
            data-platform={link.platform}
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: primaryColor }}
            />
            {link.platform}
          </a>
        ))}
      </div>
    </section>
  );
}

// ==================== Portfolio Gallery Section ====================
export function PortfolioGallerySection({ profile, style }: SectionProps) {
  if (!profile.portfolioItems?.length) return null;

  const primaryColor = getColorFromPalette(style?.colorPalette, 0);

  return (
    <section className="px-6 py-8">
      <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
        Portfolio
      </h2>
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
        {profile.portfolioItems.map((item, i) => (
          <div
            key={item.id || i}
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-white dark:bg-zinc-900 hover:shadow-md transition-shadow"
          >
            {item.image && (
              <Image
                src={item.image}
                alt={item.title}
                width={400}
                height={160}
                className="w-full h-40 object-cover"
                unoptimized
              />
            )}
            <div className="p-4">
              <h3 className="font-medium text-zinc-900 dark:text-zinc-100">
                {item.title}
              </h3>
              {item.description && (
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">
                  {item.description}
                </p>
              )}
              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-medium mt-3 hover:underline"
                  style={{ color: primaryColor }}
                  data-track="click_portfolio"
                >
                  View Project
                  <ExternalLinkIcon />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ==================== CTA (Call to Action) Section ====================
export function CTASection({ profile, style }: SectionProps) {
  const primaryColor = getColorFromPalette(style?.colorPalette, 0);

  return (
    <section className="px-6 py-10 text-center">
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        {profile.email && (
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-white font-medium shadow-lg hover:opacity-90 transition-opacity"
            style={{ backgroundColor: primaryColor }}
          >
            <EmailIcon />
            Get in Touch
          </a>
        )}
        {profile.phone && (
          <a
            href={`tel:${profile.phone}`}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border-2 font-medium hover:opacity-80 transition-opacity"
            style={{ borderColor: primaryColor, color: primaryColor }}
          >
            <PhoneIcon />
            Call Me
          </a>
        )}
      </div>
    </section>
  );
}

// ==================== Utilities ====================

const COLOR_PALETTES: Record<string, string[]> = {
  default: ["#7c3aed", "#6366f1", "#06b6d4"],
  ocean: ["#0ea5e9", "#3b82f6", "#6366f1"],
  sunset: ["#f97316", "#ef4444", "#ec4899"],
  forest: ["#22c55e", "#10b981", "#14b8a6"],
  midnight: ["#1e293b", "#334155", "#475569"],
  rose: ["#f43f5e", "#e11d48", "#be123c"],
};

function getColorFromPalette(
  paletteId: string | undefined,
  index: number,
): string {
  const palette =
    COLOR_PALETTES[paletteId || "default"] || COLOR_PALETTES.default;
  return palette[index % palette.length];
}

export function getFontFamily(fontId: string | undefined): string {
  const fonts: Record<string, string> = {
    inter: "'Inter', sans-serif",
    poppins: "'Poppins', sans-serif",
    roboto: "'Roboto', sans-serif",
    playfair: "'Playfair Display', serif",
    "source-sans": "'Source Sans Pro', sans-serif",
    "space-grotesk": "'Space Grotesk', sans-serif",
  };
  return fonts[fontId || "inter"] || fonts.inter;
}

export function getSpacingClass(preset: string | undefined): string {
  switch (preset) {
    case "compact":
      return "py-1";
    case "spacious":
      return "py-4";
    default:
      return "py-2";
  }
}

// ==================== Inline SVG Icons ====================

function MapPinIcon() {
  return (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  );
}

function EmailIcon() {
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
        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
      />
    </svg>
  );
}

function PhoneIcon() {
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
        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
      />
    </svg>
  );
}

function GlobeIcon() {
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
        d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
      />
    </svg>
  );
}

function ExternalLinkIcon() {
  return (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
      />
    </svg>
  );
}
