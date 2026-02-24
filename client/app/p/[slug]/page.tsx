import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortfolioClient } from "./PortfolioClient";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

interface PortfolioData {
  id: string;
  slug: string;
  profileData: {
    displayName: string;
    title?: string;
    bio?: string;
    email: string;
    phone?: string;
    website?: string;
    location?: string;
    company?: string;
    profileImage?: string;
    socialLinks: { platform: string; url: string }[];
    portfolioItems: {
      id: string;
      title: string;
      description?: string;
      url?: string;
      image?: string;
    }[];
  };
  styleData: {
    colorPalette: string;
    fontFamily: string;
    spacingPreset: string;
  } | null;
  template: {
    id: string;
    name: string;
    slug: string;
    templateData: Record<string, unknown>;
  };
  publishedAt: string | null;
}

async function getPortfolio(slug: string): Promise<PortfolioData | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/portfolio/${slug}`, {
      next: { revalidate: 60 }, // ISR: revalidate every 60 seconds
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data ?? null;
  } catch {
    return null;
  }
}

// Dynamic metadata for SEO
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const portfolio = await getPortfolio(slug);
  if (!portfolio) {
    return { title: "Portfolio Not Found | LumiTab" };
  }

  const { profileData } = portfolio;
  const title = `${profileData.displayName}${profileData.title ? ` — ${profileData.title}` : ""} | LumiTab`;
  const description =
    profileData.bio?.slice(0, 160) ||
    `${profileData.displayName}'s portfolio on LumiTab`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "profile",
      ...(profileData.profileImage
        ? { images: [{ url: profileData.profileImage }] }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function PortfolioPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const portfolio = await getPortfolio(slug);

  if (!portfolio) {
    notFound();
  }

  return <PortfolioClient portfolio={portfolio} />;
}
