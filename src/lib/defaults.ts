import type {
  AvailabilitySchedule,
  Booking,
  HomePageContent,
  Offering,
  ServicesPageContent,
  SiteConfig,
} from '@/types';

const IMG_HERO_CAT =
  'https://res.cloudinary.com/fa0i3lli/image/upload/v1797503618/booking-systems/demo/kbgzxdvmg9qsqdhr36si.jpg';
const IMG_ABOUT_PETS =
  'https://res.cloudinary.com/fa0i3lli/image/upload/v1797503633/booking-systems/demo/pzdtuehxgqcj2qttvt5c.avif';
const IMG_GROOMING =
  'https://res.cloudinary.com/fa0i3lli/image/upload/v1797504006/booking-systems/demo/rfk7udw62yhdashy76es.jpg';
const IMG_NEUTERING =
  'https://res.cloudinary.com/fa0i3lli/image/upload/v1797504102/booking-systems/demo/g7aibfxg2wq93walx0oi.jpg';
const IMG_CAT_PEEK =
  'https://res.cloudinary.com/fa0i3lli/image/upload/v1797699438/booking-systems/demo/ti5qj8kuxbs71rhv1ocg.jpg';
const IMG_CAT_CREAM =
  'https://res.cloudinary.com/fa0i3lli/image/upload/v1797699444/booking-systems/demo/dzqtxx0b3p80jurwttoj.jpg';

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  companyName: 'Pawfect Care',
  tagline: 'Pet Grooming, Boarding & Wellness',
  logoUrl: '',
  theme: {
    primaryColor: '#B87A82',
    secondaryColor: '#EDE0D4',
    backgroundColor: '#FFF8F0',
    surfaceColor: '#FFFFFF',
    mode: 'light',
    buttons: {
      primaryBg: '#FADADD',
      primaryText: '#3D2E2E',
      primaryHoverBg: '#F2C4C9',
      secondaryBg: '#EDE0D4',
      secondaryText: '#3D2E2E',
      secondaryHoverBg: '#E0CEBE',
      outlinedBorderColor: '#B8B8B8',
      outlinedTextColor: '#3D2E2E',
      radius: 'soft',
      shadow: 'none',
      uppercase: false,
    },
    ui: {
      fontStyle: 'editorial',
      cardRadius: 'rounded',
      cardStyle: 'outlined',
      textColor: '#3D2E2E',
      mutedTextColor: '#7A7270',
    },
  },
  header: {
    homeLabel: 'Home',
    servicesLabel: 'Services & Products',
    ctaText: 'Book Now',
  },
  footer: {
    description:
      'Gentle pet grooming, vet-supervised neutering, cozy air-conditioned boarding, and preventative deworming designed around your pet’s comfort and safety.',
    copyrightText: '© 2026 Pawfect Care. All rights reserved.',
  },
  contact: {
    phone: '+60 12-345 6789',
    email: 'hello@pawfectcare.my',
    address: 'No. 28, Jalan Telawi 3, Bangsar, 59100 Kuala Lumpur',
    businessHoursSummary: 'Mon – Sat: 9:00 AM – 6:00 PM (Sun Closed)',
    whatsappUrl: 'https://wa.me/60123456789',
    instagramUrl: 'https://instagram.com',
    facebookUrl: 'https://facebook.com',
  },
  seo: {
    siteTitle: 'Pawfect Care — Pet Grooming, Boarding, Neutering & Worming Booking',
    servicesPageTitle: 'Pet Services & Essentials | Pawfect Care',
    adminPageTitle: 'Admin Panel | Pawfect Care',
    metaDescription:
      'Book pet grooming, safe neutering, cozy boarding stays, and routine deworming online with real-time slot availability and transparent RM pricing.',
    servicesMetaDescription:
      'Explore our full pet service menu — grooming, neutering, boarding, and worming — plus curated pet care essentials in RM.',
    keywords:
      'pet grooming, cat boarding, pet neutering, pet deworming, pet service booking, Kuala Lumpur, Malaysia',
    ogImageUrl: IMG_HERO_CAT,
    faviconUrl: '',
    canonicalUrl: '',
    robotsIndex: true,
  },
};

export const DEFAULT_HOME_CONTENT: HomePageContent = {
  hero: {
    badgeText: 'Instant Online Pet Booking · Kuala Lumpur',
    title: 'Gentle, Loving Care for Every Furry Friend',
    subtitle:
      'Book pet grooming, safe neutering appointments, cozy boarding stays, and routine deworming online. Instant confirmation, transparent RM pricing, and zero waiting.',
    ctaText: 'Book a Pet Service',
    secondaryCtaText: 'Browse Services',
    imageUrl: IMG_HERO_CAT,
  },
  about: {
    eyebrow: 'WHY PET PARENTS TRUST US',
    title: 'Stress-Free Visits, Tailored Pet Care',
    body: 'Whether your cat or dog is coming in for a refreshing grooming spa, vet-supervised neutering, a cozy boarding stay, or routine deworming, our trained pet handlers keep every visit calm, hygienic, and full of love.',
    imageUrl: IMG_ABOUT_PETS,
    highlights: [
      {
        id: 'h1',
        title: 'Trained Handlers & Vet Care',
        description:
          'Fear-free handling by experienced groomers and licensed vet partners for cats and dogs of every temperament.',
        icon: 'verified',
      },
      {
        id: 'h2',
        title: 'Real-Time Slot Booking',
        description:
          'See open appointment slots immediately and lock in your pet’s drop-off time with instant confirmation.',
        icon: 'schedule',
      },
      {
        id: 'h3',
        title: 'Transparent RM Pricing',
        description:
          'Clear, upfront pricing with no hidden surcharges. Pay conveniently when you drop off or pick up your pet.',
        icon: 'star',
      },
    ],
  },
  featured: {
    eyebrow: 'FEATURED PET SERVICES',
    title: 'Popular Grooming, Boarding & Wellness Care',
    subtitle:
      'Reserve a date and time slot for grooming, neutering, boarding, or deworming — or pick up gentle pet care essentials.',
    viewAllText: 'View All Services & Products',
  },
  ctaBanner: {
    title: 'Ready to Pamper Your Pet?',
    body: 'Pick a service, select an open date and time slot, and get instant booking confirmation — no account required.',
    buttonText: 'Book an Appointment',
  },
};

export const DEFAULT_SERVICES_CONTENT: ServicesPageContent = {
  eyebrow: 'PET CARE MENU',
  title: 'Pet Services & Care Essentials',
  subtitle:
    'Book a date and time slot for grooming, neutering, boarding, or worming — or reserve our curated pet essentials for pickup.',
  bannerImageUrl: IMG_CAT_PEEK,
  emptyMessage: 'No pet services or products are currently available. Please check back soon!',
};

const nowIso = new Date().toISOString();

export const DEFAULT_OFFERINGS: Offering[] = [
  {
    id: 'srv-pet-grooming',
    isService: true,
    name: 'Full Pet Grooming',
    description:
      'Complete spa bath with hypoallergenic shampoo, gentle blow-dry, full coat brushing, nail trimming, ear cleaning, and sanitary trim for cats & dogs.',
    price: 120,
    durationMinutes: 90,
    imageUrl: IMG_GROOMING,
    isActive: true,
    isFeatured: true,
    sortOrder: 1,
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    id: 'srv-pet-neutering',
    isService: true,
    name: 'Pet Neutering & Spaying',
    description:
      'Safe vet-supervised neutering/spaying package including pre-procedure health check, sterile surgery, pain relief, and post-op care guidance.',
    price: 180,
    durationMinutes: 60,
    imageUrl: IMG_NEUTERING,
    isActive: true,
    isFeatured: true,
    sortOrder: 2,
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    id: 'srv-pet-boarding',
    isService: true,
    name: 'Cozy Pet Boarding (Per Night)',
    description:
      'Clean, air-conditioned private suites with scheduled meals, supervised playtime, litter/walk care, and daily photo updates while you travel.',
    price: 65,
    durationMinutes: 60,
    imageUrl: IMG_CAT_PEEK,
    isActive: true,
    isFeatured: true,
    sortOrder: 3,
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    id: 'srv-pet-worming',
    isService: true,
    name: 'Deworming & Parasite Care',
    description:
      'Gentle weight-based internal deworming treatment plus a thorough flea, tick, and coat wellness check to keep your pet protected year-round.',
    price: 45,
    durationMinutes: 30,
    imageUrl: IMG_CAT_CREAM,
    isActive: true,
    isFeatured: false,
    sortOrder: 4,
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    id: 'prd-oatmeal-shampoo',
    isService: false,
    name: 'Gentle Oatmeal Pet Shampoo (250ml)',
    description:
      'Soap-free soothing oat and chamomile wash crafted for sensitive skin, itch relief, and a soft, fresh-smelling coat at home.',
    price: 48,
    durationMinutes: 0,
    imageUrl: IMG_CAT_CREAM,
    isActive: true,
    isFeatured: false,
    sortOrder: 5,
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    id: 'prd-coat-treats',
    isService: false,
    name: 'Salmon & Biotin Coat Treats (120g)',
    description:
      'Natural freeze-dried salmon bites enriched with biotin and omega-3 to support glossy fur, healthy skin, and happy reward sessions.',
    price: 32,
    durationMinutes: 0,
    imageUrl: IMG_CAT_PEEK,
    isActive: true,
    isFeatured: false,
    sortOrder: 6,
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
