// ==================== USER TYPES ====================

export type UserRole = "USER" | "ADMIN";
export type PlanType = "BASIC" | "PRO" | "CUSTOM";

export interface User {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  role: UserRole;
  planType: PlanType;
  emailVerified: boolean;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// ==================== CARD TYPES ====================

export type CardStatus = "DRAFT" | "PUBLISHED" | "UNPUBLISHED";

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
  type: "hero" | "about" | "contact" | "portfolio" | "social" | "cta";
  visible: boolean;
  order: number;
}

export interface Card {
  id: string;
  userId: string;
  templateId: string;
  slug: string;
  status: CardStatus;
  profileData: ProfileData;
  styleData: StyleData | null;
  publishedAt: string | null;
  qrCodeUrl: string | null;
  createdAt: string;
  updatedAt: string;
  template?: Template;
}

// ==================== TEMPLATE TYPES ====================

export interface TemplateFeatures {
  allowImageUpload: boolean;
  allowSectionReorder: boolean;
  allowCustomColors: boolean;
  maxPortfolioItems: number;
}

export interface TemplateDefaultStyles {
  colorPalette: string;
  fontFamily: string;
  spacing: string;
  borderRadius: string;
}

export interface TemplateSection {
  id: string;
  type: "hero" | "about" | "contact" | "portfolio" | "social" | "cta";
  required: boolean;
  order: number;
  config: Record<string, unknown>;
}

export interface TemplateData {
  layout: "single-column" | "two-column" | "hero-centered" | "minimal";
  sections: TemplateSection[];
  defaultStyles: TemplateDefaultStyles;
  features: TemplateFeatures;
}

export interface Template {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  thumbnailUrl: string;
  previewUrl: string | null;
  templateData: TemplateData;
  planRequired: PlanType;
  isActive: boolean;
  isFeatured: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

// ==================== NOTIFICATION TYPES ====================

export type NotificationType =
  | "SYSTEM"
  | "PAYMENT"
  | "CUSTOM_REQUEST"
  | "SUPPORT";

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data: Record<string, unknown> | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

// ==================== SUBSCRIPTION TYPES ====================

export type SubscriptionStatus = "ACTIVE" | "PAUSED" | "CANCELLED" | "PAST_DUE";

export interface Subscription {
  id: string;
  userId: string;
  stripeSubscriptionId: string | null;
  stripePriceId: string | null;
  status: SubscriptionStatus;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
  updatedAt: string;
}

// ==================== CUSTOM REQUEST TYPES ====================

export type CustomRequestStatus =
  | "PENDING"
  | "ACCEPTED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "REJECTED";

export interface CustomRequest {
  id: string;
  userId: string;
  description: string;
  attachments: { url: string; filename: string }[] | null;
  desiredDueDate: string | null;
  budget: string | null;
  notes: string | null;
  status: CustomRequestStatus;
  adminNotes: string | null;
  assignedAdminId: string | null;
  deliveredTemplateId: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

// ==================== ANALYTICS TYPES ====================

export interface AnalyticsSummary {
  totalViews: number;
  totalClicks: number;
  totalScans: number;
  uniqueVisitors: number;
  viewsByDay: { date: string; count: number }[];
  clicksByType: { type: string; count: number }[];
  topCountries: { country: string; count: number }[];
  recentEvents: {
    id: string;
    eventType: string;
    country: string | null;
    city: string | null;
    createdAt: string;
  }[];
}

export interface OverviewStats {
  totalCards: number;
  totalViews: number;
  totalClicks: number;
  totalScans: number;
  viewsTrend: number;
  topCards: {
    id: string;
    slug: string;
    displayName: string;
    views: number;
    clicks: number;
  }[];
  viewsByDay: { date: string; count: number }[];
}

// Keep backward compat alias
export type CardAnalytics = AnalyticsSummary;

// ==================== API TYPES ====================

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ==================== ADMIN TYPES ====================

export interface AdminStats {
  totalUsers: number;
  activeSubscriptions: number;
  totalCards: number;
  publishedCards: number;
  pendingRequests: number;
  monthlyRevenue: number;
  recentSignups: {
    id: string;
    email: string;
    name: string | null;
    planType: PlanType;
    createdAt: string;
  }[];
  usersByPlan: { plan: PlanType; count: number }[];
}

export interface AdminUser {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  role: UserRole;
  planType: PlanType;
  emailVerified: boolean;
  createdAt: string;
  _count: {
    cards: number;
    customRequests: number;
  };
}

export interface AdminUserDetail {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  role: UserRole;
  planType: PlanType;
  emailVerified: boolean;
  stripeCustomerId: string | null;
  createdAt: string;
  updatedAt: string;
  subscription: {
    id: string;
    status: string;
    currentPeriodEnd: string | null;
    cancelAtPeriodEnd: boolean;
  } | null;
  _count: {
    cards: number;
    customRequests: number;
    notifications: number;
  };
  cards: {
    id: string;
    slug: string;
    status: CardStatus;
    profileData: ProfileData;
    createdAt: string;
  }[];
  customRequests: {
    id: string;
    description: string;
    status: CustomRequestStatus;
    createdAt: string;
  }[];
}

export interface AuditLog {
  id: string;
  actorId: string;
  targetId: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown> | null;
  ipAddress: string | null;
  createdAt: string;
  actor: { id: string; email: string; name: string | null };
  target: { id: string; email: string; name: string | null } | null;
}
