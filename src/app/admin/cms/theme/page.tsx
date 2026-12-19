'use client';

import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  FormControlLabel,
  Grid,
  MenuItem,
  Snackbar,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import AutoFixHighRoundedIcon from '@mui/icons-material/AutoFixHighRounded';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import { AdminShell } from '@/components/admin/AdminShell';
import { ImageUploadField } from '@/components/admin/ImageUploadField';
import { useSiteConfig } from '@/components/providers/SiteProvider';
import { getSiteConfig, saveSiteConfig } from '@/lib/dataService';
import { DEFAULT_SITE_CONFIG } from '@/lib/defaults';
import type {
  ButtonRadiusPreset,
  ButtonShadowPreset,
  CardRadiusPreset,
  CardStylePreset,
  FontStylePreset,
  SiteButtonThemeConfig,
  SiteConfig,
  SiteUiThemeConfig,
} from '@/types';

const THEME_PRESETS: {
  name: string;
  swatchColor?: string;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  surfaceColor: string;
  mode: 'light' | 'dark';
  buttons: Partial<SiteButtonThemeConfig>;
  ui: Partial<SiteUiThemeConfig>;
}[] = [
  {
    name: 'Clean & Airy',
    swatchColor: '#FADADD',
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
  {
    name: 'Botanical Green',
    primaryColor: '#1B4332',
    secondaryColor: '#D4A373',
    backgroundColor: '#FAF9F6',
    surfaceColor: '#FFFFFF',
    mode: 'light',
    buttons: {
      primaryBg: '#1B4332',
      primaryText: '#FFFFFF',
      primaryHoverBg: '#143326',
      secondaryBg: '#D4A373',
      secondaryText: '#1A1A1A',
      secondaryHoverBg: '#C4905C',
      outlinedBorderColor: '#1B4332',
      outlinedTextColor: '#1B4332',
    },
    ui: { textColor: '#111827', mutedTextColor: '#5F6B66' },
  },
  {
    name: 'Ocean Navy',
    primaryColor: '#0F4C81',
    secondaryColor: '#F59E0B',
    backgroundColor: '#F8FAFC',
    surfaceColor: '#FFFFFF',
    mode: 'light',
    buttons: {
      primaryBg: '#0F4C81',
      primaryText: '#FFFFFF',
      primaryHoverBg: '#0A3A63',
      secondaryBg: '#F59E0B',
      secondaryText: '#111827',
      secondaryHoverBg: '#D97706',
      outlinedBorderColor: '#0F4C81',
      outlinedTextColor: '#0F4C81',
    },
    ui: { textColor: '#0F172A', mutedTextColor: '#64748B' },
  },
  {
    name: 'Warm Terracotta',
    primaryColor: '#9A3412',
    secondaryColor: '#0D9488',
    backgroundColor: '#FFFBF5',
    surfaceColor: '#FFFFFF',
    mode: 'light',
    buttons: {
      primaryBg: '#9A3412',
      primaryText: '#FFFFFF',
      primaryHoverBg: '#7C2D12',
      secondaryBg: '#0D9488',
      secondaryText: '#FFFFFF',
      secondaryHoverBg: '#0F766E',
      outlinedBorderColor: '#9A3412',
      outlinedTextColor: '#9A3412',
    },
    ui: { textColor: '#1C1917', mutedTextColor: '#78716C' },
  },
  {
    name: 'Royal Plum',
    primaryColor: '#581C87',
    secondaryColor: '#EC4899',
    backgroundColor: '#FAF5FF',
    surfaceColor: '#FFFFFF',
    mode: 'light',
    buttons: {
      primaryBg: '#581C87',
      primaryText: '#FFFFFF',
      primaryHoverBg: '#3B0764',
      secondaryBg: '#EC4899',
      secondaryText: '#FFFFFF',
      secondaryHoverBg: '#DB2777',
      outlinedBorderColor: '#581C87',
      outlinedTextColor: '#581C87',
    },
    ui: { textColor: '#1E1B4B', mutedTextColor: '#6B7280' },
  },
  {
    name: 'Minimal Slate',
    primaryColor: '#111827',
    secondaryColor: '#3B82F6',
    backgroundColor: '#F9FAFB',
    surfaceColor: '#FFFFFF',
    mode: 'light',
    buttons: {
      primaryBg: '#111827',
      primaryText: '#FFFFFF',
      primaryHoverBg: '#374151',
      secondaryBg: '#3B82F6',
      secondaryText: '#FFFFFF',
      secondaryHoverBg: '#2563EB',
      outlinedBorderColor: '#111827',
      outlinedTextColor: '#111827',
    },
    ui: { textColor: '#111827', mutedTextColor: '#6B7280' },
  },
  {
    name: 'Midnight Gold (Dark)',
    primaryColor: '#D4A373',
    secondaryColor: '#34D399',
    backgroundColor: '#111614',
    surfaceColor: '#1A211E',
    mode: 'dark',
    buttons: {
      primaryBg: '#D4A373',
      primaryText: '#111614',
      primaryHoverBg: '#C4905C',
      secondaryBg: '#34D399',
      secondaryText: '#064E3B',
      secondaryHoverBg: '#10B981',
      outlinedBorderColor: '#D4A373',
      outlinedTextColor: '#D4A373',
    },
    ui: { textColor: '#F8FAFC', mutedTextColor: '#A3B1AB' },
  },
];

const RADIUS_PREVIEW_PX: Record<ButtonRadiusPreset, number> = {
  sharp: 4,
  rounded: 10,
  soft: 16,
  pill: 999,
};

const SHADOW_PREVIEW_CSS: Record<ButtonShadowPreset, string> = {
  none: 'none',
  subtle: '0 4px 14px rgba(0, 0, 0, 0.14)',
  elevated: '0 10px 24px rgba(0, 0, 0, 0.24)',
};

const CARD_RADIUS_PREVIEW_PX: Record<CardRadiusPreset, number> = {
  sharp: 6,
  rounded: 14,
  extra: 22,
};

function darkenHex(hex: string, amount = 22): string {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return hex;
  const r = Math.max(0, parseInt(clean.slice(0, 2), 16) - amount);
  const g = Math.max(0, parseInt(clean.slice(2, 4), 16) - amount);
  const b = Math.max(0, parseInt(clean.slice(4, 6), 16) - amount);
  return `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}) {
  return (
    <Stack direction="row" spacing={1.25} alignItems="center">
      <Box
        component="input"
        type="color"
        value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : '#1B4332'}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
        sx={{
          width: 42,
          height: 42,
          p: 0.25,
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider',
          cursor: 'pointer',
          bgcolor: 'transparent',
          flexShrink: 0,
        }}
      />
      <TextField
        size="small"
        label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        fullWidth
      />
    </Stack>
  );
}

export default function AdminCmsThemePage() {
  const { setSiteConfigLocal } = useSiteConfig();
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [saving, setSaving] = useState(false);
  const [snack, setSnack] = useState<string | null>(null);

  useEffect(() => {
    getSiteConfig().then(setConfig).catch(console.error);
  }, []);

  const updateButtons = <K extends keyof SiteButtonThemeConfig>(
    key: K,
    value: SiteButtonThemeConfig[K]
  ) => {
    setConfig((prev) => ({
      ...prev,
      theme: {
        ...prev.theme,
        buttons: {
          ...prev.theme.buttons,
          [key]: value,
        },
      },
    }));
  };

  const updateUi = <K extends keyof SiteUiThemeConfig>(key: K, value: SiteUiThemeConfig[K]) => {
    setConfig((prev) => ({
      ...prev,
      theme: {
        ...prev.theme,
        ui: {
          ...prev.theme.ui,
          [key]: value,
        },
      },
    }));
  };

  const syncButtonsFromBrand = () => {
    const p = config.theme.primaryColor;
    const s = config.theme.secondaryColor;
    setConfig((prev) => ({
      ...prev,
      theme: {
        ...prev.theme,
        buttons: {
          ...prev.theme.buttons,
          primaryBg: p,
          primaryHoverBg: darkenHex(p, 20),
          secondaryBg: s,
          secondaryHoverBg: darkenHex(s, 20),
          outlinedBorderColor: p,
          outlinedTextColor: p,
        },
      },
    }));
    setSnack('Button colors synced to your Primary & Secondary brand colors.');
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveSiteConfig(config);
      setSiteConfigLocal(config);
      setSnack('Brand, logo, theme colors & button styles saved!');
    } catch (err) {
      setSnack(err instanceof Error ? err.message : 'Failed to save site settings.');
    } finally {
      setSaving(false);
    }
  };

  const { buttons, ui } = config.theme;
  const isDarkPreview = config.theme.mode === 'dark';
  const previewBg = isDarkPreview ? '#111614' : config.theme.backgroundColor;
  const previewSurface = isDarkPreview ? '#1A211E' : config.theme.surfaceColor;
  const previewHeadingColor = isDarkPreview ? '#F8FAFC' : ui.textColor;
  const previewMutedColor = isDarkPreview ? '#A3B1AB' : ui.mutedTextColor;
  const previewHeadingFont =
    ui.fontStyle === 'editorial'
      ? '"Georgia", Cambria, serif'
      : ui.fontStyle === 'geometric'
      ? '"Avenir Next", "Century Gothic", sans-serif'
      : ui.fontStyle === 'classic'
      ? '"Trebuchet MS", "Helvetica Neue", sans-serif'
      : 'inherit';

  return (
    <AdminShell
      title="Brand, Logo & Theme CMS"
      subtitle="Customize your company identity, logo, colors, buttons, cards, typography, header/footer labels, and contact info."
      action={
        <Button
          variant="contained"
          startIcon={<SaveRoundedIcon />}
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      }
    >
      <Stack spacing={3}>
        {/* 1. Brand Identity & Logo */}
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Brand Identity &amp; Logo
            </Typography>
            <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Company Name"
                  value={config.companyName}
                  onChange={(e) => setConfig({ ...config, companyName: e.target.value })}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Short Tagline (under logo)"
                  value={config.tagline}
                  onChange={(e) => setConfig({ ...config, tagline: e.target.value })}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <ImageUploadField
                  label="Company Logo"
                  value={config.logoUrl}
                  onChange={(url) => setConfig({ ...config, logoUrl: url })}
                  helperText="Transparent PNG or SVG works best. Leave empty to display a clean monogram badge."
                  aspectRatio="3 / 1"
                  contain
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* 2. Brand Colors & Quick Presets */}
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ sm: 'center' }}
              sx={{ mb: 2 }}
            >
              <Box>
                <Typography variant="h6">Public Website Brand Colors</Typography>
                <Typography variant="body2" color="text.secondary">
                  Pick a quick preset (updates brand + button colors together) or fine-tune below.
                </Typography>
              </Box>
              <FormControlLabel
                control={
                  <Switch
                    checked={config.theme.mode === 'dark'}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        theme: {
                          ...config.theme,
                          mode: e.target.checked ? 'dark' : 'light',
                        },
                      })
                    }
                  />
                }
                label="Dark Mode Website"
              />
            </Stack>

            {/* Preset Chips */}
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 3 }}>
              {THEME_PRESETS.map((preset) => (
                <Chip
                  key={preset.name}
                  clickable
                  variant="outlined"
                  label={preset.name}
                  onClick={() =>
                    setConfig((prev) => ({
                      ...prev,
                      theme: {
                        ...prev.theme,
                        primaryColor: preset.primaryColor,
                        secondaryColor: preset.secondaryColor,
                        backgroundColor: preset.backgroundColor,
                        surfaceColor: preset.surfaceColor,
                        mode: preset.mode,
                        buttons: { ...prev.theme.buttons, ...preset.buttons },
                        ui: { ...prev.theme.ui, ...preset.ui },
                      },
                    }))
                  }
                  icon={
                    <Box
                      sx={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        bgcolor: preset.swatchColor ?? preset.primaryColor,
                        border: '1px solid rgba(0,0,0,0.12)',
                        ml: 0.75,
                      }}
                    />
                  }
                />
              ))}
            </Stack>

            <Grid container spacing={2.5} alignItems="center">
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <ColorField
                  label="Primary Brand"
                  value={config.theme.primaryColor}
                  onChange={(v) =>
                    setConfig({ ...config, theme: { ...config.theme, primaryColor: v } })
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <ColorField
                  label="Secondary / Accent"
                  value={config.theme.secondaryColor}
                  onChange={(v) =>
                    setConfig({ ...config, theme: { ...config.theme, secondaryColor: v } })
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <ColorField
                  label="Page Background"
                  value={config.theme.backgroundColor}
                  onChange={(v) =>
                    setConfig({ ...config, theme: { ...config.theme, backgroundColor: v } })
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <ColorField
                  label="Card Surface"
                  value={config.theme.surfaceColor}
                  onChange={(v) =>
                    setConfig({ ...config, theme: { ...config.theme, surfaceColor: v } })
                  }
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* 3. Button Styling (Primary, Secondary, Outlined + Shape & Shadow) */}
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ sm: 'center' }}
              spacing={1.5}
              sx={{ mb: 2.5 }}
            >
              <Box>
                <Typography variant="h6">Button Customization (Primary, Secondary &amp; Outlined)</Typography>
                <Typography variant="body2" color="text.secondary">
                  Control button fill colors, text contrast, hover states, corner shape, shadow, and casing.
                </Typography>
              </Box>
              <Button
                variant="outlined"
                size="small"
                startIcon={<AutoFixHighRoundedIcon fontSize="small" />}
                onClick={syncButtonsFromBrand}
              >
                Sync from Brand Colors
              </Button>
            </Stack>

            <Stack spacing={2.5}>
              {/* Primary Button Colors */}
              <Box>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.25 }}>
                  Primary Button (Book Now, Order Now, Confirm)
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <ColorField
                      label="Background Color"
                      value={buttons.primaryBg}
                      onChange={(v) => updateButtons('primaryBg', v)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <ColorField
                      label="Text Color"
                      value={buttons.primaryText}
                      onChange={(v) => updateButtons('primaryText', v)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <ColorField
                      label="Hover Background"
                      value={buttons.primaryHoverBg}
                      onChange={(v) => updateButtons('primaryHoverBg', v)}
                    />
                  </Grid>
                </Grid>
              </Box>

              <Divider />

              {/* Secondary Button Colors */}
              <Box>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.25 }}>
                  Secondary Button (CTA Banner &amp; Accent Actions)
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <ColorField
                      label="Background Color"
                      value={buttons.secondaryBg}
                      onChange={(v) => updateButtons('secondaryBg', v)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <ColorField
                      label="Text Color"
                      value={buttons.secondaryText}
                      onChange={(v) => updateButtons('secondaryText', v)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <ColorField
                      label="Hover Background"
                      value={buttons.secondaryHoverBg}
                      onChange={(v) => updateButtons('secondaryHoverBg', v)}
                    />
                  </Grid>
                </Grid>
              </Box>

              <Divider />

              {/* Outlined Button Colors */}
              <Box>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.25 }}>
                  Outlined Button (Browse Services, View All)
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <ColorField
                      label="Border Color"
                      value={buttons.outlinedBorderColor}
                      onChange={(v) => updateButtons('outlinedBorderColor', v)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <ColorField
                      label="Text Color"
                      value={buttons.outlinedTextColor}
                      onChange={(v) => updateButtons('outlinedTextColor', v)}
                    />
                  </Grid>
                </Grid>
              </Box>

              <Divider />

              {/* Button Shape, Shadow, Casing */}
              <Grid container spacing={2.5} alignItems="center">
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    select
                    size="small"
                    label="Button Shape (Corner Radius)"
                    value={buttons.radius}
                    onChange={(e) => updateButtons('radius', e.target.value as ButtonRadiusPreset)}
                    fullWidth
                  >
                    <MenuItem value="sharp">Sharp (4px)</MenuItem>
                    <MenuItem value="rounded">Rounded (10px — Default)</MenuItem>
                    <MenuItem value="soft">Soft Rounded (16px)</MenuItem>
                    <MenuItem value="pill">Pill / Capsule (Full)</MenuItem>
                  </TextField>
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    select
                    size="small"
                    label="Button Shadow"
                    value={buttons.shadow}
                    onChange={(e) => updateButtons('shadow', e.target.value as ButtonShadowPreset)}
                    fullWidth
                  >
                    <MenuItem value="none">Flat (No Shadow)</MenuItem>
                    <MenuItem value="subtle">Subtle Glow</MenuItem>
                    <MenuItem value="elevated">Elevated Drop Shadow</MenuItem>
                  </TextField>
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={buttons.uppercase}
                        onChange={(e) => updateButtons('uppercase', e.target.checked)}
                      />
                    }
                    label="UPPERCASE Labels"
                  />
                </Grid>
              </Grid>
            </Stack>
          </CardContent>
        </Card>

        {/* 4. Cards, Typography & Text Styling */}
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Cards, Typography &amp; Text Colors
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
              Fine-tune your website&apos;s font personality, card surfaces, and light-mode text contrast.
            </Typography>

            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  select
                  size="small"
                  label="Typography Style"
                  value={ui.fontStyle}
                  onChange={(e) => updateUi('fontStyle', e.target.value as FontStylePreset)}
                  fullWidth
                >
                  <MenuItem value="modern">Modern Sans (Clean Default)</MenuItem>
                  <MenuItem value="editorial">Editorial (Serif Headings + Sans Body)</MenuItem>
                  <MenuItem value="geometric">Geometric Studio (Avenir / Crisp)</MenuItem>
                  <MenuItem value="classic">Classic Corporate (Helvetica / Clean)</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  select
                  size="small"
                  label="Card Surface Style"
                  value={ui.cardStyle}
                  onChange={(e) => updateUi('cardStyle', e.target.value as CardStylePreset)}
                  fullWidth
                >
                  <MenuItem value="outlined">Outlined (Crisp Border)</MenuItem>
                  <MenuItem value="elevated">Elevated (Soft Shadow)</MenuItem>
                  <MenuItem value="flat">Flat (Borderless Surface)</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  select
                  size="small"
                  label="Card Corner Radius"
                  value={ui.cardRadius}
                  onChange={(e) => updateUi('cardRadius', e.target.value as CardRadiusPreset)}
                  fullWidth
                >
                  <MenuItem value="sharp">Sharp (6px)</MenuItem>
                  <MenuItem value="rounded">Rounded (14px — Default)</MenuItem>
                  <MenuItem value="extra">Extra Rounded (22px)</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <ColorField
                  label="Heading & Body Text Color (Light Mode)"
                  value={ui.textColor}
                  onChange={(v) => updateUi('textColor', v)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <ColorField
                  label="Muted / Secondary Text Color (Light Mode)"
                  value={ui.mutedTextColor}
                  onChange={(v) => updateUi('mutedTextColor', v)}
                />
              </Grid>
            </Grid>

            {/* Live Public Theme + Button + Card Preview */}
            <Box
              sx={{
                mt: 3.5,
                p: 3,
                borderRadius: 2.5,
                bgcolor: previewBg,
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography
                variant="caption"
                fontWeight={800}
                sx={{ color: previewMutedColor, display: 'block', mb: 1.5, letterSpacing: 1 }}
              >
                LIVE PUBLIC THEME &amp; BUTTON PREVIEW
              </Typography>

              <Box
                sx={{
                  p: 3,
                  borderRadius: `${CARD_RADIUS_PREVIEW_PX[ui.cardRadius]}px`,
                  bgcolor: previewSurface,
                  border:
                    ui.cardStyle === 'outlined' ? '1px solid rgba(148,163,184,0.32)' : 'none',
                  boxShadow:
                    ui.cardStyle === 'elevated'
                      ? isDarkPreview
                        ? '0 10px 30px rgba(0,0,0,0.45)'
                        : '0 10px 30px rgba(15,23,42,0.08)'
                      : 'none',
                }}
              >
                <Stack spacing={2}>
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    justifyContent="space-between"
                    alignItems={{ sm: 'center' }}
                    spacing={1}
                  >
                    <Box>
                      <Typography
                        variant="h6"
                        sx={{
                          fontFamily: previewHeadingFont,
                          color: previewHeadingColor,
                          fontWeight: 800,
                        }}
                      >
                        {config.companyName || 'Your Company'} — Signature Service
                      </Typography>
                      <Typography variant="body2" sx={{ color: previewMutedColor, mt: 0.25 }}>
                        {config.tagline || 'Preview how your typography, card surface & buttons look together.'}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        px: 1.5,
                        py: 0.5,
                        borderRadius:
                          buttons.radius === 'sharp'
                            ? '4px'
                            : buttons.radius === 'pill'
                            ? '999px'
                            : '10px',
                        bgcolor: config.theme.secondaryColor,
                        color: buttons.secondaryText,
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        alignSelf: 'flex-start',
                      }}
                    >
                      RM 168.00
                    </Box>
                  </Stack>

                  <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
                    <Box
                      component="button"
                      type="button"
                      sx={{
                        px: buttons.radius === 'pill' ? 3 : 2.5,
                        py: 1.1,
                        border: 'none',
                        cursor: 'pointer',
                        borderRadius: `${RADIUS_PREVIEW_PX[buttons.radius]}px`,
                        bgcolor: buttons.primaryBg,
                        color: buttons.primaryText,
                        boxShadow: SHADOW_PREVIEW_CSS[buttons.shadow],
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        textTransform: buttons.uppercase ? 'uppercase' : 'none',
                        letterSpacing: buttons.uppercase ? '0.06em' : '0em',
                        transition: 'background-color 0.15s ease',
                        '&:hover': { bgcolor: buttons.primaryHoverBg },
                      }}
                    >
                      {config.header.ctaText || 'Book Now'} (Primary)
                    </Box>

                    <Box
                      component="button"
                      type="button"
                      sx={{
                        px: buttons.radius === 'pill' ? 3 : 2.5,
                        py: 1.1,
                        border: 'none',
                        cursor: 'pointer',
                        borderRadius: `${RADIUS_PREVIEW_PX[buttons.radius]}px`,
                        bgcolor: buttons.secondaryBg,
                        color: buttons.secondaryText,
                        boxShadow: SHADOW_PREVIEW_CSS[buttons.shadow],
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        textTransform: buttons.uppercase ? 'uppercase' : 'none',
                        letterSpacing: buttons.uppercase ? '0.06em' : '0em',
                        transition: 'background-color 0.15s ease',
                        '&:hover': { bgcolor: buttons.secondaryHoverBg },
                      }}
                    >
                      Secondary CTA
                    </Box>

                    <Box
                      component="button"
                      type="button"
                      sx={{
                        px: buttons.radius === 'pill' ? 3 : 2.5,
                        py: 1.1,
                        cursor: 'pointer',
                        borderRadius: `${RADIUS_PREVIEW_PX[buttons.radius]}px`,
                        bgcolor: 'transparent',
                        border: `1.5px solid ${buttons.outlinedBorderColor}`,
                        color: buttons.outlinedTextColor,
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        textTransform: buttons.uppercase ? 'uppercase' : 'none',
                        letterSpacing: buttons.uppercase ? '0.06em' : '0em',
                      }}
                    >
                      Outlined Button
                    </Box>
                  </Stack>
                </Stack>
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* 5. Header & Footer Text */}
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Header &amp; Footer Labels
            </Typography>
            <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  label="Home Nav Label"
                  value={config.header.homeLabel}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      header: { ...config.header, homeLabel: e.target.value },
                    })
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  label="Services / Products Nav Label"
                  value={config.header.servicesLabel}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      header: { ...config.header, servicesLabel: e.target.value },
                    })
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  label="Header CTA Button Text"
                  value={config.header.ctaText}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      header: { ...config.header, ctaText: e.target.value },
                    })
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 7 }}>
                <TextField
                  label="Footer Description"
                  value={config.footer.description}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      footer: { ...config.footer, description: e.target.value },
                    })
                  }
                  multiline
                  rows={2}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 5 }}>
                <TextField
                  label="Copyright Text"
                  value={config.footer.copyrightText}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      footer: { ...config.footer, copyrightText: e.target.value },
                    })
                  }
                  fullWidth
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* 6. Contact & Social Info */}
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Contact &amp; Social Information
            </Typography>
            <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Phone Number"
                  value={config.contact.phone}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      contact: { ...config.contact, phone: e.target.value },
                    })
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Email Address"
                  value={config.contact.email}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      contact: { ...config.contact, email: e.target.value },
                    })
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Business Address"
                  value={config.contact.address}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      contact: { ...config.contact, address: e.target.value },
                    })
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Business Hours Summary (Footer)"
                  value={config.contact.businessHoursSummary}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      contact: { ...config.contact, businessHoursSummary: e.target.value },
                    })
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  label="WhatsApp URL"
                  value={config.contact.whatsappUrl}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      contact: { ...config.contact, whatsappUrl: e.target.value },
                    })
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  label="Instagram URL"
                  value={config.contact.instagramUrl}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      contact: { ...config.contact, instagramUrl: e.target.value },
                    })
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  label="Facebook URL"
                  value={config.contact.facebookUrl}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      contact: { ...config.contact, facebookUrl: e.target.value },
                    })
                  }
                  fullWidth
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Stack>

      <Snackbar
        open={Boolean(snack)}
        autoHideDuration={3500}
        onClose={() => setSnack(null)}
        message={snack}
      />
    </AdminShell>
  );
}
