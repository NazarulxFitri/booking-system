'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import {
  createBooking,
  getAvailability,
  getBookedSlotsForDate,
} from '@/lib/dataService';
import { DEFAULT_AVAILABILITY } from '@/lib/defaults';
import {
  formatRM,
  formatTimeLabel,
  generateTimeSlots,
  getNextAvailableDate,
  isDateBookable,
} from '@/lib/slots';
import { useSiteConfig } from '@/components/providers/SiteProvider';
import type { AvailabilitySchedule, Booking, Offering } from '@/types';

interface BookingDialogProps {
  open: boolean;
  onClose: () => void;
  offerings: Offering[];
  initialOffering?: Offering | null;
}

export function BookingDialog({
  open,
  onClose,
  offerings,
  initialOffering,
}: BookingDialogProps) {
  const { siteConfig } = useSiteConfig();

  const [selectedOfferingId, setSelectedOfferingId] = useState<string>('');
  const [availability, setAvailability] = useState<AvailabilitySchedule>(DEFAULT_AVAILABILITY);
  const [bookingDate, setBookingDate] = useState<string>(dayjs().format('YYYY-MM-DD'));
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotsRefreshedAt, setSlotsRefreshedAt] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const selectedOffering = useMemo(
    () => offerings.find((o) => o.id === selectedOfferingId) ?? null,
    [offerings, selectedOfferingId]
  );

  const loadSlotsForDate = useCallback(
    async (dateStr: string, showFeedback = false) => {
      if (!dateStr) return;
      setLoadingSlots(true);
      setErrorMsg(null);
      try {
        const taken = await getBookedSlotsForDate(dateStr);
        setBookedSlots(taken);
        setSlotsRefreshedAt(dayjs().format('h:mm:ss A'));

        if (selectedSlot && taken.includes(selectedSlot)) {
          setSelectedSlot('');
          setInfoMsg(
            'Your previously selected time slot is now booked. Please select another available slot.'
          );
        } else if (showFeedback) {
          setInfoMsg(
            taken.length > 0
              ? `Availability refreshed (${taken.length} slot${taken.length > 1 ? 's' : ''} already booked and disabled).`
              : 'Availability refreshed — all slots for this date are currently open.'
          );
        }
      } catch (err) {
        console.error(err);
        setErrorMsg('Could not refresh time slots. Please try again.');
      } finally {
        setLoadingSlots(false);
      }
    },
    [selectedSlot]
  );

  // Reset form state whenever dialog opens
  useEffect(() => {
    if (!open) return;

    setConfirmedBooking(null);
    setErrorMsg(null);
    setInfoMsg(null);
    setSelectedSlot('');
    setQuantity(1);
    setSlotsRefreshedAt(null);

    const targetId = initialOffering?.id ?? offerings[0]?.id ?? '';
    setSelectedOfferingId(targetId);

    let active = true;
    setLoadingSlots(true);
    setBookedSlots([]);
    (async () => {
      try {
        const sched = await getAvailability();
        if (!active) return;
        setAvailability(sched);
        const nextDate = getNextAvailableDate(sched);
        setBookingDate(nextDate);
        const taken = await getBookedSlotsForDate(nextDate);
        if (!active) return;
        setBookedSlots(taken);
        setSlotsRefreshedAt(dayjs().format('h:mm:ss A'));
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoadingSlots(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [open, initialOffering, offerings]);

  const dateStatus = useMemo(
    () => isDateBookable(bookingDate, availability),
    [bookingDate, availability]
  );

  const allSlotsForDate = useMemo(
    () => generateTimeSlots(bookingDate, availability),
    [bookingDate, availability]
  );

  const handleDateChange = async (nextDate: string) => {
    setBookingDate(nextDate);
    setSelectedSlot('');
    setInfoMsg(null);
    await loadSlotsForDate(nextDate, false);
  };

  const handleRefreshAvailability = async () => {
    await loadSlotsForDate(bookingDate, true);
  };

  const totalPrice = useMemo(() => {
    if (!selectedOffering) return 0;
    return selectedOffering.isService
      ? selectedOffering.price
      : selectedOffering.price * quantity;
  }, [selectedOffering, quantity]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!selectedOffering) {
      setErrorMsg('Please select a service or product.');
      return;
    }

    if (!customerName.trim() || !customerPhone.trim() || !customerEmail.trim()) {
      setErrorMsg('Please fill in your name, phone number, and email address.');
      return;
    }

    if (selectedOffering.isService) {
      if (!dateStatus.bookable) {
        setErrorMsg(dateStatus.reason || 'Selected date is not available.');
        return;
      }
      if (!selectedSlot) {
        setErrorMsg('Please choose an available time slot.');
        return;
      }
    }

    setSubmitting(true);
    try {
      // Refresh availability check right before committing for extra safety
      if (selectedOffering.isService) {
        const latestTaken = await getBookedSlotsForDate(bookingDate);
        setBookedSlots(latestTaken);
        if (latestTaken.includes(selectedSlot)) {
          setSelectedSlot('');
          setErrorMsg(
            'That time slot was just booked by another customer. Please choose another available time.'
          );
          setSubmitting(false);
          return;
        }
      }

      const booking = await createBooking({
        offering: selectedOffering,
        quantity,
        bookingDate: selectedOffering.isService ? bookingDate : null,
        timeSlot: selectedOffering.isService ? selectedSlot : null,
        customerName,
        customerPhone,
        customerEmail,
        notes,
      });

      setConfirmedBooking(booking);
      setCustomerName('');
      setCustomerPhone('');
      setCustomerEmail('');
      setNotes('');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to complete your booking. Please try again.';
      setErrorMsg(message);
      if (selectedOffering.isService) {
        await loadSlotsForDate(bookingDate, false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={submitting ? undefined : onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{ sx: { borderRadius: 3 } }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 1.5,
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center">
          {selectedOffering?.isService ?? true ? (
            <EventAvailableRoundedIcon color="primary" />
          ) : (
            <ShoppingBagOutlinedIcon color="primary" />
          )}
          <Typography variant="h6">
            {confirmedBooking
              ? confirmedBooking.offeringType === 'service'
                ? 'Booking Confirmed'
                : 'Order Confirmed'
              : selectedOffering?.isService
              ? 'Book an Appointment'
              : 'Place an Order'}
          </Typography>
        </Stack>
        <IconButton size="small" onClick={onClose} disabled={submitting} aria-label="Close dialog">
          <CloseRoundedIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: '24px !important', pb: 3 }}>
        {confirmedBooking ? (
          <Stack spacing={2.5} alignItems="center" textAlign="center" sx={{ py: 1 }}>
            <CheckCircleRoundedIcon color="success" sx={{ fontSize: 64 }} />
            <Box>
              <Typography variant="h5" gutterBottom>
                Thank you, {confirmedBooking.customerName}!
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Your {confirmedBooking.offeringType === 'service' ? 'booking' : 'order'} is
                confirmed immediately. No online payment is required right now.
              </Typography>
            </Box>

            <Chip
              label={`Reference: ${confirmedBooking.referenceCode}`}
              color="primary"
              sx={{ fontWeight: 700, fontSize: '0.95rem', py: 2, px: 1 }}
            />

            <Box
              sx={{
                width: '100%',
                textAlign: 'left',
                p: 2.5,
                borderRadius: 2.5,
                bgcolor: 'action.hover',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Stack spacing={1.25}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2" color="text.secondary">
                    Item
                  </Typography>
                  <Typography variant="body2" fontWeight={700}>
                    {confirmedBooking.offeringName}
                  </Typography>
                </Stack>

                {confirmedBooking.offeringType === 'service' ? (
                  <>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2" color="text.secondary">
                        Date
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {dayjs(confirmedBooking.bookingDate).format('ddd, DD MMM YYYY')}
                      </Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2" color="text.secondary">
                        Time Slot
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {confirmedBooking.timeSlot
                          ? formatTimeLabel(confirmedBooking.timeSlot)
                          : '-'}
                      </Typography>
                    </Stack>
                  </>
                ) : (
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">
                      Quantity
                    </Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {confirmedBooking.quantity}
                    </Typography>
                  </Stack>
                )}

                <Divider />

                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2" color="text.secondary">
                    Total Amount
                  </Typography>
                  <Typography variant="subtitle1" fontWeight={800} color="primary.main">
                    {formatRM(confirmedBooking.totalPrice)}
                  </Typography>
                </Stack>

                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2" color="text.secondary">
                    Status
                  </Typography>
                  <Chip size="small" label="Confirmed" color="success" />
                </Stack>
              </Stack>
            </Box>

            <Typography variant="caption" color="text.secondary">
              Need to reschedule or have questions? Contact {siteConfig.companyName} at{' '}
              {siteConfig.contact.phone}.
            </Typography>

            <Button variant="contained" fullWidth size="large" onClick={onClose}>
              Done
            </Button>
          </Stack>
        ) : (
          <Box id="booking-form" component="form" onSubmit={handleSubmit} noValidate>
            <Stack spacing={2.5} sx={{ mt: 0.5 }}>
              {errorMsg && <Alert severity="error">{errorMsg}</Alert>}
              {infoMsg && <Alert severity="info">{infoMsg}</Alert>}

              {offerings.length === 0 && (
                <Alert severity="info">
                  No services or products have been published yet. Add items from the Admin Panel to
                  start accepting bookings.
                </Alert>
              )}

              {/* Select Offering */}
              <TextField
                select
                label="Select Service or Product"
                value={selectedOfferingId}
                onChange={(e) => {
                  setSelectedOfferingId(e.target.value);
                  setSelectedSlot('');
                  setQuantity(1);
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                fullWidth
                required
              >
                {offerings.map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      sx={{ width: '100%' }}
                    >
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {item.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {item.isService
                            ? `Service · ${item.durationMinutes} mins`
                            : 'Product'}
                        </Typography>
                      </Box>
                      <Typography variant="body2" fontWeight={700} color="primary.main">
                        {formatRM(item.price)}
                      </Typography>
                    </Stack>
                  </MenuItem>
                ))}
              </TextField>

              {/* Service Date & Time Slot Section */}
              {selectedOffering?.isService ? (
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2.5,
                    bgcolor: 'action.hover',
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Stack spacing={2}>
                    <TextField
                      label="Choose Date"
                      type="date"
                      value={bookingDate}
                      onChange={(e) => handleDateChange(e.target.value)}
                      slotProps={{
                        inputLabel: { shrink: true },
                        htmlInput: { min: dayjs().format('YYYY-MM-DD') },
                      }}
                      fullWidth
                      required
                    />

                    {!dateStatus.bookable ? (
                      <Alert severity="warning">{dateStatus.reason}</Alert>
                    ) : (
                      <Box>
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          sx={{ mb: 1 }}
                        >
                          <Typography variant="subtitle2" fontWeight={700}>
                            Select Time Slot
                          </Typography>
                          {slotsRefreshedAt && (
                            <Typography variant="caption" color="text.secondary">
                              Updated {slotsRefreshedAt}
                            </Typography>
                          )}
                        </Stack>

                        {loadingSlots ? (
                          <Stack direction="row" spacing={1} alignItems="center" sx={{ py: 2 }}>
                            <CircularProgress size={18} />
                            <Typography variant="body2" color="text.secondary">
                              Checking live availability...
                            </Typography>
                          </Stack>
                        ) : allSlotsForDate.length === 0 ? (
                          <Alert severity="warning">
                            No time slots configured for this date.
                          </Alert>
                        ) : (
                          <Box
                            sx={{
                              display: 'grid',
                              gridTemplateColumns: 'repeat(auto-fill, minmax(112px, 1fr))',
                              gap: 1,
                            }}
                          >
                            {allSlotsForDate.map((slot) => {
                              const isBooked = bookedSlots.includes(slot);
                              const isSelected = selectedSlot === slot;
                              return (
                                <Button
                                  key={slot}
                                  type="button"
                                  size="small"
                                  disabled={isBooked}
                                  variant={isSelected ? 'contained' : 'outlined'}
                                  color={isSelected ? 'primary' : 'inherit'}
                                  onClick={() => {
                                    setSelectedSlot(slot);
                                    setErrorMsg(null);
                                  }}
                                  sx={{
                                    py: 1,
                                    px: 1,
                                    flexDirection: 'column',
                                    borderColor: isBooked
                                      ? 'divider'
                                      : isSelected
                                      ? 'primary.main'
                                      : 'divider',
                                    bgcolor: isBooked
                                      ? 'action.disabledBackground'
                                      : isSelected
                                      ? 'primary.main'
                                      : 'background.paper',
                                    textDecoration: isBooked ? 'line-through' : 'none',
                                  }}
                                >
                                  <Typography variant="caption" fontWeight={700} lineHeight={1.2}>
                                    {formatTimeLabel(slot)}
                                  </Typography>
                                  {isBooked && (
                                    <Typography
                                      variant="caption"
                                      sx={{ fontSize: '0.65rem', opacity: 0.8 }}
                                    >
                                      Booked
                                    </Typography>
                                  )}
                                </Button>
                              );
                            })}
                          </Box>
                        )}
                      </Box>
                    )}
                  </Stack>
                </Box>
              ) : selectedOffering ? (
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2.5,
                    bgcolor: 'action.hover',
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="subtitle2" fontWeight={700}>
                        Quantity
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatRM(selectedOffering.price)} each
                      </Typography>
                    </Box>

                    <Stack direction="row" spacing={1} alignItems="center">
                      <IconButton
                        size="small"
                        aria-label="Decrease quantity"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        disabled={quantity <= 1}
                        sx={{ border: '1px solid', borderColor: 'divider' }}
                      >
                        <RemoveRoundedIcon fontSize="small" />
                      </IconButton>
                      <Typography variant="subtitle1" fontWeight={700} sx={{ minWidth: 28, textAlign: 'center' }}>
                        {quantity}
                      </Typography>
                      <IconButton
                        size="small"
                        aria-label="Increase quantity"
                        onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                        sx={{ border: '1px solid', borderColor: 'divider' }}
                      >
                        <AddRoundedIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                  </Stack>
                </Box>
              ) : null}

              {/* Guest Customer Info */}
              <Box>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
                  Your Details (No Login Needed)
                </Typography>
                <Stack spacing={2}>
                  <TextField
                    label="Full Name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Aina Sofea"
                    fullWidth
                    required
                  />
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField
                      label="Phone Number"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="e.g. 012-345 6789"
                      fullWidth
                      required
                    />
                    <TextField
                      label="Email Address"
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="e.g. aina@email.com"
                      fullWidth
                      required
                    />
                  </Stack>
                  <TextField
                    label="Additional Notes (Optional)"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any special requests or preferences..."
                    multiline
                    rows={2}
                    fullWidth
                  />
                </Stack>
              </Box>

              {/* Total Bar */}
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: 'background.default',
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Box>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Estimated Total (Pay at Studio)
                  </Typography>
                  <Typography variant="h6" color="primary.main">
                    {formatRM(totalPrice)}
                  </Typography>
                </Box>
                <Chip size="small" label="Instant Confirmation" color="success" variant="outlined" />
              </Stack>
            </Stack>
          </Box>
        )}
      </DialogContent>

      {!confirmedBooking && (
        <DialogActions
          sx={{
            px: 3,
            py: 2,
            borderTop: '1px solid',
            borderColor: 'divider',
            flexWrap: 'wrap',
            gap: 1.25,
          }}
        >
          {selectedOffering?.isService && (
            <Button
              type="button"
              variant="outlined"
              color="inherit"
              startIcon={
                loadingSlots ? <CircularProgress size={16} /> : <RefreshRoundedIcon />
              }
              onClick={handleRefreshAvailability}
              disabled={loadingSlots || submitting}
            >
              Refresh Date / Time
            </Button>
          )}

          <Button
            type="submit"
            form="booking-form"
            variant="contained"
            color="primary"
            size="large"
            disabled={submitting || !selectedOffering}
            sx={{ minWidth: 180 }}
          >
            {submitting
              ? 'Confirming...'
              : selectedOffering?.isService
              ? 'Confirm Booking'
              : 'Confirm Order'}
          </Button>
        </DialogActions>
      )}
    </Dialog>
  );
}
