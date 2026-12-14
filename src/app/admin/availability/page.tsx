'use client';

import React, { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  MenuItem,
  Snackbar,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import { AdminShell } from '@/components/admin/AdminShell';
import { getAvailability, saveAvailability } from '@/lib/dataService';
import { DEFAULT_AVAILABILITY } from '@/lib/defaults';
import { ORDERED_DAYS } from '@/lib/slots';
import type { AvailabilitySchedule, DayKey } from '@/types';

export default function AdminAvailabilityPage() {
  const [schedule, setSchedule] = useState<AvailabilitySchedule>(DEFAULT_AVAILABILITY);
  const [newBlockedDate, setNewBlockedDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [snack, setSnack] = useState<string | null>(null);

  useEffect(() => {
    getAvailability().then(setSchedule).catch(console.error);
  }, []);

  const updateDay = (
    day: DayKey,
    patch: Partial<{ isOpen: boolean; openTime: string; closeTime: string }>
  ) => {
    setSchedule((prev) => ({
      ...prev,
      weeklyHours: {
        ...prev.weeklyHours,
        [day]: { ...prev.weeklyHours[day], ...patch },
      },
    }));
  };

  const addBlockedDate = () => {
    if (!newBlockedDate) return;
    if (schedule.blockedDates.includes(newBlockedDate)) return;
    setSchedule((prev) => ({
      ...prev,
      blockedDates: [...prev.blockedDates, newBlockedDate].sort(),
    }));
    setNewBlockedDate('');
  };

  const removeBlockedDate = (dateStr: string) => {
    setSchedule((prev) => ({
      ...prev,
      blockedDates: prev.blockedDates.filter((d) => d !== dateStr),
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveAvailability(schedule);
      setSnack('Business hours and availability saved.');
    } catch (err) {
      setSnack(err instanceof Error ? err.message : 'Failed to save availability.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell
      title="Hours & Availability"
      subtitle="Control the bookable days, time-slot interval, and public holiday closures for your services."
      action={
        <Button
          variant="contained"
          startIcon={<SaveRoundedIcon />}
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Save Schedule'}
        </Button>
      }
    >
      <Stack spacing={3}>
        {/* Slot Interval */}
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Time Slot Interval
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Determines how appointment slots are spaced (e.g., 60 mins = 9:00 AM, 10:00 AM, 11:00
              AM).
            </Typography>
            <TextField
              select
              label="Slot Interval"
              value={schedule.slotIntervalMinutes}
              onChange={(e) =>
                setSchedule({ ...schedule, slotIntervalMinutes: Number(e.target.value) })
              }
              sx={{ minWidth: 220 }}
            >
              <MenuItem value={30}>Every 30 minutes</MenuItem>
              <MenuItem value={45}>Every 45 minutes</MenuItem>
              <MenuItem value={60}>Every 60 minutes (1 hour)</MenuItem>
              <MenuItem value={90}>Every 90 minutes</MenuItem>
              <MenuItem value={120}>Every 2 hours</MenuItem>
            </TextField>
          </CardContent>
        </Card>

        {/* Weekly Operating Hours */}
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Weekly Operating Hours
            </Typography>
            <Stack divider={<Divider />} spacing={1.5} sx={{ mt: 2 }}>
              {ORDERED_DAYS.map(({ key, label }) => {
                const day = schedule.weeklyHours[key];
                return (
                  <Stack
                    key={key}
                    direction={{ xs: 'column', sm: 'row' }}
                    alignItems={{ xs: 'flex-start', sm: 'center' }}
                    justifyContent="space-between"
                    spacing={2}
                    sx={{ py: 0.75 }}
                  >
                    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 180 }}>
                      <Switch
                        checked={day.isOpen}
                        onChange={(e) => updateDay(key, { isOpen: e.target.checked })}
                      />
                      <Box>
                        <Typography variant="subtitle2" fontWeight={700}>
                          {label}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {day.isOpen ? 'Open' : 'Closed'}
                        </Typography>
                      </Box>
                    </Stack>

                    {day.isOpen ? (
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <TextField
                          size="small"
                          type="time"
                          label="Open"
                          value={day.openTime}
                          onChange={(e) => updateDay(key, { openTime: e.target.value })}
                          slotProps={{ inputLabel: { shrink: true } }}
                        />
                        <Typography variant="body2" color="text.secondary">
                          to
                        </Typography>
                        <TextField
                          size="small"
                          type="time"
                          label="Close"
                          value={day.closeTime}
                          onChange={(e) => updateDay(key, { closeTime: e.target.value })}
                          slotProps={{ inputLabel: { shrink: true } }}
                        />
                      </Stack>
                    ) : (
                      <Chip size="small" label="Closed for bookings" variant="outlined" />
                    )}
                  </Stack>
                );
              })}
            </Stack>
          </CardContent>
        </Card>

        {/* Blocked Dates */}
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Blocked Dates / Public Holidays
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Customers will not be able to select time slots on these dates.
            </Typography>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2.5 }}>
              <TextField
                size="small"
                type="date"
                label="Select Holiday / Off Date"
                value={newBlockedDate}
                onChange={(e) => setNewBlockedDate(e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <Button
                variant="outlined"
                startIcon={<AddRoundedIcon />}
                onClick={addBlockedDate}
                disabled={!newBlockedDate}
              >
                Block Date
              </Button>
            </Stack>

            {schedule.blockedDates.length === 0 ? (
              <Alert severity="info">No blocked dates added.</Alert>
            ) : (
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {schedule.blockedDates.map((d) => (
                  <Chip
                    key={d}
                    label={dayjs(d).format('DD MMM YYYY (ddd)')}
                    onDelete={() => removeBlockedDate(d)}
                  />
                ))}
              </Stack>
            )}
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
