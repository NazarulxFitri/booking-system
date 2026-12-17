'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { DEFAULT_SITE_CONFIG } from '@/lib/defaults';
import { getSiteConfig } from '@/lib/dataService';
import type { SiteConfig } from '@/types';

interface SiteContextValue {
  siteConfig: SiteConfig;
  loading: boolean;
  refreshSiteConfig: () => Promise<void>;
  setSiteConfigLocal: (config: SiteConfig) => void;
}

const SiteContext = createContext<SiteContextValue>({
  siteConfig: DEFAULT_SITE_CONFIG,
  loading: true,
  refreshSiteConfig: async () => {},
  setSiteConfigLocal: () => {},
});

export function useSiteConfig() {
  return useContext(SiteContext);
}

function safeHex(value: string | undefined, fallback: string): string {
  if (value && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value.trim())) {
    return value.trim();
  }
  return fallback;
}

const SITE_CONFIG_CACHE_KEY = 'bs_site_config_cache_v1';

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [loading, setLoading] = useState(true);

  const setSiteConfigLocal = useCallback((config: SiteConfig) => {
    setSiteConfig(config);
    try {
      window.sessionStorage.setItem(SITE_CONFIG_CACHE_KEY, JSON.stringify(config));
    } catch {
      // ignore storage errors
    }
  }, []);

  const refreshSiteConfig = useCallback(async () => {
    try {
      const cfg = await getSiteConfig();
      setSiteConfigLocal(cfg);
    } catch (err) {
      console.error('Failed to load siteConfig:', err);
    } finally {
      setLoading(false);
    }
  }, [setSiteConfigLocal]);

  useEffect(() => {
    try {
      const cached = window.sessionStorage.getItem(SITE_CONFIG_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as Partial<SiteConfig>;
        setSiteConfig({
          ...DEFAULT_SITE_CONFIG,
          ...parsed,
          theme: { ...DEFAULT_SITE_CONFIG.theme, ...(parsed.theme ?? {}) },
          header: { ...DEFAULT_SITE_CONFIG.header, ...(parsed.header ?? {}) },
          footer: { ...DEFAULT_SITE_CONFIG.footer, ...(parsed.footer ?? {}) },
          contact: { ...DEFAULT_SITE_CONFIG.contact, ...(parsed.contact ?? {}) },
          seo: { ...DEFAULT_SITE_CONFIG.seo, ...(parsed.seo ?? {}) },
        });
      }
    } catch {
      // ignore storage errors
    }
    refreshSiteConfig();
  }, [refreshSiteConfig]);

  // Keep browser tab title, meta description & favicon in sync after live CMS edits
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const seo = siteConfig.seo ?? DEFAULT_SITE_CONFIG.seo;

    let nextTitle = seo.siteTitle || `${siteConfig.companyName} — Online Booking & Company Website`;
    let nextDesc = seo.metaDescription || '';

    if (pathname?.startsWith('/admin')) {
      nextTitle = seo.adminPageTitle || `Admin Panel | ${siteConfig.companyName}`;
    } else if (pathname === '/services') {
      nextTitle = seo.servicesPageTitle || `Services & Products | ${siteConfig.companyName}`;
      nextDesc = seo.servicesMetaDescription || seo.metaDescription || '';
    }

    document.title = nextTitle;

    if (nextDesc) {
      let metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        document.head.appendChild(metaDesc);
      }
      metaDesc.content = nextDesc;
    }

    if (seo.faviconUrl) {
      let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = seo.faviconUrl;
    }
  }, [siteConfig, pathname]);

  const theme = useMemo(() => {
    const primary = safeHex(siteConfig.theme.primaryColor, DEFAULT_SITE_CONFIG.theme.primaryColor);
    const secondary = safeHex(
      siteConfig.theme.secondaryColor,
      DEFAULT_SITE_CONFIG.theme.secondaryColor
    );

    if (isAdminRoute) {
      return createTheme({
        palette: {
          mode: 'light',
          primary: { main: primary },
          secondary: { main: secondary },
          background: {
            default: '#F4F6F8',
            paper: '#FFFFFF',
          },
        },
        typography: {
          fontFamily:
            '"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          h4: { fontWeight: 700, letterSpacing: '-0.02em' },
          h5: { fontWeight: 700, letterSpacing: '-0.015em' },
          h6: { fontWeight: 700 },
          button: { textTransform: 'none', fontWeight: 600 },
        },
        shape: { borderRadius: 12 },
        components: {
          MuiButton: {
            styleOverrides: {
              root: { borderRadius: 10, boxShadow: 'none' },
            },
          },
          MuiPaper: {
            styleOverrides: {
              root: { backgroundImage: 'none' },
            },
          },
        },
      });
    }

    const mode = siteConfig.theme.mode === 'dark' ? 'dark' : 'light';
    const bgDefault =
      mode === 'dark'
        ? '#111614'
        : safeHex(siteConfig.theme.backgroundColor, DEFAULT_SITE_CONFIG.theme.backgroundColor);
    const bgPaper =
      mode === 'dark'
        ? '#1A211E'
        : safeHex(siteConfig.theme.surfaceColor, DEFAULT_SITE_CONFIG.theme.surfaceColor);

    return createTheme({
      palette: {
        mode,
        primary: { main: primary },
        secondary: { main: secondary },
        background: {
          default: bgDefault,
          paper: bgPaper,
        },
      },
      typography: {
        fontFamily:
          '"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        h1: { fontWeight: 800, letterSpacing: '-0.03em' },
        h2: { fontWeight: 800, letterSpacing: '-0.025em' },
        h3: { fontWeight: 700, letterSpacing: '-0.02em' },
        h4: { fontWeight: 700, letterSpacing: '-0.015em' },
        h5: { fontWeight: 700 },
        h6: { fontWeight: 700 },
        button: { textTransform: 'none', fontWeight: 600 },
      },
      shape: { borderRadius: 14 },
      components: {
        MuiButton: {
          styleOverrides: {
            root: {
              borderRadius: 10,
              paddingLeft: 20,
              paddingRight: 20,
              boxShadow: 'none',
            },
          },
        },
        MuiCard: {
          styleOverrides: {
            root: {
              backgroundImage: 'none',
            },
          },
        },
      },
    });
  }, [siteConfig, isAdminRoute]);

  const value = useMemo(
    () => ({
      siteConfig,
      loading,
      refreshSiteConfig,
      setSiteConfigLocal,
    }),
    [siteConfig, loading, refreshSiteConfig, setSiteConfigLocal]
  );

  return (
    <SiteContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </SiteContext.Provider>
  );
}
