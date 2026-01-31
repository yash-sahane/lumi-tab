import { UserRole, PlanType, CardStatus, CustomRequestStatus, NotificationType } from '@prisma/client';
export { UserRole, PlanType, CardStatus, CustomRequestStatus, NotificationType };
export interface UserPublic {
    id: string;
    email: string;
    name: string | null;
    avatarUrl: string | null;
    role: UserRole;
    planType: PlanType;
    emailVerified: boolean;
    createdAt: Date;
}
export interface UserWithPlan extends UserPublic {
    subscription: {
        status: string;
        currentPeriodEnd: Date | null;
    } | null;
}
export interface ProfileData {
    displayName: string;
    title?: string;
    bio?: string;
    email: string;
    phone?: string;
    website?: string;
    location?: string;
    company?: string;
    profileImage?: string;
    socialLinks: SocialLink[];
    portfolioItems: PortfolioItem[];
}
export interface SocialLink {
    platform: string;
    url: string;
}
export interface PortfolioItem {
    id: string;
    title: string;
    description?: string;
    url?: string;
    image?: string;
}
export interface StyleData {
    colorPalette: string;
    fontFamily: string;
    spacingPreset: string;
    layout?: string;
    sections?: SectionConfig[];
    backgroundImage?: string;
    customCSS?: string;
}
export interface SectionConfig {
    id: string;
    type: 'hero' | 'about' | 'contact' | 'portfolio' | 'social' | 'cta';
    visible: boolean;
    order: number;
}
export interface TemplateData {
    layout: 'single-column' | 'two-column' | 'hero-centered' | 'minimal';
    sections: TemplateSectionConfig[];
    defaultStyles: {
        colorPalette: string;
        fontFamily: string;
        spacing: string;
        borderRadius: string;
    };
    features: {
        allowImageUpload: boolean;
        allowSectionReorder: boolean;
        allowCustomColors: boolean;
        maxPortfolioItems: number;
    };
}
export interface TemplateSectionConfig {
    id: string;
    type: 'hero' | 'about' | 'contact' | 'portfolio' | 'social' | 'cta';
    required: boolean;
    order: number;
    config: Record<string, unknown>;
}
export interface PaginationParams {
    page: number;
    limit: number;
}
export interface PaginatedResult<T> {
    data: T[];
    meta: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
export interface TokenPair {
    accessToken: string;
    refreshToken: string;
}
export interface AuthResponse {
    user: UserPublic;
    tokens: TokenPair;
}
export interface AnalyticsEvent {
    eventType: 'scan' | 'view' | 'click_email' | 'click_phone' | 'click_social' | 'click_portfolio' | 'download_vcard';
    eventData?: Record<string, unknown>;
    ipAddress?: string;
    userAgent?: string;
}
export interface CardAnalyticsSummary {
    totalScans: number;
    totalViews: number;
    totalClicks: number;
    clicksByType: Record<string, number>;
    scansByDate: {
        date: string;
        count: number;
    }[];
}
export interface CreateNotificationData {
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    data?: Record<string, unknown>;
}
//# sourceMappingURL=index.d.ts.map