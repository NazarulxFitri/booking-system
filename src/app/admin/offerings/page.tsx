'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  Snackbar,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { AdminShell } from '@/components/admin/AdminShell';
import { ImageUploadField } from '@/components/admin/ImageUploadField';
import {
  createOffering,
  deleteOffering,
  getOfferings,
  updateOffering,
} from '@/lib/dataService';
import { formatRM } from '@/lib/slots';
import type { Offering, OfferingInput } from '@/types';

const EMPTY_FORM: OfferingInput = {
  isService: true,
  name: '',
  description: '',
  price: 0,
  durationMinutes: 60,
  imageUrl: '',
  isActive: true,
  isFeatured: false,
  sortOrder: 1,
};

export default function AdminOfferingsPage() {
  const [offerings, setOfferings] = useState<Offering[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<OfferingInput>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [snack, setSnack] = useState<string | null>(null);

  const loadOfferings = useCallback(async () => {
    setLoading(true);
    try {
      const items = await getOfferings(false);
      setOfferings(items);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOfferings();
  }, [loadOfferings]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sortOrder: offerings.length + 1 });
    setError(null);
    setDialogOpen(true);
  };

  const openEdit = (item: Offering) => {
    setEditingId(item.id);
    setForm({
      isService: item.isService,
      name: item.name,
      description: item.description,
      price: item.price,
      durationMinutes: item.durationMinutes,
      imageUrl: item.imageUrl,
      isActive: item.isActive,
      isFeatured: item.isFeatured,
      sortOrder: item.sortOrder,
    });
    setError(null);
    setDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.name.trim()) {
      setError('Item name is required.');
      return;
    }
    if (Number(form.price) < 0) {
      setError('Price must be 0 or greater.');
      return;
    }

    setSaving(true);
    try {
      const payload: OfferingInput = {
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price) || 0,
        durationMinutes: form.isService ? Math.max(15, Number(form.durationMinutes) || 60) : 0,
        sortOrder: Number(form.sortOrder) || 1,
      };

      if (editingId) {
        await updateOffering(editingId, payload);
        setSnack('Item updated.');
      } else {
        await createOffering(payload);
        setSnack('New item created.');
      }
      setDialogOpen(false);
      await loadOfferings();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save item.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item: Offering) => {
    try {
      await updateOffering(item.id, { isActive: !item.isActive });
      await loadOfferings();
    } catch (err) {
      setSnack(err instanceof Error ? err.message : 'Could not update item.');
    }
  };

  const handleDelete = async (item: Offering) => {
    if (!window.confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    try {
      await deleteOffering(item.id);
      setSnack('Item deleted.');
      await loadOfferings();
    } catch (err) {
      setSnack(err instanceof Error ? err.message : 'Could not delete item.');
    }
  };

  return (
    <AdminShell
      title="Services & Products"
      subtitle="Manage everything displayed on your public website. Check 'Bookable Service' to enable date & time slot booking."
      action={
        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openCreate}>
          Add Service / Product
        </Button>
      }
    >
      {!loading && offerings.length === 0 ? (
        <Alert severity="info">
          No services or products yet. Click <strong>Add Service / Product</strong> to create your
          first item.
        </Alert>
      ) : (
        <Grid container spacing={2.5}>
          {offerings.map((item) => (
            <Grid key={item.id} size={{ xs: 12, sm: 6, lg: 4 }}>
              <Card
                variant="outlined"
                sx={{
                  borderRadius: 3,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  opacity: item.isActive ? 1 : 0.65,
                }}
              >
                <Box
                  sx={{
                    aspectRatio: '16 / 9',
                    bgcolor: 'action.hover',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  {item.imageUrl && (
                    <Box
                      component="img"
                      src={item.imageUrl}
                      alt={item.name}
                      sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  )}
                  <Stack
                    direction="row"
                    spacing={0.75}
                    sx={{ position: 'absolute', top: 10, left: 10 }}
                  >
                    <Chip
                      size="small"
                      color={item.isService ? 'primary' : 'secondary'}
                      label={item.isService ? 'Service (Date & Time)' : 'Product'}
                      sx={{ fontWeight: 700 }}
                    />
                    {item.isFeatured && (
                      <Chip size="small" label="Featured" color="warning" sx={{ fontWeight: 700 }} />
                    )}
                  </Stack>
                </Box>

                <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', p: 2.5 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
                    <Typography variant="h6" sx={{ lineHeight: 1.25 }}>
                      {item.name}
                    </Typography>
                    <Typography variant="subtitle1" fontWeight={800} color="primary.main" noWrap>
                      {formatRM(item.price)}
                    </Typography>
                  </Stack>

                  {item.isService && (
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                      Duration: {item.durationMinutes} mins
                    </Typography>
                  )}

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      mt: 1,
                      mb: 2,
                      flexGrow: 1,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {item.description}
                  </Typography>

                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{ pt: 1.5, borderTop: '1px solid', borderColor: 'divider' }}
                  >
                    <FormControlLabel
                      control={
                        <Switch
                          size="small"
                          checked={item.isActive}
                          onChange={() => handleToggleActive(item)}
                        />
                      }
                      label={
                        <Typography variant="caption" fontWeight={600}>
                          {item.isActive ? 'Active' : 'Hidden'}
                        </Typography>
                      }
                    />
                    <Stack direction="row" spacing={0.5}>
                      <IconButton size="small" onClick={() => openEdit(item)} aria-label="Edit item">
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDelete(item)}
                        aria-label="Delete item"
                      >
                        <DeleteOutlineRoundedIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Create / Edit Offering Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={saving ? undefined : () => setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <Box component="form" onSubmit={handleSave}>
          <DialogTitle>{editingId ? 'Edit Service / Product' : 'Add Service / Product'}</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2.25} sx={{ mt: 0.5 }}>
              {error && <Alert severity="error">{error}</Alert>}

              {/* Core Checkbox: Service vs Product */}
              <Box
                sx={{
                  p: 1.75,
                  borderRadius: 2,
                  bgcolor: 'action.hover',
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={form.isService}
                      onChange={(e) => setForm({ ...form, isService: e.target.checked })}
                    />
                  }
                  label={
                    <Box>
                      <Typography variant="subtitle2" fontWeight={700}>
                        Offer as a Bookable Service (Date &amp; Time Slot)
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Checked = customers book a date &amp; time slot. Unchecked = sold as a
                        Product (quantity order).
                      </Typography>
                    </Box>
                  }
                />
              </Box>

              <TextField
                label="Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder={
                  form.isService ? 'e.g. Signature Botanical Facial' : 'e.g. Botanical Repair Serum'
                }
                fullWidth
                required
              />

              <TextField
                label="Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                multiline
                rows={3}
                fullWidth
              />

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="Price"
                  type="number"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                  slotProps={{
                    input: {
                      startAdornment: <InputAdornment position="start">RM</InputAdornment>,
                    },
                    htmlInput: { min: 0, step: '0.01' },
                  }}
                  fullWidth
                  required
                />

                {form.isService && (
                  <TextField
                    label="Duration (Minutes)"
                    type="number"
                    value={form.durationMinutes}
                    onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
                    slotProps={{ htmlInput: { min: 15, step: 15 } }}
                    fullWidth
                  />
                )}

                <TextField
                  label="Display Order"
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                  slotProps={{ htmlInput: { min: 1 } }}
                  sx={{ minWidth: 120 }}
                />
              </Stack>

              <ImageUploadField
                label="Item Image"
                value={form.imageUrl}
                onChange={(url) => setForm({ ...form, imageUrl: url })}
                helperText="Recommended landscape ratio (16:10 or 4:3)."
              />

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={form.isActive}
                      onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    />
                  }
                  label="Active (Visible on Website)"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={form.isFeatured}
                      onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                    />
                  }
                  label="Featured on Home Page"
                />
              </Stack>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setDialogOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Item'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Snackbar
        open={Boolean(snack)}
        autoHideDuration={3500}
        onClose={() => setSnack(null)}
        message={snack}
      />
    </AdminShell>
  );
}
