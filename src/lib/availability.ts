import "server-only";
import { db } from "./db";
import { parseISODate, toISODate, todayUTC } from "./format";

/** Minimum lead time (days) between booking and the event. */
export const MIN_LEAD_DAYS = 14;

export function earliestBookableDate() {
  const d = todayUTC();
  d.setUTCDate(d.getUTCDate() + MIN_LEAD_DAYS);
  return d;
}

export function collectionDate(value: unknown) {
  const date = parseISODate(value);
  return date && toISODate(date) === value && date >= earliestBookableDate() ? date : null;
}

// The calendar allows navigation beyond 18 months, so include all future holds.
export async function unavailableDates(serviceId: number): Promise<string[]> {
  const from = todayUTC();


  const [booked, blocked] = await Promise.all([
    db.bookingItem.findMany({
      where: {
        serviceId,
        eventDate: { gte: from },
        booking: { status: { not: "CANCELLED" } },
      },
      select: { eventDate: true },
    }),
    db.blockedDate.findMany({
      where: { date: { gte: from }, OR: [{ serviceId }, { serviceId: null }] },
      select: { date: true },
    }),
  ]);

  return [...new Set([...booked.map((b) => toISODate(b.eventDate)), ...blocked.map((b) => toISODate(b.date))])].sort();
}

export async function isAvailable(serviceId: number, date: Date) {
  if (date < earliestBookableDate()) return false;
  const [booked, blocked] = await Promise.all([
    db.bookingItem.count({
      where: { serviceId, eventDate: date, booking: { status: { not: "CANCELLED" } } },
    }),
    db.blockedDate.count({ where: { date, OR: [{ serviceId }, { serviceId: null }] } }),
  ]);
  return booked === 0 && blocked === 0;
}
