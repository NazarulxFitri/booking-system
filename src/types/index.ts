export type ButtonRadiusPreset = 'sharp' | 'rounded' | 'soft' | 'pill';
export type ButtonShadowPreset = 'none' | 'subtle' | 'elevated';
export type CardRadiusPreset = 'sharp' | 'rounded' | 'extra';
export type CardStylePreset = 'outlined' | 'elevated' | 'flat';
export type FontStylePreset = 'modern' | 'editorial' | 'geometric' | 'classic';

export interface SiteButtonThemeConfig {
  primaryBg: string;
  primaryText: string;
  primaryHoverBg: string;
  secondaryBg: string;
  secondaryText: string;
  secondaryHoverBg: string;
  outlinedBorderColor: string;
  outlinedTextColor: string;
  radius: ButtonRadiusPreset;
  shadow: ButtonShadowPreset;
  uppercase: boolean;
}

export interface SiteUiThemeConfig {
  fontStyle: FontStylePreset;
  cardRadius: CardRadiusPreset;
  cardStyle: CardStylePreset;
  textColor: string;
  mutedTextColor: string;
}

export interface SiteThemeConfig {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  surfaceColor: string;
  mode: 'light' | 'dark';
  buttons: SiteButtonThemeConfig;
  ui: SiteUiThemeConfig;
}

export interface SiteSeoConfig {
  siteTitle: string;
  servicesPageTitle: string;
  adminPageTitle: string;
  metaDescription: string;
  servicesMetaDescription: string;
  keywords: string;
  ogImageUrl: string;
  faviconUrl: string;
  canonicalUrl: string;
  robotsIndex: boolean;
}

export interface SiteConfig {
  companyName: string;
  tagline: string;
  logoUrl: string;
  theme: SiteThemeConfig;
  header: {
    homeLabel: string;
    servicesLabel: string;
    ctaText: string;
  };
  footer: {
    description: string;
    copyrightText: string;
  };
  contact: {
    phone: string;
    email: string;
    address: string;
    businessHoursSummary: string;
    whatsappUrl: string;
    instagramUrl: string;
    facebookUrl: string;
  };
  seo: SiteSeoConfig;
}

export type HighlightIconKey = 'verified' | 'schedule' | 'support' | 'star';

export interface HomeHighlight {
  id: string;
  title: string;
  description: string;
  icon: HighlightIconKey;
}

export interface HomePageContent {
  hero: {
    badgeText: string;
    title: string;
    subtitle: string;
    ctaText: string;
    secondaryCtaText: string;
    imageUrl: string;
  };
  about: {
    eyebrow: string;
    title: string;
    body: string;
    imageUrl: string;
    highlights: HomeHighlight[];
  };
  featured: {
    eyebrow: string;
    title: string;
    subtitle: string;
    viewAllText: string;
  };
  ctaBanner: {
    title: string;
    body: string;
    buttonText: string;
  };
}

export interface ServicesPageContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  bannerImageUrl: string;
  emptyMessage: string;
}

export interface Offering {
  id: string;
  isService: boolean;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  imageUrl: string;
  isActive: boolean;
  isFeatured: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export type OfferingInput = Omit<Offering, 'id' | 'createdAt' | 'updatedAt'>;

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface DaySchedule {
  isOpen: boolean;
  openTime: string; // "09:00"
  closeTime: string; // "18:00"
}

export interface AvailabilitySchedule {
  slotIntervalMinutes: number;
  weeklyHours: Record<DayKey, DaySchedule>;
  blockedDates: string[]; // ["2026-12-25"]
}

export type BookingStatus = 'confirmed' | 'completed' | 'cancelled';

export interface Booking {
  id: string;
  referenceCode: string;
  offeringId: string;
  offeringName: string;
  offeringType: 'service' | 'product';
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  bookingDate: string | null; // "YYYY-MM-DD" for services
  timeSlot: string | null; // "HH:mm" for services
  durationMinutes: number | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  notes: string;
  status: BookingStatus;
  slotLockId: string | null;
  createdAt: string;
}

export interface CreateBookingInput {
  offering: Offering;
  quantity: number;
  bookingDate: string | null;
  timeSlot: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  notes: string;
}
