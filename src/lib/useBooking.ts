'use client';
import { useMemo, useSyncExternalStore } from 'react';

/**
 * The last booking. It holds passenger names, so it stays out of the URL and is
 * kept only until this browser tab is closed.
 */
export type Booking = {
  reference: string;
  pnr: string;
  /** Query string that readTrip() understands. */
  trip: string;
  passengers: { name: string; age: string }[];
};

const KEY = 'railconnect-booking';

export function saveBooking(booking: Booking | null) {
  if (booking) sessionStorage.setItem(KEY, JSON.stringify(booking));
  else sessionStorage.removeItem(KEY);
  window.dispatchEvent(new Event(KEY));
}

const subscribe = (onChange: () => void) => {
  window.addEventListener(KEY, onChange);
  return () => window.removeEventListener(KEY, onChange);
};
const read = () => sessionStorage.getItem(KEY);

export function useBooking(): Booking | null {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  return useMemo(() => (raw ? (JSON.parse(raw) as Booking) : null), [raw]);
}

export const digits = (count: number) =>
  Array.from(crypto.getRandomValues(new Uint8Array(count)), (byte) => byte % 10).join('');
