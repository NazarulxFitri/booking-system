'use client';

import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  MenuItem,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import { AdminShell } from '@/components/admin/AdminShell';
import { ImageUploadField } from '@/components/admin/ImageUploadField';
import { getHomePageContent, saveHomePageContent } from '@/lib/dataService';
import { DEFAULT_HOME_CONTENT } from '@/lib/defaults';
import type { HighlightIconKey, HomePageContent } from '@/types';

export default function AdminCmsHomePage() {
  const [content, setContent] = useState<HomePageContent>(DEFAULT_HOME_CONTENT);
  const [saving, setSaving] = useState(false);
  const [snack, setSnack] = useState<string | null>(null);

  useEffect(() => {
    getHomePageContent().then(setContent).catch(console.error);
  }, []);

  const updateHighlight = (
    index: number,
    patch: Partial<{ title: string; description: string; icon: HighlightIconKey }>
  ) => {
    const next = [...content.about.highlights];
    next[index] = { ...next[index], ...patch };
    setContent({
      ...content,
      about: { ...content.about, highlights: next },
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveHomePageContent(content);
      setSnack('Home page content updated!');
    } catch (err) {
      setSnack(err instanceof Error ? err.message : 'Failed to save Home content.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell
      title="Home Page Content CMS"
      subtitle="Edit text and images for each fixed section of the Home landing page."
      action={
        <Button
          variant="contained"
          startIcon={<SaveRoundedIcon />}
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Save Home Content'}
        </Button>
      }
    >
      <Stack spacing={3}>
        {/* Section 1: Hero */}
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              1. Hero Section
            </Typography>
            <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Top Badge Text"
                  value={content.hero.badgeText}
                  onChange={(e) =>
                    setContent({ ...content, hero: { ...content.hero, badgeText: e.target.value } })
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Main Headline"
                  value={content.hero.title}
                  onChange={(e) =>
                    setContent({ ...content, hero: { ...content.hero, title: e.target.value } })
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Subtitle"
                  value={content.hero.subtitle}
                  onChange={(e) =>
                    setContent({ ...content, hero: { ...content.hero, subtitle: e.target.value } })
                  }
                  multiline
                  rows={2}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Primary CTA Button Text"
                  value={content.hero.ctaText}
                  onChange={(e) =>
                    setContent({ ...content, hero: { ...content.hero, ctaText: e.target.value } })
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Secondary Button Text"
                  value={content.hero.secondaryCtaText}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      hero: { ...content.hero, secondaryCtaText: e.target.value },
                    })
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <ImageUploadField
                  label="Hero Image"
                  value={content.hero.imageUrl}
                  onChange={(url) =>
                    setContent({ ...content, hero: { ...content.hero, imageUrl: url } })
                  }
                  helperText="Recommended aspect ratio 3:2 (e.g. 1200×800px)."
                  aspectRatio="3 / 2"
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Section 2: About & Highlights */}
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              2. About &amp; Highlights Section
            </Typography>
            <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  label="Eyebrow Label"
                  value={content.about.eyebrow}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      about: { ...content.about, eyebrow: e.target.value },
                    })
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 8 }}>
                <TextField
                  label="Section Title"
                  value={content.about.title}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      about: { ...content.about, title: e.target.value },
                    })
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Description Body"
                  value={content.about.body}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      about: { ...content.about, body: e.target.value },
                    })
                  }
                  multiline
                  rows={3}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <ImageUploadField
                  label="About Section Image"
                  value={content.about.imageUrl}
                  onChange={(url) =>
                    setContent({
                      ...content,
                      about: { ...content.about, imageUrl: url },
                    })
                  }
                  helperText="Recommended aspect ratio 4:3."
                  aspectRatio="4 / 3"
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5, mt: 1 }}>
                  3 Fixed Highlight Cards
                </Typography>
                <Grid container spacing={2}>
                  {content.about.highlights.map((h, idx) => (
                    <Grid key={h.id} size={{ xs: 12, md: 4 }}>
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: 2,
                          border: '1px solid',
                          borderColor: 'divider',
                          bgcolor: 'background.default',
                        }}
                      >
                        <Stack spacing={1.5}>
                          <Typography variant="caption" fontWeight={700} color="text.secondary">
                            Highlight #{idx + 1}
                          </Typography>
                          <TextField
                            size="small"
                            label="Title"
                            value={h.title}
                            onChange={(e) => updateHighlight(idx, { title: e.target.value })}
                            fullWidth
                          />
                          <TextField
                            size="small"
                            label="Description"
                            value={h.description}
                            onChange={(e) => updateHighlight(idx, { description: e.target.value })}
                            multiline
                            rows={2}
                            fullWidth
                          />
                          <TextField
                            select
                            size="small"
                            label="Icon"
                            value={h.icon}
                            onChange={(e) =>
                              updateHighlight(idx, { icon: e.target.value as HighlightIconKey })
                            }
                            fullWidth
                          >
                            <MenuItem value="verified">Verified Badge</MenuItem>
                            <MenuItem value="schedule">Clock / Schedule</MenuItem>
                            <MenuItem value="star">Star</MenuItem>
                            <MenuItem value="support">Support</MenuItem>
                          </TextField>
                        </Stack>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Section 3: Featured Preview */}
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              3. Featured Offerings Section Header
            </Typography>
            <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  label="Eyebrow Label"
                  value={content.featured.eyebrow}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      featured: { ...content.featured, eyebrow: e.target.value },
                    })
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 8 }}>
                <TextField
                  label="Section Title"
                  value={content.featured.title}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      featured: { ...content.featured, title: e.target.value },
                    })
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 8 }}>
                <TextField
                  label="Subtitle"
                  value={content.featured.subtitle}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      featured: { ...content.featured, subtitle: e.target.value },
                    })
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  label="View All Button Label"
                  value={content.featured.viewAllText}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      featured: { ...content.featured, viewAllText: e.target.value },
                    })
                  }
                  fullWidth
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Section 4: Bottom CTA Banner */}
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              4. Bottom Call-To-Action Banner
            </Typography>
            <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
              <Grid size={{ xs: 12, md: 8 }}>
                <TextField
                  label="Banner Headline"
                  value={content.ctaBanner.title}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      ctaBanner: { ...content.ctaBanner, title: e.target.value },
                    })
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  label="Button Label"
                  value={content.ctaBanner.buttonText}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      ctaBanner: { ...content.ctaBanner, buttonText: e.target.value },
                    })
                  }
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Banner Description"
                  value={content.ctaBanner.body}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      ctaBanner: { ...content.ctaBanner, body: e.target.value },
                    })
                  }
                  multiline
                  rows={2}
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
