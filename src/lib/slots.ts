import dayjs from 'dayjs';
import type { AvailabilitySchedule, DayKey } from '@/types';

const DAY_INDEX_TO_KEY: DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

export const ORDERED_DAYS: { key: DayKey; label: string; shortLabel: string }[] = [
  { key: 'mon', label: 'Monday', shortLabel: 'Mon' },
  { key: 'tue', label: 'Tuesday', shortLabel: 'Tue' },
  { key: 'wed', label: 'Wednesday', shortLabel: 'Wed' },
  { key: 'thu', label: 'Thursday', shortLabel: 'Thu' },
  { key: 'fri', label: 'Friday', shortLabel: 'Fri' },
  { key: 'sat', label: 'Saturday', shortLabel: 'Sat' },
  { key: 'sun', label: 'Sunday', shortLabel: 'Sun' },
];

export function formatRM(amount: number): string {
  return `RM ${Number(amount || 0).toFixed(2)}`;
}

export function getDayKey(dateStr: string): DayKey {
  const dayIndex = dayjs(dateStr).day();
  return DAY_INDEX_TO_KEY[dayIndex] ?? 'mon';
}

export function parseTimeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function minutesToHHMM(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatTimeLabel(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function makeSlotLockId(dateStr: string, timeSlot: string): string {
  return `${dateStr}_${timeSlot.replace(':', '-')}`;
}

export function generateReferenceCode(type: 'service' | 'product'): string {
  const prefix = type === 'service' ? 'BK' : 'OR';
  const datePart = dayjs().format('YYMMDD');
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${datePart}-${randomPart}`;
}

export function isDateBookable(dateStr: string, schedule: AvailabilitySchedule): {
  bookable: boolean;
  reason?: string;
} {
  if (!dateStr) return { bookable: false, reason: 'Please select a date.' };

  const selected = dayjs(dateStr).startOf('day');
  const today = dayjs().startOf('day');

  if (selected.isBefore(today)) {
    return { bookable: false, reason: 'Past dates cannot be booked.' };
  }

  if (schedule.blockedDates.includes(dateStr)) {
    return { bookable: false, reason: 'We are closed on this date (holiday / blocked).' };
  }

  const dayKey = getDayKey(dateStr);
  const daySchedule = schedule.weeklyHours[dayKey];
  if (!daySchedule || !daySchedule.isOpen) {
    return { bookable: false, reason: 'We are closed on this day of the week.' };
  }

  return { bookable: true };
}

export function generateTimeSlots(
  dateStr: string,
  schedule: AvailabilitySchedule
): string[] {
  const check = isDateBookable(dateStr, schedule);
  if (!check.bookable) return [];

  const dayKey = getDayKey(dateStr);
  const daySchedule = schedule.weeklyHours[dayKey];
  if (!daySchedule || !daySchedule.isOpen) return [];

  const openMin = parseTimeToMinutes(daySchedule.openTime);
  const closeMin = parseTimeToMinutes(daySchedule.closeTime);
  const interval = Math.max(15, schedule.slotIntervalMinutes || 60);

  const slots: string[] = [];
  for (let t = openMin; t + interval <= closeMin; t += interval) {
    slots.push(minutesToHHMM(t));
  }
  return slots;
}

export function getNextAvailableDate(schedule: AvailabilitySchedule): string {
  let cursor = dayjs().startOf('day');
  for (let i = 0; i < 60; i++) {
    const candidate = cursor.add(i, 'day').format('YYYY-MM-DD');
    if (isDateBookable(candidate, schedule).bookable) {
      return candidate;
    }
  }
  return dayjs().format('YYYY-MM-DD');
}
