'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import dayjs from 'dayjs';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import BookOnlineRoundedIcon from '@mui/icons-material/BookOnlineRounded';
import CalendarTodayRoundedIcon from '@mui/icons-material/CalendarTodayRounded';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import PaletteOutlinedIcon from '@mui/icons-material/PaletteOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import { AdminShell } from '@/components/admin/AdminShell';
import { useSiteConfig } from '@/components/providers/SiteProvider';
import { getBookings, getOfferings, seedInitialData } from '@/lib/dataService';
import { formatRM, formatTimeLabel } from '@/lib/slots';
import type { Booking, Offering } from '@/types';

export default function AdminDashboardPage() {
  const { refreshSiteConfig } = useSiteConfig();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [offerings, setOfferings] = useState<Offering[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [snack, setSnack] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [b, o] = await Promise.all([getBookings(), getOfferings(false)]);
      setBookings(b);
      setOfferings(o);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const todayStr = dayjs().format('YYYY-MM-DD');
  const todaysBookings = bookings.filter(
    (b) => b.bookingDate === todayStr && b.status !== 'cancelled'
  ).length;
  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;
  const totalRevenue = bookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((sum, b) => sum + (b.totalPrice || 0), 0);
  const activeOfferings = offerings.filter((o) => o.isActive).length;

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedInitialData();
      await Promise.all([loadData(), refreshSiteConfig()]);
      setSnack('Default sample content, theme, offerings & hours initialized.');
    } catch (err) {
      setSnack(err instanceof Error ? err.message : 'Failed to seed data.');
    } finally {
      setSeeding(false);
    }
  };

  const stats = [
    {
      label: "Today's Appointments",
      value: String(todaysBookings),
      icon: <CalendarTodayRoundedIcon />,
      color: 'primary.main',
    },
    {
      label: 'Confirmed Bookings & Orders',
      value: String(confirmedCount),
      icon: <BookOnlineRoundedIcon />,
      color: 'success.main',
    },
    {
      label: 'Total Value (Non-Cancelled)',
      value: formatRM(totalRevenue),
      icon: <PaymentsOutlinedIcon />,
      color: 'secondary.dark',
    },
    {
      label: 'Active Services & Products',
      value: `${activeOfferings} / ${offerings.length}`,
      icon: <Inventory2OutlinedIcon />,
      color: 'info.main',
    },
  ];

  return (
    <AdminShell
      title="Dashboard"
      subtitle="Quick overview of your bookings, catalog, and website CMS."
      action={
        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<RestartAltRoundedIcon />}
            onClick={handleSeed}
            disabled={seeding}
          >
            {seeding ? 'Seeding...' : 'Seed Default Data'}
          </Button>
          <Button
            component={Link}
            href="/admin/offerings"
            variant="contained"
            startIcon={<AddRoundedIcon />}
          >
            Add Item
          </Button>
        </Stack>
      }
    >
      {/* KPI Cards */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        {stats.map((s) => (
          <Grid key={s.label} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Card variant="outlined" sx={{ borderRadius: 3, height: '100%' }}>
              <CardContent sx={{ p: 2.5 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                  <Box>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                      {s.label}
                    </Typography>
                    <Typography variant="h5" sx={{ mt: 0.75 }}>
                      {loading ? '—' : s.value}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      width: 42,
                      height: 42,
                      borderRadius: 2.5,
                      bgcolor: 'action.hover',
                      color: s.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {s.icon}
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Quick CMS & Portal Shortcuts */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
                <Box>
                  <Typography variant="h6">Customize Website Branding &amp; Theme</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    Upload logo, switch primary &amp; secondary theme colors, and edit contact info.
                  </Typography>
                </Box>
                <Button
                  component={Link}
                  href="/admin/cms/theme"
                  variant="outlined"
                  startIcon={<PaletteOutlinedIcon />}
                  sx={{ flexShrink: 0 }}
                >
                  Open CMS
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
                <Box>
                  <Typography variant="h6">Manage Services &amp; Products</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    Add bookable services (with time slots) or products with RM pricing.
                  </Typography>
                </Box>
                <Button
                  component={Link}
                  href="/admin/offerings"
                  variant="outlined"
                  startIcon={<Inventory2OutlinedIcon />}
                  sx={{ flexShrink: 0 }}
                >
                  Manage Catalog
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Latest Bookings Table */}
      <Card variant="outlined" sx={{ borderRadius: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ mb: 2 }}
          >
            <Typography variant="h6">Recent Bookings &amp; Orders</Typography>
            <Button
              component={Link}
              href="/admin/bookings"
              size="small"
              endIcon={<ArrowForwardRoundedIcon />}
            >
              View All
            </Button>
          </Stack>

          {bookings.length === 0 ? (
            <Alert severity="info">
              No customer bookings or orders yet. Visit the public website to submit a test booking!
            </Alert>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Reference</TableCell>
                    <TableCell>Customer</TableCell>
                    <TableCell>Item</TableCell>
                    <TableCell>Schedule / Qty</TableCell>
                    <TableCell align="right">Total</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {bookings.slice(0, 6).map((b) => (
                    <TableRow key={b.id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={700}>
                          {b.referenceCode}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {b.customerName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {b.customerPhone}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Typography variant="body2">{b.offeringName}</Typography>
                          <Chip
                            size="small"
                            variant="outlined"
                            label={b.offeringType === 'service' ? 'Service' : 'Product'}
                          />
                        </Stack>
                      </TableCell>
                      <TableCell>
                        {b.offeringType === 'service' && b.bookingDate && b.timeSlot ? (
                          <Typography variant="body2">
                            {dayjs(b.bookingDate).format('DD MMM YYYY')} ·{' '}
                            {formatTimeLabel(b.timeSlot)}
                          </Typography>
                        ) : (
                          <Typography variant="body2">Qty: {b.quantity}</Typography>
                        )}
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" fontWeight={700}>
                          {formatRM(b.totalPrice)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={b.status}
                          color={
                            b.status === 'confirmed'
                              ? 'success'
                              : b.status === 'completed'
                              ? 'info'
                              : 'error'
                          }
                          sx={{ textTransform: 'capitalize' }}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      <Snackbar
        open={Boolean(snack)}
        autoHideDuration={4000}
        onClose={() => setSnack(null)}
        message={snack}
      />
    </AdminShell>
  );
}
