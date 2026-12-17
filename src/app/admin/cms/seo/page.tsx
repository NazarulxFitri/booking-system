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
  Snackbar,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import PublicOutlinedIcon from '@mui/icons-material/PublicOutlined';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';
import { AdminShell } from '@/components/admin/AdminShell';
import { ImageUploadField } from '@/components/admin/ImageUploadField';
import { useSiteConfig } from '@/components/providers/SiteProvider';
import { getSiteConfig, saveSiteConfig } from '@/lib/dataService';
import { DEFAULT_SITE_CONFIG } from '@/lib/defaults';
import type { SiteConfig, SiteSeoConfig } from '@/types';

export default function AdminCmsSeoPage() {
  const { setSiteConfigLocal } = useSiteConfig();
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [saving, setSaving] = useState(false);
  const [snack, setSnack] = useState<string | null>(null);

  useEffect(() => {
    getSiteConfig().then(setConfig).catch(console.error);
  }, []);

  const updateSeo = <K extends keyof SiteSeoConfig>(key: K, value: SiteSeoConfig[K]) => {
    setConfig((prev) => ({
      ...prev,
      seo: {
        ...prev.seo,
        [key]: value,
      },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveSiteConfig(config);
      setSiteConfigLocal(config);
      setSnack('SEO, meta tags, social share image & favicon saved!');
    } catch (err) {
      setSnack(err instanceof Error ? err.message : 'Failed to save SEO settings.');
    } finally {
      setSaving(false);
    }
  };

  const descLen = config.seo.metaDescription.length;
  const previewUrl = (config.seo.canonicalUrl || 'https://yourdomain.com').replace(/\/$/, '');
  const previewShareImg = config.seo.ogImageUrl || config.logoUrl;

  return (
    <AdminShell
      title="SEO & Metadata CMS"
      subtitle="Configure browser tab titles, meta descriptions, keywords, Open Graph / WhatsApp link previews, and your site favicon."
      action={
        <Button
          variant="contained"
          startIcon={<SaveRoundedIcon />}
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Save SEO Settings'}
        </Button>
      }
    >
      <Stack spacing={3}>
        {/* Page Titles */}
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Browser Tab &amp; Page Titles
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
              Controls the &lt;title&gt; tag shown in browser tabs, Google search results, and shared
              links.
            </Typography>
            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Home / Default Site Title"
                  value={config.seo.siteTitle}
                  onChange={(e) => updateSeo('siteTitle', e.target.value)}
                  placeholder="e.g. Aurelia Studio — Online Booking & Wellness Kuala Lumpur"
                  helperText={`${config.seo.siteTitle.length} characters (recommended 50–60)`}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Services & Products Page Title (/services)"
                  value={config.seo.servicesPageTitle}
                  onChange={(e) => updateSeo('servicesPageTitle', e.target.value)}
                  placeholder="e.g. Services & Products | Aurelia Studio"
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Admin Panel Title (/admin)"
                  value={config.seo.adminPageTitle}
                  onChange={(e) => updateSeo('adminPageTitle', e.target.value)}
                  placeholder="e.g. Admin Panel | Aurelia Studio"
                  fullWidth
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Meta Descriptions & Keywords */}
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Meta Descriptions &amp; Keywords
            </Typography>
            <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Home / Default Meta Description"
                  value={config.seo.metaDescription}
                  onChange={(e) => updateSeo('metaDescription', e.target.value)}
                  multiline
                  rows={2}
                  helperText={`${descLen} characters (recommended 120–160 for Google & WhatsApp previews)`}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Services & Products Page Meta Description (/services)"
                  value={config.seo.servicesMetaDescription}
                  onChange={(e) => updateSeo('servicesMetaDescription', e.target.value)}
                  multiline
                  rows={2}
                  helperText="Leave blank to reuse the default meta description."
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 8 }}>
                <TextField
                  label="SEO Keywords (comma-separated)"
                  value={config.seo.keywords}
                  onChange={(e) => updateSeo('keywords', e.target.value)}
                  placeholder="e.g. online booking, facial spa bangsar, wellness studio malaysia"
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  label="Canonical / Website URL"
                  value={config.seo.canonicalUrl}
                  onChange={(e) => updateSeo('canonicalUrl', e.target.value)}
                  placeholder="https://yourdomain.com"
                  helperText="Your live domain (used for og:url & canonical tag)."
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={config.seo.robotsIndex}
                      onChange={(e) => updateSeo('robotsIndex', e.target.checked)}
                    />
                  }
                  label={
                    <Box>
                      <Typography variant="subtitle2" fontWeight={700}>
                        Allow Search Engines to Index Public Website
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Turn off while staging or building a client site. (/admin is always hidden
                        from search engines automatically.)
                      </Typography>
                    </Box>
                  }
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Social Share Image (OG Image) & Favicon */}
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Social Share Preview Image &amp; Favicon
            </Typography>
            <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
              <Grid size={{ xs: 12, md: 7 }}>
                <ImageUploadField
                  label="Open Graph / Social Share Image (WhatsApp, Facebook, X)"
                  value={config.seo.ogImageUrl}
                  onChange={(url) => updateSeo('ogImageUrl', url)}
                  helperText="Recommended 1200×630px landscape image. Falls back to your Company Logo if empty."
                  aspectRatio="1200 / 630"
                />
              </Grid>
              <Grid size={{ xs: 12, md: 5 }}>
                <ImageUploadField
                  label="Website Favicon (Browser Tab Icon)"
                  value={config.seo.faviconUrl}
                  onChange={(url) => updateSeo('faviconUrl', url)}
                  helperText="Square PNG, SVG, or ICO (e.g. 64×64 or 512×512). Leave blank for default icon."
                  aspectRatio="1 / 1"
                  contain
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Live Google & Social Share Preview */}
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Live Search &amp; Link Share Previews
            </Typography>
            <Grid container spacing={3} sx={{ mt: 0.5 }}>
              {/* Google Search Preview */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                  <PublicOutlinedIcon fontSize="small" color="primary" />
                  <Typography variant="subtitle2" fontWeight={700}>
                    Google Search Preview
                  </Typography>
                  {!config.seo.robotsIndex && (
                    <Chip size="small" color="warning" label="noindex enabled" />
                  )}
                </Stack>
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: 2.5,
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.default',
                  }}
                >
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.75 }}>
                    <Box
                      sx={{
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        bgcolor: 'primary.main',
                        color: '#fff',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                      }}
                    >
                      {config.seo.faviconUrl ? (
                        <Box
                          component="img"
                          src={config.seo.faviconUrl}
                          alt="Favicon"
                          sx={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        />
                      ) : (
                        (config.companyName || 'A').charAt(0).toUpperCase()
                      )}
                    </Box>
                    <Box>
                      <Typography variant="caption" fontWeight={700} display="block" lineHeight={1.1}>
                        {config.companyName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" lineHeight={1.1}>
                        {previewUrl}
                      </Typography>
                    </Box>
                  </Stack>
                  <Typography
                    variant="subtitle1"
                    sx={{ color: '#1a0dab', fontWeight: 600, lineHeight: 1.3, mb: 0.5 }}
                  >
                    {config.seo.siteTitle || 'Your Site Title'}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      lineHeight: 1.5,
                    }}
                  >
                    {config.seo.metaDescription || 'Your meta description will appear here.'}
                  </Typography>
                </Box>
              </Grid>

              {/* WhatsApp / Social Share Card Preview */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                  <ShareOutlinedIcon fontSize="small" color="primary" />
                  <Typography variant="subtitle2" fontWeight={700}>
                    WhatsApp / Social Link Preview
                  </Typography>
                </Stack>
                <Box
                  sx={{
                    borderRadius: 2.5,
                    border: '1px solid',
                    borderColor: 'divider',
                    overflow: 'hidden',
                    bgcolor: 'background.default',
                  }}
                >
                  {previewShareImg ? (
                    <Box
                      component="img"
                      src={previewShareImg}
                      alt="OG preview"
                      sx={{
                        width: '100%',
                        aspectRatio: '1200 / 630',
                        maxHeight: 170,
                        objectFit: 'cover',
                        display: 'block',
                        bgcolor: 'background.paper',
                      }}
                    />
                  ) : (
                    <Stack
                      alignItems="center"
                      justifyContent="center"
                      sx={{ height: 110, bgcolor: 'action.hover', color: 'text.secondary' }}
                    >
                      <Typography variant="caption">
                        Upload an Open Graph image (1200×630) for rich link cards
                      </Typography>
                    </Stack>
                  )}
                  <Divider />
                  <Box sx={{ p: 2 }}>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}
                    >
                      {previewUrl.replace(/^https?:\/\//, '')}
                    </Typography>
                    <Typography variant="subtitle2" fontWeight={700} sx={{ mt: 0.25 }}>
                      {config.seo.siteTitle || 'Your Site Title'}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        mt: 0.25,
                      }}
                    >
                      {config.seo.metaDescription || 'Your meta description preview.'}
                    </Typography>
                  </Box>
                </Box>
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
