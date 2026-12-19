import { cache } from 'react';
import {
  DEFAULT_HOME_CONTENT,
  DEFAULT_OFFERINGS,
  DEFAULT_SERVICES_CONTENT,
  DEFAULT_SITE_CONFIG,
} from '@/lib/defaults';
import type {
  HomePageContent,
  Offering,
  ServicesPageContent,
  SiteConfig,
} from '@/types';

type FirestoreValue =
  | { stringValue: string }
  | { booleanValue: boolean }
  | { integerValue: string }
  | { doubleValue: number }
  | { nullValue: null }
  | { mapValue: { fields?: Record<string, FirestoreValue> } }
  | { arrayValue: { values?: FirestoreValue[] } };

function decodeFirestoreValue(val: FirestoreValue | undefined): unknown {
  if (!val) return undefined;
  if ('stringValue' in val) return val.stringValue;
  if ('booleanValue' in val) return val.booleanValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return val.doubleValue;
  if ('nullValue' in val) return null;
  if ('arrayValue' in val) {
    return (val.arrayValue.values ?? []).map((v) => decodeFirestoreValue(v));
  }
  if ('mapValue' in val) {
    const out: Record<string, unknown> = {};
    const fields = val.mapValue.fields ?? {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = decodeFirestoreValue(v);
    }
    return out;
  }
  return undefined;
}

async function fetchFirestoreRest(path: string): Promise<unknown | null> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim();

  if (!projectId) {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);

  try {
    const url =
      `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}` +
      `/databases/(default)/documents/${path}` +
      (apiKey ? `?key=${encodeURIComponent(apiKey)}` : '');

    const res = await fetch(url, {
      cache: 'no-store',
      signal: controller.signal,
    });

    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Fetches `siteConfig/main` on the server via Firestore REST API (deduplicated
 * per request with React `cache()`) so both `generateMetadata()` and
 * `<SiteProvider initialSiteConfig={...}>` render live theme & branding on
 * the very first paint with zero flicker.
 */
export const getServerSiteConfig = cache(async (): Promise<SiteConfig> => {
  const doc = (await fetchFirestoreRest('siteConfig/main')) as {
    fields?: Record<string, FirestoreValue>;
  } | null;

  if (!doc?.fields) {
    return DEFAULT_SITE_CONFIG;
  }

  const decoded = decodeFirestoreValue({ mapValue: { fields: doc.fields } }) as Partial<SiteConfig>;

  return {
    ...DEFAULT_SITE_CONFIG,
    ...decoded,
    theme: {
      ...DEFAULT_SITE_CONFIG.theme,
      ...(decoded.theme ?? {}),
      buttons: {
        ...DEFAULT_SITE_CONFIG.theme.buttons,
        ...(decoded.theme?.buttons ?? {}),
      },
      ui: {
        ...DEFAULT_SITE_CONFIG.theme.ui,
        ...(decoded.theme?.ui ?? {}),
      },
    },
    header: { ...DEFAULT_SITE_CONFIG.header, ...(decoded.header ?? {}) },
    footer: { ...DEFAULT_SITE_CONFIG.footer, ...(decoded.footer ?? {}) },
    contact: { ...DEFAULT_SITE_CONFIG.contact, ...(decoded.contact ?? {}) },
    seo: { ...DEFAULT_SITE_CONFIG.seo, ...(decoded.seo ?? {}) },
  };
});

export const getServerHomePageContent = cache(async (): Promise<HomePageContent> => {
  const doc = (await fetchFirestoreRest('pages/home')) as {
    fields?: Record<string, FirestoreValue>;
  } | null;

  if (!doc?.fields) {
    return DEFAULT_HOME_CONTENT;
  }

  const data = decodeFirestoreValue({
    mapValue: { fields: doc.fields },
  }) as Partial<HomePageContent>;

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
});

export const getServerServicesPageContent = cache(async (): Promise<ServicesPageContent> => {
  const doc = (await fetchFirestoreRest('pages/services')) as {
    fields?: Record<string, FirestoreValue>;
  } | null;

  if (!doc?.fields) {
    return DEFAULT_SERVICES_CONTENT;
  }

  const data = decodeFirestoreValue({
    mapValue: { fields: doc.fields },
  }) as Partial<ServicesPageContent>;

  return {
    ...DEFAULT_SERVICES_CONTENT,
    ...data,
  };
});

export const getServerActiveOfferings = cache(async (): Promise<Offering[]> => {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  if (!projectId) {
    return DEFAULT_OFFERINGS.filter((o) => o.isActive);
  }

  const res = (await fetchFirestoreRest('offerings')) as {
    documents?: { name: string; fields?: Record<string, FirestoreValue> }[];
  } | null;

  if (!res) {
    return DEFAULT_OFFERINGS.filter((o) => o.isActive);
  }

  const docs = res.documents ?? [];
  const items: Offering[] = docs
    .filter((d) => Boolean(d.fields))
    .map((d) => {
      const id = d.name.split('/').pop() ?? '';
      const decoded = decodeFirestoreValue({
        mapValue: { fields: d.fields },
      }) as Omit<Offering, 'id'>;
      return { ...decoded, id };
    })
    .filter((o) => o.isActive !== false)
    .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));

  return items;
});

export function safeMetadataBase(canonicalUrl: string): URL | undefined {
  const trimmed = canonicalUrl?.trim();
  if (!trimmed) return undefined;
  try {
    return new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
  } catch {
    return undefined;
  }
}
