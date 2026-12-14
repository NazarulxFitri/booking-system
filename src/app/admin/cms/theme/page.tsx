'use client';

import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControlLabel,
  Grid,
  Snackbar,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import { AdminShell } from '@/components/admin/AdminShell';
import { ImageUploadField } from '@/components/admin/ImageUploadField';
import { useSiteConfig } from '@/components/providers/SiteProvider';
import { getSiteConfig, saveSiteConfig } from '@/lib/dataService';
import { DEFAULT_SITE_CONFIG } from '@/lib/defaults';
import type { SiteConfig } from '@/types';

const THEME_PRESETS: {
  name: string;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  surfaceColor: string;
  mode: 'light' | 'dark';
}[] = [
  {
    name: 'Botanical Green',
    primaryColor: '#1B4332',
    secondaryColor: '#D4A373',
    backgroundColor: '#FAF9F6',
    surfaceColor: '#FFFFFF',
    mode: 'light',
  },
  {
    name: 'Ocean Navy',
    primaryColor: '#0F4C81',
    secondaryColor: '#F59E0B',
    backgroundColor: '#F8FAFC',
    surfaceColor: '#FFFFFF',
    mode: 'light',
  },
  {
    name: 'Warm Terracotta',
    primaryColor: '#9A3412',
    secondaryColor: '#0D9488',
    backgroundColor: '#FFFBF5',
    surfaceColor: '#FFFFFF',
    mode: 'light',
  },
  {
    name: 'Royal Plum',
    primaryColor: '#581C87',
    secondaryColor: '#EC4899',
    backgroundColor: '#FAF5FF',
    surfaceColor: '#FFFFFF',
    mode: 'light',
  },
  {
    name: 'Minimal Slate',
    primaryColor: '#111827',
    secondaryColor: '#3B82F6',
    backgroundColor: '#F9FAFB',
    surfaceColor: '#FFFFFF',
    mode: 'light',
  },
  {
    name: 'Midnight Gold (Dark)',
    primaryColor: '#D4A373',
    secondaryColor: '#34D399',
    backgroundColor: '#111614',
    surfaceColor: '#1A211E',
    mode: 'dark',
  },
];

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
    <Stack direction="row" spacing={1.5} alignItems="center">
      <Box
        component="input"
        type="color"
        value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : '#1B4332'}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
        sx={{
          width: 44,
          height: 44,
          p: 0.25,
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider',
          cursor: 'pointer',
          bgcolor: 'transparent',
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

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveSiteConfig(config);
      setSiteConfigLocal(config);
      setSnack('Brand, logo, theme colors & contact details saved!');
    } catch (err) {
      setSnack(err instanceof Error ? err.message : 'Failed to save site settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell
      title="Brand, Logo & Theme CMS"
      subtitle="Customize your company identity, logo, website colors, header/footer text, and contact info. Page layout stays cleanly fixed."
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
        {/* Brand Identity & Logo */}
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

        {/* Theme Colors & Presets */}
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ sm: 'center' }}
              sx={{ mb: 2 }}
            >
              <Box>
                <Typography variant="h6">Public Website Theme Colors</Typography>
                <Typography variant="body2" color="text.secondary">
                  Pick a quick preset or fine-tune your exact brand colors.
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
                    setConfig({
                      ...config,
                      theme: {
                        primaryColor: preset.primaryColor,
                        secondaryColor: preset.secondaryColor,
                        backgroundColor: preset.backgroundColor,
                        surfaceColor: preset.surfaceColor,
                        mode: preset.mode,
                      },
                    })
                  }
                  icon={
                    <Box
                      sx={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        bgcolor: preset.primaryColor,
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
                  label="Primary Color"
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

            {/* Live Mini Theme Preview */}
            <Box
              sx={{
                mt: 3,
                p: 2.5,
                borderRadius: 2.5,
                bgcolor: config.theme.mode === 'dark' ? '#111614' : config.theme.backgroundColor,
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography
                variant="caption"
                fontWeight={700}
                sx={{
                  color: config.theme.mode === 'dark' ? '#cbd5e1' : '#475569',
                  display: 'block',
                  mb: 1.5,
                }}
              >
                LIVE PUBLIC THEME PREVIEW
              </Typography>
              <Box
                sx={{
                  p: 2.5,
                  borderRadius: 2,
                  bgcolor: config.theme.mode === 'dark' ? '#1A211E' : config.theme.surfaceColor,
                  border: '1px solid rgba(148,163,184,0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 2,
                }}
              >
                <Box>
                  <Typography
                    variant="subtitle1"
                    fontWeight={800}
                    sx={{ color: config.theme.mode === 'dark' ? '#f8fafc' : '#0f172a' }}
                  >
                    {config.companyName || 'Your Company'}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: config.theme.mode === 'dark' ? '#94a3b8' : '#64748b' }}
                  >
                    {config.tagline || 'Your tagline preview'}
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1}>
                  <Box
                    sx={{
                      px: 2,
                      py: 0.75,
                      borderRadius: 2,
                      bgcolor: config.theme.primaryColor,
                      color: '#fff',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                    }}
                  >
                    {config.header.ctaText || 'Book Now'}
                  </Box>
                  <Box
                    sx={{
                      px: 2,
                      py: 0.75,
                      borderRadius: 2,
                      bgcolor: config.theme.secondaryColor,
                      color: '#111',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                    }}
                  >
                    Accent Tag
                  </Box>
                </Stack>
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* Header & Footer Text */}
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

        {/* Contact & Social Info */}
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
