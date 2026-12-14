'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { AdminShell } from '@/components/admin/AdminShell';
import { getBookings, updateBookingStatus } from '@/lib/dataService';
import { formatRM, formatTimeLabel } from '@/lib/slots';
import type { Booking, BookingStatus } from '@/types';

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'service' | 'product'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [selected, setSelected] = useState<Booking | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [snack, setSnack] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const list = await getBookings();
      setBookings(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (typeFilter !== 'all' && b.offeringType !== typeFilter) return false;
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (q) {
        const hay = `${b.referenceCode} ${b.customerName} ${b.customerPhone} ${b.customerEmail} ${b.offeringName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookings, search, typeFilter, statusFilter]);

  const handleStatusChange = async (booking: Booking, nextStatus: BookingStatus) => {
    setUpdatingId(booking.id);
    try {
      await updateBookingStatus(booking, nextStatus);
      await loadBookings();
      if (selected?.id === booking.id) {
        setSelected({ ...booking, status: nextStatus });
      }
      setSnack(
        nextStatus === 'cancelled' && booking.offeringType === 'service'
          ? 'Booking cancelled and its time slot has been released.'
          : `Status updated to ${nextStatus}.`
      );
    } catch (err) {
      setSnack(err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <AdminShell
      title="Bookings & Orders"
      subtitle="View who booked your services or ordered products. Cancelling a service booking automatically frees its time slot."
      action={
        <Button
          variant="outlined"
          startIcon={<RefreshRoundedIcon />}
          onClick={loadBookings}
          disabled={loading}
        >
          Refresh
        </Button>
      }
    >
      <Card variant="outlined" sx={{ borderRadius: 3 }}>
        <CardContent sx={{ p: 3 }}>
          {/* Filter Bar */}
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            sx={{ mb: 3 }}
            alignItems={{ md: 'center' }}
          >
            <TextField
              size="small"
              placeholder="Search reference, customer, phone, or item..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ flexGrow: 1 }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRoundedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />

            <TextField
              select
              size="small"
              label="Type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | 'service' | 'product')}
              sx={{ minWidth: 150 }}
            >
              <MenuItem value="all">All Types</MenuItem>
              <MenuItem value="service">Services</MenuItem>
              <MenuItem value="product">Products</MenuItem>
            </TextField>

            <TextField
              select
              size="small"
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | BookingStatus)}
              sx={{ minWidth: 150 }}
            >
              <MenuItem value="all">All Statuses</MenuItem>
              <MenuItem value="confirmed">Confirmed</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
              <MenuItem value="cancelled">Cancelled</MenuItem>
            </TextField>
          </Stack>

          {filtered.length === 0 ? (
            <Alert severity="info">
              {bookings.length === 0
                ? 'No bookings or orders yet. When customers book on your public site, they will appear here.'
                : 'No records match your current filters.'}
            </Alert>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Reference</TableCell>
                    <TableCell>Customer</TableCell>
                    <TableCell>Service / Product</TableCell>
                    <TableCell>Date &amp; Time / Qty</TableCell>
                    <TableCell align="right">Total</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filtered.map((b) => (
                    <TableRow key={b.id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={700}>
                          {b.referenceCode}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {dayjs(b.createdAt).format('DD MMM, h:mm A')}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {b.customerName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" display="block">
                          {b.customerPhone}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" display="block">
                          {b.customerEmail}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {b.offeringName}
                        </Typography>
                        <Chip
                          size="small"
                          variant="outlined"
                          color={b.offeringType === 'service' ? 'primary' : 'secondary'}
                          label={b.offeringType === 'service' ? 'Service' : 'Product'}
                          sx={{ mt: 0.5 }}
                        />
                      </TableCell>

                      <TableCell>
                        {b.offeringType === 'service' && b.bookingDate && b.timeSlot ? (
                          <Box>
                            <Typography variant="body2" fontWeight={600}>
                              {dayjs(b.bookingDate).format('ddd, DD MMM YYYY')}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {formatTimeLabel(b.timeSlot)}
                              {b.durationMinutes ? ` (${b.durationMinutes} mins)` : ''}
                            </Typography>
                          </Box>
                        ) : (
                          <Typography variant="body2">
                            Qty: <strong>{b.quantity}</strong>
                          </Typography>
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
                          sx={{ textTransform: 'capitalize', fontWeight: 700 }}
                        />
                      </TableCell>

                      <TableCell align="right">
                        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                          <Tooltip title="View details">
                            <IconButton size="small" onClick={() => setSelected(b)}>
                              <VisibilityOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          {b.status === 'confirmed' && (
                            <>
                              <Tooltip title="Mark completed">
                                <IconButton
                                  size="small"
                                  color="success"
                                  aria-label="Mark completed"
                                  disabled={updatingId === b.id}
                                  onClick={() => handleStatusChange(b, 'completed')}
                                >
                                  <CheckCircleOutlineRoundedIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Cancel (releases slot if service)">
                                <IconButton
                                  size="small"
                                  color="error"
                                  aria-label="Cancel booking"
                                  disabled={updatingId === b.id}
                                  onClick={() => handleStatusChange(b, 'cancelled')}
                                >
                                  <CancelOutlinedIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        maxWidth="sm"
        fullWidth
      >
        {selected && (
          <>
            <DialogTitle>
              Booking Details — {selected.referenceCode}
            </DialogTitle>
            <DialogContent dividers>
              <Stack spacing={1.75}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2" color="text.secondary">
                    Status
                  </Typography>
                  <Chip
                    size="small"
                    label={selected.status}
                    color={
                      selected.status === 'confirmed'
                        ? 'success'
                        : selected.status === 'completed'
                        ? 'info'
                        : 'error'
                    }
                    sx={{ textTransform: 'capitalize' }}
                  />
                </Stack>

                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2" color="text.secondary">
                    Item
                  </Typography>
                  <Typography variant="body2" fontWeight={700}>
                    {selected.offeringName} ({selected.offeringType})
                  </Typography>
                </Stack>

                {selected.offeringType === 'service' ? (
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">
                      Appointment Slot
                    </Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {selected.bookingDate
                        ? dayjs(selected.bookingDate).format('ddd, DD MMM YYYY')
                        : '-'}{' '}
                      at {selected.timeSlot ? formatTimeLabel(selected.timeSlot) : '-'}
                    </Typography>
                  </Stack>
                ) : (
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">
                      Quantity
                    </Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {selected.quantity} × {formatRM(selected.unitPrice)}
                    </Typography>
                  </Stack>
                )}

                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2" color="text.secondary">
                    Total Amount
                  </Typography>
                  <Typography variant="subtitle1" fontWeight={800} color="primary.main">
                    {formatRM(selected.totalPrice)}
                  </Typography>
                </Stack>

                <Divider />

                <Typography variant="subtitle2" fontWeight={700}>
                  Customer Information
                </Typography>
                <Typography variant="body2">Name: {selected.customerName}</Typography>
                <Typography variant="body2">Phone: {selected.customerPhone}</Typography>
                <Typography variant="body2">Email: {selected.customerEmail}</Typography>
                {selected.notes && (
                  <Alert severity="info" icon={false}>
                    <strong>Customer Notes:</strong> {selected.notes}
                  </Alert>
                )}
              </Stack>
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
              {selected.status === 'confirmed' && (
                <>
                  <Button
                    color="error"
                    onClick={() => handleStatusChange(selected, 'cancelled')}
                    disabled={updatingId === selected.id}
                  >
                    Cancel Booking
                  </Button>
                  <Button
                    variant="contained"
                    color="success"
                    onClick={() => handleStatusChange(selected, 'completed')}
                    disabled={updatingId === selected.id}
                  >
                    Mark Completed
                  </Button>
                </>
              )}
              <Button onClick={() => setSelected(null)}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      <Snackbar
        open={Boolean(snack)}
        autoHideDuration={4000}
        onClose={() => setSnack(null)}
        message={snack}
      />
    </AdminShell>
  );
}
