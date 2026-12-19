import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_AVAILABILITY,
  DEFAULT_BOOKINGS,
  DEFAULT_HOME_CONTENT,
  DEFAULT_OFFERINGS,
  DEFAULT_SERVICES_CONTENT,
  DEFAULT_SITE_CONFIG,
} from '@/lib/defaults';
import { getFirebaseDb, isFirebaseConfigured } from '@/lib/firebase';
import { generateReferenceCode, makeSlotLockId } from '@/lib/slots';
import type {
  AvailabilitySchedule,
  Booking,
  BookingStatus,
  CreateBookingInput,
  HomePageContent,
  Offering,
  OfferingInput,
  ServicesPageContent,
  SiteConfig,
} from '@/types';

const LS_KEYS = {
  siteConfig: 'bs_demo_site_config_v1',
  homePage: 'bs_demo_home_page_v1',
  servicesPage: 'bs_demo_services_page_v1',
  offerings: 'bs_demo_offerings_v1',
  availability: 'bs_demo_availability_v1',
  bookings: 'bs_demo_bookings_v1',
  slotLocks: 'bs_demo_slot_locks_v1',
};

interface DemoSlotLock {
  id: string;
  bookingId: string;
  offeringId: string;
  bookingDate: string;
  timeSlot: string;
  createdAt: string;
}

export function getDataMode(): 'firebase' | 'demo' {
  return isFirebaseConfigured() ? 'firebase' : 'demo';
}

function readLS<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLS<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('Failed to persist demo data:', err);
  }
}

function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

// ============================================================================
// SITE CONFIG (Brand, Theme, Header, Footer, Contact)
// ============================================================================

function mergeSiteConfig(partial: Partial<SiteConfig> | null | undefined): SiteConfig {
  const data = partial ?? {};
  return {
    ...DEFAULT_SITE_CONFIG,
    ...data,
    theme: {
      ...DEFAULT_SITE_CONFIG.theme,
      ...(data.theme ?? {}),
      buttons: {
        ...DEFAULT_SITE_CONFIG.theme.buttons,
        ...(data.theme?.buttons ?? {}),
      },
      ui: {
        ...DEFAULT_SITE_CONFIG.theme.ui,
        ...(data.theme?.ui ?? {}),
      },
    },
    header: {
      ...DEFAULT_SITE_CONFIG.header,
      ...(data.header ?? {}),
    },
    footer: {
      ...DEFAULT_SITE_CONFIG.footer,
      ...(data.footer ?? {}),
    },
    contact: {
      ...DEFAULT_SITE_CONFIG.contact,
      ...(data.contact ?? {}),
    },
    seo: {
      ...DEFAULT_SITE_CONFIG.seo,
      ...(data.seo ?? {}),
    },
  };
}

export async function getSiteConfig(): Promise<SiteConfig> {
  const db = getFirebaseDb();
  if (!db) {
    const local = readLS<Partial<SiteConfig>>(LS_KEYS.siteConfig, DEFAULT_SITE_CONFIG);
    return mergeSiteConfig(local);
  }
  const snap = await getDoc(doc(db, 'siteConfig', 'main'));
  if (!snap.exists()) return DEFAULT_SITE_CONFIG;
  return mergeSiteConfig(snap.data() as Partial<SiteConfig>);
}

export async function saveSiteConfig(config: SiteConfig): Promise<void> {
  const db = getFirebaseDb();
  if (!db) {
    writeLS(LS_KEYS.siteConfig, config);
    return;
  }
  await setDoc(doc(db, 'siteConfig', 'main'), config);
}

// ============================================================================
// PAGE CONTENTS (Home & Services Page)
// ============================================================================

export async function getHomePageContent(): Promise<HomePageContent> {
  const db = getFirebaseDb();
  if (!db) {
    return readLS<HomePageContent>(LS_KEYS.homePage, DEFAULT_HOME_CONTENT);
  }
  const snap = await getDoc(doc(db, 'pages', 'home'));
  if (!snap.exists()) return DEFAULT_HOME_CONTENT;
  const data = snap.data() as Partial<HomePageContent>;
  return {
    hero: { ...DEFAULT_HOME_CONTENT.hero, ...(data.hero ?? {}) },
    about: {
      ...DEFAULT_HOME_CONTENT.about,
      ...(data.about ?? {}),
      highlights: data.about?.highlights ?? DEFAULT_HOME_CONTENT.about.highlights,
    },
    featured: { ...DEFAULT_HOME_CONTENT.featured, ...(data.featured ?? {}) },
    ctaBanner: { ...DEFAULT_HOME_CONTENT.ctaBanner, ...(data.ctaBanner ?? {}) },
  };
}

export async function saveHomePageContent(content: HomePageContent): Promise<void> {
  const db = getFirebaseDb();
  if (!db) {
    writeLS(LS_KEYS.homePage, content);
    return;
  }
  await setDoc(doc(db, 'pages', 'home'), content);
}

export async function getServicesPageContent(): Promise<ServicesPageContent> {
  const db = getFirebaseDb();
  if (!db) {
    return readLS<ServicesPageContent>(LS_KEYS.servicesPage, DEFAULT_SERVICES_CONTENT);
  }
  const snap = await getDoc(doc(db, 'pages', 'services'));
  if (!snap.exists()) return DEFAULT_SERVICES_CONTENT;
  return {
    ...DEFAULT_SERVICES_CONTENT,
    ...(snap.data() as Partial<ServicesPageContent>),
  };
}

export async function saveServicesPageContent(content: ServicesPageContent): Promise<void> {
  const db = getFirebaseDb();
  if (!db) {
    writeLS(LS_KEYS.servicesPage, content);
    return;
  }
  await setDoc(doc(db, 'pages', 'services'), content);
}

// ============================================================================
// OFFERINGS (Services & Products)
// ============================================================================

export async function getOfferings(activeOnly = false): Promise<Offering[]> {
  const db = getFirebaseDb();
  if (!db) {
    const items = readLS<Offering[]>(LS_KEYS.offerings, DEFAULT_OFFERINGS);
    const filtered = activeOnly ? items.filter((item) => item.isActive) : items;
    return [...filtered].sort((a, b) => a.sortOrder - b.sortOrder);
  }
  const q = query(collection(db, 'offerings'), orderBy('sortOrder', 'asc'));
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Offering, 'id'>) }));
  return activeOnly ? items.filter((item) => item.isActive) : items;
}

export async function createOffering(input: OfferingInput): Promise<Offering> {
  const now = new Date().toISOString();
  const db = getFirebaseDb();
  if (!db) {
    const items = readLS<Offering[]>(LS_KEYS.offerings, DEFAULT_OFFERINGS);
    const created: Offering = {
      ...input,
      id: generateId('off'),
      createdAt: now,
      updatedAt: now,
    };
    writeLS(LS_KEYS.offerings, [...items, created]);
    return created;
  }
  const newRef = doc(collection(db, 'offerings'));
  const created: Offering = {
    ...input,
    id: newRef.id,
    createdAt: now,
    updatedAt: now,
  };
  await setDoc(newRef, created);
  return created;
}

export async function updateOffering(id: string, input: Partial<OfferingInput>): Promise<void> {
  const now = new Date().toISOString();
  const db = getFirebaseDb();
  if (!db) {
    const items = readLS<Offering[]>(LS_KEYS.offerings, DEFAULT_OFFERINGS);
    const updated = items.map((item) =>
      item.id === id ? { ...item, ...input, updatedAt: now } : item
    );
    writeLS(LS_KEYS.offerings, updated);
    return;
  }
  await updateDoc(doc(db, 'offerings', id), { ...input, updatedAt: now });
}

export async function deleteOffering(id: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) {
    const items = readLS<Offering[]>(LS_KEYS.offerings, DEFAULT_OFFERINGS);
    writeLS(
      LS_KEYS.offerings,
      items.filter((item) => item.id !== id)
    );
    return;
  }
  await deleteDoc(doc(db, 'offerings', id));
}

// ============================================================================
// AVAILABILITY SCHEDULE
// ============================================================================

export async function getAvailability(): Promise<AvailabilitySchedule> {
  const db = getFirebaseDb();
  if (!db) {
    return readLS<AvailabilitySchedule>(LS_KEYS.availability, DEFAULT_AVAILABILITY);
  }
  const snap = await getDoc(doc(db, 'availability', 'schedule'));
  if (!snap.exists()) return DEFAULT_AVAILABILITY;
  const data = snap.data() as Partial<AvailabilitySchedule>;
  return {
    slotIntervalMinutes: data.slotIntervalMinutes ?? DEFAULT_AVAILABILITY.slotIntervalMinutes,
    weeklyHours: { ...DEFAULT_AVAILABILITY.weeklyHours, ...(data.weeklyHours ?? {}) },
    blockedDates: data.blockedDates ?? [],
  };
}

export async function saveAvailability(schedule: AvailabilitySchedule): Promise<void> {
  const db = getFirebaseDb();
  if (!db) {
    writeLS(LS_KEYS.availability, schedule);
    return;
  }
  await setDoc(doc(db, 'availability', 'schedule'), schedule);
}

// ============================================================================
// BOOKINGS & ATOMIC SLOT CLASH PREVENTION
// ============================================================================

export async function getBookedSlotsForDate(dateStr: string): Promise<string[]> {
  if (!dateStr) return [];
  const db = getFirebaseDb();
  if (!db) {
    const locks = readLS<DemoSlotLock[]>(LS_KEYS.slotLocks, []);
    return locks.filter((l) => l.bookingDate === dateStr).map((l) => l.timeSlot);
  }
  const q = query(collection(db, 'slotLocks'), where('bookingDate', '==', dateStr));
  const snap = await getDocs(q);
  return snap.docs.map((d) => String(d.data().timeSlot));
}

export async function createBooking(input: CreateBookingInput): Promise<Booking> {
  const now = new Date().toISOString();
  const offeringType = input.offering.isService ? 'service' : 'product';
  const quantity = input.offering.isService ? 1 : Math.max(1, input.quantity || 1);
  const unitPrice = Number(input.offering.price || 0);
  const totalPrice = unitPrice * quantity;
  const referenceCode = generateReferenceCode(offeringType);

  const slotLockId =
    offeringType === 'service' && input.bookingDate && input.timeSlot
      ? makeSlotLockId(input.bookingDate, input.timeSlot)
      : null;

  if (offeringType === 'service' && !slotLockId) {
    throw new Error('Please choose a valid date and time slot.');
  }

  const db = getFirebaseDb();

  // Demo mode (localStorage) with clash prevention
  if (!db) {
    const bookings = readLS<Booking[]>(LS_KEYS.bookings, DEFAULT_BOOKINGS);
    const locks = readLS<DemoSlotLock[]>(LS_KEYS.slotLocks, []);

    if (slotLockId) {
      const exists = locks.some((l) => l.id === slotLockId);
      if (exists) {
        throw new Error(
          'This date and time slot was just booked by another customer. Please refresh and choose another time.'
        );
      }
    }

    const bookingId = generateId('bkg');
    const booking: Booking = {
      id: bookingId,
      referenceCode,
      offeringId: input.offering.id,
      offeringName: input.offering.name,
      offeringType,
      unitPrice,
      quantity,
      totalPrice,
      bookingDate: offeringType === 'service' ? input.bookingDate : null,
      timeSlot: offeringType === 'service' ? input.timeSlot : null,
      durationMinutes: offeringType === 'service' ? input.offering.durationMinutes : null,
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      customerEmail: input.customerEmail.trim(),
      notes: input.notes.trim(),
      status: 'confirmed',
      slotLockId,
      createdAt: now,
    };

    if (slotLockId && input.bookingDate && input.timeSlot) {
      locks.push({
        id: slotLockId,
        bookingId,
        offeringId: input.offering.id,
        bookingDate: input.bookingDate,
        timeSlot: input.timeSlot,
        createdAt: now,
      });
      writeLS(LS_KEYS.slotLocks, locks);
    }

    writeLS(LS_KEYS.bookings, [booking, ...bookings]);
    return booking;
  }

  // Live Firestore mode with atomic Transaction for zero double-bookings
  const bookingRef = doc(collection(db, 'bookings'));
  const booking: Booking = {
    id: bookingRef.id,
    referenceCode,
    offeringId: input.offering.id,
    offeringName: input.offering.name,
    offeringType,
    unitPrice,
    quantity,
    totalPrice,
    bookingDate: offeringType === 'service' ? input.bookingDate : null,
    timeSlot: offeringType === 'service' ? input.timeSlot : null,
    durationMinutes: offeringType === 'service' ? input.offering.durationMinutes : null,
    customerName: input.customerName.trim(),
    customerPhone: input.customerPhone.trim(),
    customerEmail: input.customerEmail.trim(),
    notes: input.notes.trim(),
    status: 'confirmed',
    slotLockId,
    createdAt: now,
  };

  if (slotLockId && input.bookingDate && input.timeSlot) {
    const lockRef = doc(db, 'slotLocks', slotLockId);
    await runTransaction(db, async (tx) => {
      const existingLock = await tx.get(lockRef);
      if (existingLock.exists()) {
        throw new Error(
          'This date and time slot was just booked by another customer. Please refresh and choose another time.'
        );
      }
      tx.set(lockRef, {
        bookingId: bookingRef.id,
        offeringId: input.offering.id,
        bookingDate: input.bookingDate,
        timeSlot: input.timeSlot,
        createdAt: now,
      });
      tx.set(bookingRef, booking);
    });
  } else {
    await setDoc(bookingRef, booking);
  }

  return booking;
}

export async function getBookings(): Promise<Booking[]> {
  const db = getFirebaseDb();
  if (!db) {
    const bookings = readLS<Booking[]>(LS_KEYS.bookings, DEFAULT_BOOKINGS);
    return [...bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Booking, 'id'>) }));
}

export async function updateBookingStatus(
  booking: Booking,
  nextStatus: BookingStatus
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) {
    const bookings = readLS<Booking[]>(LS_KEYS.bookings, DEFAULT_BOOKINGS);
    const updated = bookings.map((b) =>
      b.id === booking.id ? { ...b, status: nextStatus } : b
    );
    writeLS(LS_KEYS.bookings, updated);

    if (nextStatus === 'cancelled' && booking.slotLockId) {
      const locks = readLS<DemoSlotLock[]>(LS_KEYS.slotLocks, []);
      writeLS(
        LS_KEYS.slotLocks,
        locks.filter((l) => l.id !== booking.slotLockId)
      );
    }
    return;
  }

  const bookingRef = doc(db, 'bookings', booking.id);
  if (nextStatus === 'cancelled' && booking.slotLockId) {
    const lockRef = doc(db, 'slotLocks', booking.slotLockId);
    await runTransaction(db, async (tx) => {
      tx.update(bookingRef, { status: nextStatus });
      tx.delete(lockRef);
    });
  } else {
    await updateDoc(bookingRef, { status: nextStatus });
  }
}

// ============================================================================
// ONE-CLICK SEED FOR NEW CLIENT FIREBASE DEPLOYMENTS
// ============================================================================

export async function seedInitialData(): Promise<void> {
  const db = getFirebaseDb();
  if (!db) {
    writeLS(LS_KEYS.siteConfig, DEFAULT_SITE_CONFIG);
    writeLS(LS_KEYS.homePage, DEFAULT_HOME_CONTENT);
    writeLS(LS_KEYS.servicesPage, DEFAULT_SERVICES_CONTENT);
    writeLS(LS_KEYS.offerings, DEFAULT_OFFERINGS);
    writeLS(LS_KEYS.availability, DEFAULT_AVAILABILITY);
    return;
  }

  const existingOfferings = await getDocs(collection(db, 'offerings'));
  const batch = writeBatch(db);
  for (const oldDoc of existingOfferings.docs) {
    batch.delete(oldDoc.ref);
  }
  batch.set(doc(db, 'siteConfig', 'main'), DEFAULT_SITE_CONFIG);
  batch.set(doc(db, 'pages', 'home'), DEFAULT_HOME_CONTENT);
  batch.set(doc(db, 'pages', 'services'), DEFAULT_SERVICES_CONTENT);
  batch.set(doc(db, 'availability', 'schedule'), DEFAULT_AVAILABILITY);
  for (const item of DEFAULT_OFFERINGS) {
    batch.set(doc(db, 'offerings', item.id), item);
  }
  await batch.commit();
}
