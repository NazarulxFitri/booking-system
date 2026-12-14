'use client';

import React, { useEffect, useState } from 'react';
import {
  Button,
  Card,
  CardContent,
  Grid,
  Snackbar,
  TextField,
  Typography,
} from '@mui/material';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import { AdminShell } from '@/components/admin/AdminShell';
import { ImageUploadField } from '@/components/admin/ImageUploadField';
import { getServicesPageContent, saveServicesPageContent } from '@/lib/dataService';
import { DEFAULT_SERVICES_CONTENT } from '@/lib/defaults';
import type { ServicesPageContent } from '@/types';

export default function AdminCmsServicesPage() {
  const [content, setContent] = useState<ServicesPageContent>(DEFAULT_SERVICES_CONTENT);
  const [saving, setSaving] = useState(false);
  const [snack, setSnack] = useState<string | null>(null);

  useEffect(() => {
    getServicesPageContent().then(setContent).catch(console.error);
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveServicesPageContent(content);
      setSnack('Services & Products page content saved!');
    } catch (err) {
      setSnack(err instanceof Error ? err.message : 'Failed to save Services page content.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell
      title="Services Page Content CMS"
      subtitle="Edit the fixed header banner text and background image for the Products & Services page. Items themselves are managed under Services & Products."
      action={
        <Button
          variant="contained"
          startIcon={<SaveRoundedIcon />}
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Save Page Content'}
        </Button>
      }
    >
      <Card variant="outlined" sx={{ borderRadius: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Page Banner Settings
          </Typography>
          <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Eyebrow Label"
                value={content.eyebrow}
                onChange={(e) => setContent({ ...content, eyebrow: e.target.value })}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, md: 8 }}>
              <TextField
                label="Page Title"
                value={content.title}
                onChange={(e) => setContent({ ...content, title: e.target.value })}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Page Subtitle"
                value={content.subtitle}
                onChange={(e) => setContent({ ...content, subtitle: e.target.value })}
                multiline
                rows={2}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <ImageUploadField
                label="Banner Background Image"
                value={content.bannerImageUrl}
                onChange={(url) => setContent({ ...content, bannerImageUrl: url })}
                helperText="Recommended wide landscape banner (e.g. 1600×450px)."
                aspectRatio="16 / 5"
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Empty Catalog Message"
                value={content.emptyMessage}
                onChange={(e) => setContent({ ...content, emptyMessage: e.target.value })}
                fullWidth
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Snackbar
        open={Boolean(snack)}
        autoHideDuration={3500}
        onClose={() => setSnack(null)}
        message={snack}
      />
    </AdminShell>
  );
}
