"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Starting database seed...');
    // Create admin user
    const adminPassword = await bcryptjs_1.default.hash('admin123456', 12);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@lumitab.in' },
        update: {},
        create: {
            email: 'admin@lumitab.in',
            passwordHash: adminPassword,
            name: 'Admin User',
            role: 'ADMIN',
            emailVerified: true,
            emailVerifiedAt: new Date(),
            planType: client_1.PlanType.CUSTOM,
        },
    });
    console.log('✅ Admin user created:', admin.email);
    // Create demo user
    const demoPassword = await bcryptjs_1.default.hash('demo123456', 12);
    const demoUser = await prisma.user.upsert({
        where: { email: 'demo@lumitab.in' },
        update: {},
        create: {
            email: 'demo@lumitab.in',
            passwordHash: demoPassword,
            name: 'Demo User',
            role: 'USER',
            emailVerified: true,
            emailVerifiedAt: new Date(),
            planType: client_1.PlanType.PRO,
        },
    });
    console.log('✅ Demo user created:', demoUser.email);
    // Create templates
    const templates = [
        {
            name: 'Minimal',
            slug: 'minimal',
            description: 'A clean, minimalist design perfect for professionals',
            thumbnailUrl: 'https://placehold.co/400x300/6366f1/ffffff?text=Minimal',
            planRequired: client_1.PlanType.BASIC,
            isActive: true,
            isFeatured: true,
            sortOrder: 1,
            templateData: {
                layout: 'single-column',
                sections: [
                    { id: 'hero', type: 'hero', required: true, order: 1 },
                    { id: 'about', type: 'about', required: true, order: 2 },
                    { id: 'contact', type: 'contact', required: true, order: 3 },
                ],
                defaultStyles: {
                    colorPalette: 'slate',
                    fontFamily: 'inter',
                    spacing: 'comfortable',
                    borderRadius: 'rounded',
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
            name: 'Modern',
            slug: 'modern',
            description: 'Contemporary layout with bold typography and vibrant colors',
            thumbnailUrl: 'https://placehold.co/400x300/8b5cf6/ffffff?text=Modern',
            planRequired: client_1.PlanType.BASIC,
            isActive: true,
            isFeatured: true,
            sortOrder: 2,
            templateData: {
                layout: 'two-column',
                sections: [
                    { id: 'hero', type: 'hero', required: true, order: 1 },
                    { id: 'about', type: 'about', required: true, order: 2 },
                    { id: 'portfolio', type: 'portfolio', required: false, order: 3 },
                    { id: 'contact', type: 'contact', required: true, order: 4 },
                ],
                defaultStyles: {
                    colorPalette: 'violet',
                    fontFamily: 'poppins',
                    spacing: 'comfortable',
                    borderRadius: 'rounded-lg',
                },
                features: {
                    allowImageUpload: true,
                    allowSectionReorder: false,
                    allowCustomColors: false,
                    maxPortfolioItems: 5,
                },
            },
        },
        {
            name: 'Classic',
            slug: 'classic',
            description: 'Traditional business card style with elegant touches',
            thumbnailUrl: 'https://placehold.co/400x300/10b981/ffffff?text=Classic',
            planRequired: client_1.PlanType.BASIC,
            isActive: true,
            isFeatured: false,
            sortOrder: 3,
            templateData: {
                layout: 'hero-centered',
                sections: [
                    { id: 'hero', type: 'hero', required: true, order: 1 },
                    { id: 'about', type: 'about', required: true, order: 2 },
                    { id: 'social', type: 'social', required: false, order: 3 },
                    { id: 'contact', type: 'contact', required: true, order: 4 },
                ],
                defaultStyles: {
                    colorPalette: 'emerald',
                    fontFamily: 'georgia',
                    spacing: 'relaxed',
                    borderRadius: 'rounded',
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
            name: 'Creative Pro',
            slug: 'creative-pro',
            description: 'Showcase your creative work with full customization',
            thumbnailUrl: 'https://placehold.co/400x300/f59e0b/ffffff?text=Creative+Pro',
            planRequired: client_1.PlanType.PRO,
            isActive: true,
            isFeatured: true,
            sortOrder: 4,
            templateData: {
                layout: 'single-column',
                sections: [
                    { id: 'hero', type: 'hero', required: true, order: 1 },
                    { id: 'portfolio', type: 'portfolio', required: true, order: 2 },
                    { id: 'about', type: 'about', required: true, order: 3 },
                    { id: 'social', type: 'social', required: false, order: 4 },
                    { id: 'contact', type: 'contact', required: true, order: 5 },
                ],
                defaultStyles: {
                    colorPalette: 'amber',
                    fontFamily: 'montserrat',
                    spacing: 'comfortable',
                    borderRadius: 'rounded-xl',
                },
                features: {
                    allowImageUpload: true,
                    allowSectionReorder: true,
                    allowCustomColors: true,
                    maxPortfolioItems: 12,
                },
            },
        },
        {
            name: 'Executive Pro',
            slug: 'executive-pro',
            description: 'Premium design for C-level executives and business leaders',
            thumbnailUrl: 'https://placehold.co/400x300/3b82f6/ffffff?text=Executive+Pro',
            planRequired: client_1.PlanType.PRO,
            isActive: true,
            isFeatured: true,
            sortOrder: 5,
            templateData: {
                layout: 'two-column',
                sections: [
                    { id: 'hero', type: 'hero', required: true, order: 1 },
                    { id: 'about', type: 'about', required: true, order: 2 },
                    { id: 'portfolio', type: 'portfolio', required: false, order: 3 },
                    { id: 'cta', type: 'cta', required: false, order: 4 },
                    { id: 'contact', type: 'contact', required: true, order: 5 },
                ],
                defaultStyles: {
                    colorPalette: 'blue',
                    fontFamily: 'playfair',
                    spacing: 'relaxed',
                    borderRadius: 'rounded-lg',
                },
                features: {
                    allowImageUpload: true,
                    allowSectionReorder: true,
                    allowCustomColors: true,
                    maxPortfolioItems: 10,
                },
            },
        },
        {
            name: 'Developer Pro',
            slug: 'developer-pro',
            description: 'Tech-focused layout with code highlights and project showcases',
            thumbnailUrl: 'https://placehold.co/400x300/06b6d4/ffffff?text=Developer+Pro',
            planRequired: client_1.PlanType.PRO,
            isActive: true,
            isFeatured: false,
            sortOrder: 6,
            templateData: {
                layout: 'single-column',
                sections: [
                    { id: 'hero', type: 'hero', required: true, order: 1 },
                    { id: 'portfolio', type: 'portfolio', required: true, order: 2 },
                    { id: 'about', type: 'about', required: true, order: 3 },
                    { id: 'social', type: 'social', required: true, order: 4 },
                    { id: 'contact', type: 'contact', required: true, order: 5 },
                ],
                defaultStyles: {
                    colorPalette: 'cyan',
                    fontFamily: 'jetbrains',
                    spacing: 'compact',
                    borderRadius: 'rounded',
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
    for (const template of templates) {
        const created = await prisma.template.upsert({
            where: { slug: template.slug },
            update: {},
            create: template,
        });
        console.log(`✅ Template created: ${created.name}`);
    }
    // Create a sample card for demo user
    const demoCard = await prisma.card.create({
        data: {
            userId: demoUser.id,
            templateId: (await prisma.template.findFirst({ where: { slug: 'modern' } })).id,
            slug: 'john-doe',
            status: 'PUBLISHED',
            profileData: {
                displayName: 'John Doe',
                title: 'Full Stack Developer',
                bio: 'Passionate about building great web experiences. 5+ years of experience in React, Node.js, and TypeScript.',
                email: 'john@example.com',
                phone: '+91 98765 43210',
                website: 'https://johndoe.dev',
                location: 'Bangalore, India',
                company: 'Tech Corp',
                profileImage: 'https://placehold.co/400x400/6366f1/ffffff?text=JD',
                socialLinks: [
                    { platform: 'LinkedIn', url: 'https://linkedin.com/in/johndoe' },
                    { platform: 'GitHub', url: 'https://github.com/johndoe' },
                    { platform: 'Twitter', url: 'https://twitter.com/johndoe' },
                ],
                portfolioItems: [
                    {
                        title: 'E-commerce Platform',
                        description: 'Built a scalable e-commerce platform handling 10K+ daily users',
                        url: 'https://example.com/project1',
                        image: 'https://placehold.co/600x400/8b5cf6/ffffff?text=Project+1',
                    },
                    {
                        title: 'Mobile Banking App',
                        description: 'Developed a secure mobile banking application with React Native',
                        url: 'https://example.com/project2',
                        image: 'https://placehold.co/600x400/10b981/ffffff?text=Project+2',
                    },
                ],
            },
            styleData: {
                colorPalette: 'violet',
                fontFamily: 'poppins',
                spacing: 'comfortable',
                borderRadius: 'rounded-lg',
            },
            publishedAt: new Date(),
            qrCodeUrl: 'https://placehold.co/300x300?text=QR+Code',
        },
    });
    console.log(`✅ Demo card created: /p/${demoCard.slug}`);
    console.log('');
    console.log('🎉 Seed completed successfully!');
    console.log('');
    console.log('📝 Login credentials:');
    console.log('   Admin: admin@lumitab.in / admin123456');
    console.log('   Demo:  demo@lumitab.in / demo123456');
    console.log('');
    console.log('🔗 Demo portfolio: /p/john-doe');
}
main()
    .then(async () => {
    await prisma.$disconnect();
})
    .catch(async (e) => {
    console.error('❌ Seed failed:', e);
    await prisma.$disconnect();
    process.exit(1);
});
//# sourceMappingURL=seed.js.map