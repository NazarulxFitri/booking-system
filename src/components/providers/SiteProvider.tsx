'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { DEFAULT_SITE_CONFIG } from '@/lib/defaults';
import { getSiteConfig } from '@/lib/dataService';
import { isFirebaseConfigured } from '@/lib/firebase';
import type {
  ButtonRadiusPreset,
  ButtonShadowPreset,
  CardRadiusPreset,
  CardStylePreset,
  FontStylePreset,
  SiteConfig,
} from '@/types';

const BUTTON_RADIUS_PX: Record<ButtonRadiusPreset, number> = {
  sharp: 4,
  rounded: 10,
  soft: 16,
  pill: 999,
};

const BUTTON_SHADOW_CSS: Record<ButtonShadowPreset, string> = {
  none: 'none',
  subtle: '0 4px 14px rgba(0, 0, 0, 0.12)',
  elevated: '0 10px 24px rgba(0, 0, 0, 0.22)',
};

const CARD_RADIUS_PX: Record<CardRadiusPreset, number> = {
  sharp: 6,
  rounded: 14,
  extra: 22,
};

function getFontStacks(style: FontStylePreset): { body: string; heading: string } {
  switch (style) {
    case 'editorial':
      return {
        heading: '"Georgia", "Times New Roman", Cambria, serif',
        body: '"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, sans-serif',
      };
    case 'geometric':
      return {
        heading: '"Avenir Next", "Century Gothic", "Trebuchet MS", sans-serif',
        body: '"Avenir Next", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      };
    case 'classic':
      return {
        heading: '"Trebuchet MS", "Helvetica Neue", Arial, sans-serif',
        body: '"Helvetica Neue", Arial, -apple-system, sans-serif',
      };
    case 'modern':
    default:
      return {
        heading:
          '"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        body:
          '"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      };
  }
}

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

export function SiteProvider({
  children,
  initialSiteConfig,
}: {
  children: React.ReactNode;
  initialSiteConfig?: SiteConfig;
}) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(
    initialSiteConfig ?? DEFAULT_SITE_CONFIG
  );
  const [loading, setLoading] = useState(!initialSiteConfig);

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
    if (!isFirebaseConfigured()) {
      // In Local Demo Mode (no Firebase), hydrate from localStorage immediately
      refreshSiteConfig();
      return;
    }

    // In live Firebase mode, SSR already supplied fresh siteConfig — only
    // sync from sessionStorage if the admin just edited settings in this tab
    try {
      const cached = window.sessionStorage.getItem(SITE_CONFIG_CACHE_KEY);
      if (cached && !initialSiteConfig) {
        const parsed = JSON.parse(cached) as Partial<SiteConfig>;
        setSiteConfig({
          ...DEFAULT_SITE_CONFIG,
          ...parsed,
          theme: {
            ...DEFAULT_SITE_CONFIG.theme,
            ...(parsed.theme ?? {}),
            buttons: {
              ...DEFAULT_SITE_CONFIG.theme.buttons,
              ...(parsed.theme?.buttons ?? {}),
            },
            ui: {
              ...DEFAULT_SITE_CONFIG.theme.ui,
              ...(parsed.theme?.ui ?? {}),
            },
          },
          header: { ...DEFAULT_SITE_CONFIG.header, ...(parsed.header ?? {}) },
          footer: { ...DEFAULT_SITE_CONFIG.footer, ...(parsed.footer ?? {}) },
          contact: { ...DEFAULT_SITE_CONFIG.contact, ...(parsed.contact ?? {}) },
          seo: { ...DEFAULT_SITE_CONFIG.seo, ...(parsed.seo ?? {}) },
        });
      }
    } catch {
      // ignore storage errors
    }
    if (!initialSiteConfig) {
      refreshSiteConfig();
    }
  }, [refreshSiteConfig, initialSiteConfig]);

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

    const btn = {
      ...DEFAULT_SITE_CONFIG.theme.buttons,
      ...(siteConfig.theme.buttons ?? {}),
    };
    const ui = {
      ...DEFAULT_SITE_CONFIG.theme.ui,
      ...(siteConfig.theme.ui ?? {}),
    };

    const primaryBtnBg = safeHex(btn.primaryBg, primary);
    const primaryBtnText = safeHex(btn.primaryText, '#FFFFFF');
    const primaryBtnHover = safeHex(btn.primaryHoverBg, primaryBtnBg);

    const secondaryBtnBg = safeHex(btn.secondaryBg, secondary);
    const secondaryBtnText = safeHex(btn.secondaryText, '#1A1A1A');
    const secondaryBtnHover = safeHex(btn.secondaryHoverBg, secondaryBtnBg);

    const outlinedBorder = safeHex(btn.outlinedBorderColor, primary);
    const outlinedText = safeHex(btn.outlinedTextColor, primary);

    const btnRadiusPx = BUTTON_RADIUS_PX[btn.radius] ?? 10;
    const btnShadowCss = BUTTON_SHADOW_CSS[btn.shadow] ?? 'none';
    const cardRadiusPx = CARD_RADIUS_PX[ui.cardRadius] ?? 14;
    const cardStyle: CardStylePreset = ui.cardStyle ?? 'outlined';
    const fonts = getFontStacks(ui.fontStyle ?? 'modern');

    const textPrimary =
      mode === 'dark'
        ? '#F8FAFC'
        : safeHex(ui.textColor, DEFAULT_SITE_CONFIG.theme.ui.textColor);
    const textSecondary =
      mode === 'dark'
        ? '#A3B1AB'
        : safeHex(ui.mutedTextColor, DEFAULT_SITE_CONFIG.theme.ui.mutedTextColor);

    return createTheme({
      palette: {
        mode,
        primary: { main: primary },
        secondary: { main: secondary, contrastText: secondaryBtnText },
        divider: mode === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(184, 184, 184, 0.4)',
        background: {
          default: bgDefault,
          paper: bgPaper,
        },
        text: {
          primary: textPrimary,
          secondary: textSecondary,
        },
      },
      typography: {
        fontFamily: fonts.body,
        h1: { fontFamily: fonts.heading, fontWeight: 800, letterSpacing: '-0.03em' },
        h2: { fontFamily: fonts.heading, fontWeight: 800, letterSpacing: '-0.025em' },
        h3: { fontFamily: fonts.heading, fontWeight: 700, letterSpacing: '-0.02em' },
        h4: { fontFamily: fonts.heading, fontWeight: 700, letterSpacing: '-0.015em' },
        h5: { fontFamily: fonts.heading, fontWeight: 700 },
        h6: { fontFamily: fonts.heading, fontWeight: 700 },
        button: {
          textTransform: btn.uppercase ? 'uppercase' : 'none',
          letterSpacing: btn.uppercase ? '0.06em' : '0em',
          fontWeight: 600,
        },
      },
      shape: { borderRadius: cardRadiusPx },
      components: {
        MuiButton: {
          styleOverrides: {
            root: {
              borderRadius: btnRadiusPx,
              paddingLeft: btn.radius === 'pill' ? 24 : 20,
              paddingRight: btn.radius === 'pill' ? 24 : 20,
              boxShadow: 'none',
            },
            contained: {
              boxShadow: btnShadowCss,
              '&:hover': {
                boxShadow:
                  btn.shadow === 'none' ? 'none' : '0 10px 24px rgba(0, 0, 0, 0.2)',
              },
            },
            containedPrimary: {
              backgroundColor: primaryBtnBg,
              color: primaryBtnText,
              '&:hover': {
                backgroundColor: primaryBtnHover,
              },
            },
            containedSecondary: {
              backgroundColor: secondaryBtnBg,
              color: secondaryBtnText,
              '&:hover': {
                backgroundColor: secondaryBtnHover,
              },
            },
            outlinedPrimary: {
              borderColor: outlinedBorder,
              color: outlinedText,
              '&:hover': {
                borderColor: outlinedBorder,
                backgroundColor:
                  mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
              },
            },
          },
        },
        MuiCard: {
          styleOverrides: {
            root: {
              backgroundImage: 'none',
              borderRadius: cardRadiusPx,
              ...(cardStyle === 'elevated'
                ? {
                    border: 'none',
                    boxShadow:
                      mode === 'dark'
                        ? '0 10px 30px rgba(0,0,0,0.45)'
                        : '0 10px 30px rgba(15,23,42,0.07)',
                  }
                : cardStyle === 'flat'
                ? {
                    border: 'none',
                    boxShadow: 'none',
                  }
                : {}),
            },
          },
        },
        MuiChip: {
          styleOverrides: {
            root: {
              borderRadius: btn.radius === 'sharp' ? 4 : btn.radius === 'pill' ? 999 : 10,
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
