import { PrismaClient, PlanType, UserRole } from "@prisma/client";
import bcryptjs from "bcryptjs";

const prisma = new PrismaClient();

// ==================== TEMPLATE DEFINITIONS ====================

const templates = [
  // ============ BASIC TEMPLATES (4) ============
  {
    name: "Clean Minimal",
    slug: "clean-minimal",
    description:
      "A sleek, distraction-free layout perfect for professionals who let their work speak. Simple typography and generous whitespace.",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&h=400&fit=crop",
    previewUrl: null,
    planRequired: PlanType.BASIC,
    isActive: true,
    isFeatured: true,
    sortOrder: 1,
    templateData: {
      layout: "single-column",
      sections: [
        {
          id: "hero",
          type: "hero",
          required: true,
          order: 1,
          config: { showImage: true, alignment: "center" },
        },
        { id: "about", type: "about", required: true, order: 2, config: {} },
        {
          id: "contact",
          type: "contact",
          required: true,
          order: 3,
          config: {},
        },
        { id: "social", type: "social", required: false, order: 4, config: {} },
      ],
      defaultStyles: {
        colorPalette: "neutral",
        fontFamily: "Inter",
        spacing: "comfortable",
        borderRadius: "8px",
      },
      features: {
        allowImageUpload: true,
        allowSectionReorder: false,
        allowCustomColors: false,
        maxPortfolioItems: 3,
      },
    },
  },
  {
    name: "Bold Card",
    slug: "bold-card",
    description:
      "Stand out with vivid gradients and bold typography. Ideal for creatives and entrepreneurs who want to make a strong first impression.",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=600&h=400&fit=crop",
    previewUrl: null,
    planRequired: PlanType.BASIC,
    isActive: true,
    isFeatured: false,
    sortOrder: 2,
    templateData: {
      layout: "single-column",
      sections: [
        {
          id: "hero",
          type: "hero",
          required: true,
          order: 1,
          config: { showImage: true, alignment: "center", gradient: true },
        },
        { id: "about", type: "about", required: true, order: 2, config: {} },
        {
          id: "social",
          type: "social",
          required: false,
          order: 3,
          config: { style: "pill" },
        },
        {
          id: "contact",
          type: "contact",
          required: true,
          order: 4,
          config: {},
        },
      ],
      defaultStyles: {
        colorPalette: "vibrant",
        fontFamily: "Poppins",
        spacing: "compact",
        borderRadius: "16px",
      },
      features: {
        allowImageUpload: true,
        allowSectionReorder: false,
        allowCustomColors: false,
        maxPortfolioItems: 3,
      },
    },
  },
  {
    name: "Classic Professional",
    slug: "classic-professional",
    description:
      "A timeless, business-card style layout that exudes trust and professionalism. Perfect for consultants, lawyers, and executives.",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?w=600&h=400&fit=crop",
    previewUrl: null,
    planRequired: PlanType.BASIC,
    isActive: true,
    isFeatured: false,
    sortOrder: 3,
    templateData: {
      layout: "single-column",
      sections: [
        {
          id: "hero",
          type: "hero",
          required: true,
          order: 1,
          config: { showImage: true, alignment: "left" },
        },
        { id: "about", type: "about", required: true, order: 2, config: {} },
        {
          id: "contact",
          type: "contact",
          required: true,
          order: 3,
          config: { layout: "grid" },
        },
        { id: "social", type: "social", required: false, order: 4, config: {} },
      ],
      defaultStyles: {
        colorPalette: "slate",
        fontFamily: "Merriweather",
        spacing: "comfortable",
        borderRadius: "4px",
      },
      features: {
        allowImageUpload: true,
        allowSectionReorder: false,
        allowCustomColors: false,
        maxPortfolioItems: 3,
      },
    },
  },
  {
    name: "Starter Lite",
    slug: "starter-lite",
    description:
      "The fastest way to go live. A concise one-page layout with just the essentials — name, bio, contact, and social links.",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&h=400&fit=crop",
    previewUrl: null,
    planRequired: PlanType.BASIC,
    isActive: true,
    isFeatured: false,
    sortOrder: 4,
    templateData: {
      layout: "minimal",
      sections: [
        {
          id: "hero",
          type: "hero",
          required: true,
          order: 1,
          config: { showImage: true, alignment: "center", compact: true },
        },
        {
          id: "contact",
          type: "contact",
          required: true,
          order: 2,
          config: {},
        },
        { id: "social", type: "social", required: false, order: 3, config: {} },
      ],
      defaultStyles: {
        colorPalette: "default",
        fontFamily: "Inter",
        spacing: "compact",
        borderRadius: "8px",
      },
      features: {
        allowImageUpload: true,
        allowSectionReorder: false,
        allowCustomColors: false,
        maxPortfolioItems: 0,
      },
    },
  },

  // ============ PRO TEMPLATES (4) ============
  {
    name: "Portfolio Showcase",
    slug: "portfolio-showcase",
    description:
      "A rich, full-featured portfolio layout with image grid, project descriptions, and smooth-scroll sections. Built for designers and developers.",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop",
    previewUrl: null,
    planRequired: PlanType.PRO,
    isActive: true,
    isFeatured: true,
    sortOrder: 5,
    templateData: {
      layout: "two-column",
      sections: [
        {
          id: "hero",
          type: "hero",
          required: true,
          order: 1,
          config: { showImage: true, alignment: "center", fullWidth: true },
        },
        { id: "about", type: "about", required: true, order: 2, config: {} },
        {
          id: "portfolio",
          type: "portfolio",
          required: false,
          order: 3,
          config: { columns: 3, style: "masonry" },
        },
        { id: "social", type: "social", required: false, order: 4, config: {} },
        {
          id: "contact",
          type: "contact",
          required: true,
          order: 5,
          config: {},
        },
        {
          id: "cta",
          type: "cta",
          required: false,
          order: 6,
          config: { text: "Get in Touch" },
        },
      ],
      defaultStyles: {
        colorPalette: "violet",
        fontFamily: "Inter",
        spacing: "spacious",
        borderRadius: "12px",
      },
      features: {
        allowImageUpload: true,
        allowSectionReorder: true,
        allowCustomColors: true,
        maxPortfolioItems: 20,
      },
    },
  },
  {
    name: "Developer Hub",
    slug: "developer-hub",
    description:
      "Dark-themed, code-editor inspired layout for software engineers. Showcase projects, tech stack, and open-source contributions.",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&h=400&fit=crop",
    previewUrl: null,
    planRequired: PlanType.PRO,
    isActive: true,
    isFeatured: true,
    sortOrder: 6,
    templateData: {
      layout: "single-column",
      sections: [
        {
          id: "hero",
          type: "hero",
          required: true,
          order: 1,
          config: { showImage: true, alignment: "left", theme: "dark" },
        },
        { id: "about", type: "about", required: true, order: 2, config: {} },
        {
          id: "portfolio",
          type: "portfolio",
          required: false,
          order: 3,
          config: { columns: 2, style: "card" },
        },
        {
          id: "social",
          type: "social",
          required: false,
          order: 4,
          config: { style: "icon-grid" },
        },
        {
          id: "contact",
          type: "contact",
          required: true,
          order: 5,
          config: {},
        },
      ],
      defaultStyles: {
        colorPalette: "dark",
        fontFamily: "JetBrains Mono",
        spacing: "comfortable",
        borderRadius: "6px",
      },
      features: {
        allowImageUpload: true,
        allowSectionReorder: true,
        allowCustomColors: true,
        maxPortfolioItems: 20,
      },
    },
  },
  {
    name: "Creative Agency",
    slug: "creative-agency",
    description:
      "A two-column, magazine-style layout with hero images and asymmetric grids. Ideal for photographers, artists, and marketing pros.",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1542744094-3a31f272c490?w=600&h=400&fit=crop",
    previewUrl: null,
    planRequired: PlanType.PRO,
    isActive: true,
    isFeatured: false,
    sortOrder: 7,
    templateData: {
      layout: "two-column",
      sections: [
        {
          id: "hero",
          type: "hero",
          required: true,
          order: 1,
          config: { showImage: true, alignment: "center", style: "split" },
        },
        { id: "about", type: "about", required: true, order: 2, config: {} },
        {
          id: "portfolio",
          type: "portfolio",
          required: false,
          order: 3,
          config: { columns: 2, style: "asymmetric" },
        },
        { id: "social", type: "social", required: false, order: 4, config: {} },
        {
          id: "contact",
          type: "contact",
          required: true,
          order: 5,
          config: {},
        },
        {
          id: "cta",
          type: "cta",
          required: false,
          order: 6,
          config: { text: "Start a Project" },
        },
      ],
      defaultStyles: {
        colorPalette: "rose",
        fontFamily: "DM Sans",
        spacing: "spacious",
        borderRadius: "16px",
      },
      features: {
        allowImageUpload: true,
        allowSectionReorder: true,
        allowCustomColors: true,
        maxPortfolioItems: 20,
      },
    },
  },
  {
    name: "Executive Suite",
    slug: "executive-suite",
    description:
      "Elegant, typography-driven layout with full-page hero and rich content sections. Built for senior leaders, founders, and consultants.",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&h=400&fit=crop",
    previewUrl: null,
    planRequired: PlanType.PRO,
    isActive: true,
    isFeatured: false,
    sortOrder: 8,
    templateData: {
      layout: "hero-centered",
      sections: [
        {
          id: "hero",
          type: "hero",
          required: true,
          order: 1,
          config: { showImage: true, alignment: "center", fullHeight: true },
        },
        {
          id: "about",
          type: "about",
          required: true,
          order: 2,
          config: { style: "editorial" },
        },
        {
          id: "portfolio",
          type: "portfolio",
          required: false,
          order: 3,
          config: { columns: 2, style: "detailed" },
        },
        { id: "social", type: "social", required: false, order: 4, config: {} },
        {
          id: "contact",
          type: "contact",
          required: true,
          order: 5,
          config: {},
        },
        {
          id: "cta",
          type: "cta",
          required: false,
          order: 6,
          config: { text: "Schedule a Meeting" },
        },
      ],
      defaultStyles: {
        colorPalette: "gold",
        fontFamily: "Playfair Display",
        spacing: "spacious",
        borderRadius: "0px",
      },
      features: {
        allowImageUpload: true,
        allowSectionReorder: true,
        allowCustomColors: true,
        maxPortfolioItems: 20,
      },
    },
  },
];

// ==================== SEED FUNCTION ====================

async function main() {
  console.log("🌱 Starting database seed...\n");

  // --------------------------------------------------
  // 1. Seed Templates
  // --------------------------------------------------
  console.log("📋 Seeding templates...");
  let created = 0;
  let skipped = 0;

  for (const tpl of templates) {
    const existing = await prisma.template.findUnique({
      where: { slug: tpl.slug },
    });

    if (existing) {
      skipped++;
      console.log(`   ⏭  Template "${tpl.name}" already exists — skipped`);
      continue;
    }

    await prisma.template.create({ data: tpl });
    created++;
    console.log(`   ✅ Created template: ${tpl.name} (${tpl.planRequired})`);
  }

  console.log(`   → Templates: ${created} created, ${skipped} skipped\n`);

  // --------------------------------------------------
  // 2. Seed Admin User (if not exists)
  // --------------------------------------------------
  console.log("👤 Seeding admin user...");

  const adminEmail = "admin@lumitab.in";
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (existingAdmin) {
    console.log(`   ⏭  Admin user already exists — skipped\n`);
  } else {
    const adminPasswordHash = await bcryptjs.hash("Admin@123", 12);
    await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash: adminPasswordHash,
        name: "LumiTab Admin",
        role: UserRole.ADMIN,
        planType: PlanType.CUSTOM,
        emailVerified: true,
        emailVerifiedAt: new Date(),
      },
    });
    console.log(
      `   ✅ Created admin user: ${adminEmail} (password: Admin@123)\n`,
    );
  }

  // --------------------------------------------------
  // 3. Seed Demo User (if not exists)
  // --------------------------------------------------
  console.log("👤 Seeding demo user...");

  const demoEmail = "demo@lumitab.in";
  const existingDemo = await prisma.user.findUnique({
    where: { email: demoEmail },
  });

  if (existingDemo) {
    console.log(`   ⏭  Demo user already exists — skipped\n`);
  } else {
    const demoPasswordHash = await bcryptjs.hash("Demo@123", 12);
    await prisma.user.create({
      data: {
        email: demoEmail,
        passwordHash: demoPasswordHash,
        name: "Demo User",
        role: UserRole.USER,
        planType: PlanType.BASIC,
        emailVerified: true,
        emailVerifiedAt: new Date(),
      },
    });
    console.log(`   ✅ Created demo user: ${demoEmail} (password: Demo@123)\n`);
  }

  console.log("🎉 Seed completed successfully!");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error("❌ Seed failed:", error);
    await prisma.$disconnect();
    process.exit(1);
  });
