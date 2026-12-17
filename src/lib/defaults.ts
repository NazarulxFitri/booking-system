import type {
  AvailabilitySchedule,
  Booking,
  HomePageContent,
  Offering,
  ServicesPageContent,
  SiteConfig,
} from '@/types';

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  companyName: 'Aurelia Studio',
  tagline: 'Modern Wellness & Lifestyle',
  logoUrl: '',
  theme: {
    primaryColor: '#1B4332',
    secondaryColor: '#D4A373',
    backgroundColor: '#FAF9F6',
    surfaceColor: '#FFFFFF',
    mode: 'light',
  },
  header: {
    homeLabel: 'Home',
    servicesLabel: 'Services & Products',
    ctaText: 'Book Now',
  },
  footer: {
    description:
      'Thoughtfully crafted treatments and botanical essentials designed to restore calm, balance, and everyday confidence.',
    copyrightText: '© 2026 Aurelia Studio. All rights reserved.',
  },
  contact: {
    phone: '+60 12-345 6789',
    email: 'hello@aureliastudio.my',
    address: 'No. 28, Jalan Telawi 3, Bangsar, 59100 Kuala Lumpur',
    businessHoursSummary: 'Mon – Sat: 9:00 AM – 6:00 PM (Sun Closed)',
    whatsappUrl: 'https://wa.me/60123456789',
    instagramUrl: 'https://instagram.com',
    facebookUrl: 'https://facebook.com',
  },
  seo: {
    siteTitle: 'Aurelia Studio — Online Booking & Company Website',
    servicesPageTitle: 'Services & Products | Aurelia Studio',
    adminPageTitle: 'Admin Panel | Aurelia Studio',
    metaDescription:
      'Book tailored wellness services online with real-time slot availability or reserve curated studio essentials in RM. Instant confirmation, zero waiting.',
    servicesMetaDescription:
      'Browse our full catalog of bookable services and curated products with transparent RM pricing and instant online booking.',
    keywords: 'online booking, appointment booking, wellness studio, Kuala Lumpur, Malaysia',
    ogImageUrl: '',
    faviconUrl: '',
    canonicalUrl: '',
    robotsIndex: true,
  },
};

export const DEFAULT_HOME_CONTENT: HomePageContent = {
  hero: {
    badgeText: 'Instant Online Booking · Kuala Lumpur',
    title: 'Elevate Your Everyday Ritual with Seamless Booking',
    subtitle:
      'Reserve tailored wellness sessions or shop our curated studio essentials online. Instant confirmation, transparent RM pricing, and zero waiting.',
    ctaText: 'Explore & Book Now',
    secondaryCtaText: 'Browse Services',
    imageUrl: '/placeholders/hero-studio.svg',
  },
  about: {
    eyebrow: 'WHY CHOOSE US',
    title: 'Crafted Experience, Effortless Scheduling',
    body: 'Whether you are visiting our Bangsar studio for a restorative session or picking up small-batch essentials, every detail is designed around your comfort and schedule.',
    imageUrl: '/placeholders/about-studio.svg',
    highlights: [
      {
        id: 'h1',
        title: 'Certified Specialists',
        description:
          'Every treatment is delivered by trained practitioners using gentle, skin-safe botanicals.',
        icon: 'verified',
      },
      {
        id: 'h2',
        title: 'Real-Time Availability',
        description:
          'See open slots immediately and lock in your appointment with instant confirmation.',
        icon: 'schedule',
      },
      {
        id: 'h3',
        title: 'Transparent RM Pricing',
        description:
          'No hidden fees or complicated packages. Pay conveniently when you visit our studio.',
        icon: 'star',
      },
    ],
  },
  featured: {
    eyebrow: 'FEATURED OFFERINGS',
    title: 'Popular Services & Studio Essentials',
    subtitle:
      'Book an upcoming time slot for our signature treatments or reserve our curated products in seconds.',
    viewAllText: 'View All Services & Products',
  },
  ctaBanner: {
    title: 'Ready to Reserve Your Next Session?',
    body: 'Pick your preferred service, choose an available time slot, and receive instant confirmation — no account required.',
    buttonText: 'Book an Appointment',
  },
};

export const DEFAULT_SERVICES_CONTENT: ServicesPageContent = {
  eyebrow: 'OUR CATALOG',
  title: 'Services & Curated Products',
  subtitle:
    'Book a date and time slot for our studio services, or reserve our hand-selected products for pickup.',
  bannerImageUrl: '/placeholders/services-banner.svg',
  emptyMessage: 'No services or products are currently available. Please check back soon!',
};

const nowIso = new Date().toISOString();

export const DEFAULT_OFFERINGS: Offering[] = [
  {
    id: 'srv-signature-facial',
    isService: true,
    name: 'Signature Botanical Facial',
    description:
      'A deeply hydrating 60-minute facial combining gentle enzymatic exfoliation, lymphatic drainage massage, and soothing botanical serum.',
    price: 168,
    durationMinutes: 60,
    imageUrl: '/placeholders/service-facial.svg',
    isActive: true,
    isFeatured: true,
    sortOrder: 1,
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    id: 'srv-aromatherapy-massage',
    isService: true,
    name: 'Aromatherapy Deep Relief Massage',
    description:
      'Full-body tension release using warm essential oils tailored to ease neck, shoulder, and lower back stiffness.',
    price: 210,
    durationMinutes: 90,
    imageUrl: '/placeholders/service-massage.svg',
    isActive: true,
    isFeatured: true,
    sortOrder: 2,
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    id: 'srv-scalp-therapy',
    isService: true,
    name: 'Revitalising Head & Scalp Therapy',
    description:
      'Calming acupressure scalp massage with rosemary mist and warm steam towel compress to refresh tired minds.',
    price: 115,
    durationMinutes: 45,
    imageUrl: '/placeholders/service-scalp.svg',
    isActive: true,
    isFeatured: false,
    sortOrder: 3,
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    id: 'prd-repair-serum',
    isService: false,
    name: 'Botanical Glow Repair Serum (30ml)',
    description:
      'Lightweight daily serum formulated with niacinamide, centella, and cold-pressed camellia oil for radiant, balanced skin.',
    price: 89,
    durationMinutes: 0,
    imageUrl: '/placeholders/product-serum.svg',
    isActive: true,
    isFeatured: true,
    sortOrder: 4,
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    id: 'prd-cedar-candle',
    isService: false,
    name: 'Cedarwood & Bergamot Soy Candle',
    description:
      'Hand-poured natural soy wax candle with crisp bergamot and warm Atlas cedarwood notes. Up to 45 hours burn time.',
    price: 65,
    durationMinutes: 0,
    imageUrl: '/placeholders/product-candle.svg',
    isActive: true,
    isFeatured: false,
    sortOrder: 5,
    createdAt: nowIso,
    updatedAt: nowIso,
  },
];

export const DEFAULT_AVAILABILITY: AvailabilitySchedule = {
  slotIntervalMinutes: 60,
  weeklyHours: {
    mon: { isOpen: true, openTime: '09:00', closeTime: '18:00' },
    tue: { isOpen: true, openTime: '09:00', closeTime: '18:00' },
    wed: { isOpen: true, openTime: '09:00', closeTime: '18:00' },
    thu: { isOpen: true, openTime: '09:00', closeTime: '18:00' },
    fri: { isOpen: true, openTime: '09:00', closeTime: '18:00' },
    sat: { isOpen: true, openTime: '10:00', closeTime: '17:00' },
    sun: { isOpen: false, openTime: '10:00', closeTime: '16:00' },
  },
  blockedDates: [],
};

export const DEFAULT_BOOKINGS: Booking[] = [];
