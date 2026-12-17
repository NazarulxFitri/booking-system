import { DEFAULT_SITE_CONFIG } from '@/lib/defaults';
import type { SiteConfig } from '@/types';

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

/**
 * Fetches `siteConfig/main` on the server via Firestore REST API for Next.js
 * `generateMetadata()` so <title>, meta description, Open Graph, Twitter cards,
 * keywords, robots, and favicon are dynamically served in SSR HTML.
 * Gracefully falls back to DEFAULT_SITE_CONFIG when offline or unconfigured.
 */
export async function getServerSiteConfig(): Promise<SiteConfig> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim();

  if (!projectId) {
    return DEFAULT_SITE_CONFIG;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);

  try {
    const url =
      `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}` +
      `/databases/(default)/documents/siteConfig/main` +
      (apiKey ? `?key=${encodeURIComponent(apiKey)}` : '');

    const res = await fetch(url, {
      cache: 'no-store',
      signal: controller.signal,
    });

    if (!res.ok) {
      return DEFAULT_SITE_CONFIG;
    }

    const doc = (await res.json()) as { fields?: Record<string, FirestoreValue> };
    if (!doc.fields) {
      return DEFAULT_SITE_CONFIG;
    }

    const decoded = decodeFirestoreValue({ mapValue: { fields: doc.fields } }) as Partial<SiteConfig>;

    return {
      ...DEFAULT_SITE_CONFIG,
      ...decoded,
      theme: { ...DEFAULT_SITE_CONFIG.theme, ...(decoded.theme ?? {}) },
      header: { ...DEFAULT_SITE_CONFIG.header, ...(decoded.header ?? {}) },
      footer: { ...DEFAULT_SITE_CONFIG.footer, ...(decoded.footer ?? {}) },
      contact: { ...DEFAULT_SITE_CONFIG.contact, ...(decoded.contact ?? {}) },
      seo: { ...DEFAULT_SITE_CONFIG.seo, ...(decoded.seo ?? {}) },
    };
  } catch {
    return DEFAULT_SITE_CONFIG;
  } finally {
    clearTimeout(timeout);
  }
}

export function safeMetadataBase(canonicalUrl: string): URL | undefined {
  const trimmed = canonicalUrl?.trim();
  if (!trimmed) return undefined;
  try {
    return new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
  } catch {
    return undefined;
  }
}
