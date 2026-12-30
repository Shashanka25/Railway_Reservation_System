/**
 * The trip that all pages share. The search and the seats travel in the URL, so
 * a page can be reloaded or shared. Trains, fares and distances are made up.
 */

export const CLASS_NAMES = {
  EC: 'Executive Class',
  CC: 'AC Chair Car',
  '1A': '1st AC',
  '2A': '2nd AC',
  '3A': '3rd AC',
  SL: 'Sleeper',
} as const;
export type ClassCode = keyof typeof CLASS_NAMES;

const COACHES: Record<ClassCode, string> = { EC: 'E1', CC: 'C1', '1A': 'H1', '2A': 'A1', '3A': 'B1', SL: 'S1' };
const CATERING: Partial<Record<ClassCode, number>> = { EC: 365, CC: 250 };

export type Fare = {
  code: ClassCode;
  /** Everything included, for one passenger. */
  fare: number;
  seats: number;
  waiting?: boolean;
};

export type Train = {
  number: string;
  name: string;
  type: 'RailConnect Exp' | 'Rajdhani' | 'Shatabdi';
  /** Minutes after midnight. */
  departs: number;
  kmPerHour: number;
  fares: Fare[];
};

export const TRAINS: Train[] = [
  {
    number: '22436',
    name: 'RailConnect Express',
    type: 'RailConnect Exp',
    departs: 6 * 60,
    kmPerHour: 110,
    fares: [
      { code: 'EC', fare: 3120, seats: 24 },
      { code: 'CC', fare: 1750, seats: 82 },
    ],
  },
  {
    number: '20504',
    name: 'Rajdhani Express',
    type: 'Rajdhani',
    departs: 19 * 60 + 10,
    kmPerHour: 90,
    fares: [
      { code: '1A', fare: 3450, seats: 4, waiting: true },
      { code: '2A', fare: 2050, seats: 12 },
      { code: '3A', fare: 1450, seats: 45 },
      { code: 'SL', fare: 890, seats: 60 },
    ],
  },
  {
    number: '12002',
    name: 'Shatabdi Express',
    type: 'Shatabdi',
    departs: 13 * 60 + 15,
    kmPerHour: 100,
    fares: [
      { code: 'EC', fare: 2840, seats: 12, waiting: true },
      { code: 'CC', fare: 1620, seats: 8 },
    ],
  },
];

export const STATIONS = [
  'New Delhi (NDLS)',
  'Varanasi (BSB)',
  'Mumbai Central (MMCT)',
  'Chennai Central (MAS)',
  'Howrah (HWH)',
  'KSR Bengaluru (SBC)',
  'Secunderabad (SC)',
  'Ahmedabad (ADI)',
  'Jaipur (JP)',
  'Agra Cantt (AGC)',
  'Pune (PUNE)',
  'Lucknow (LKO)',
  'Bhopal (BPL)',
  'Patna (PNBE)',
  'Kathgodam (KGM)',
  'Alappuzha (ALLP)',
  'Thiruvananthapuram (TVC)',
];

export type Station = { city: string; code: string; label: string };

/** Understands "Pune (PUNE)", "pune", "PUNE" and places that are not listed. */
export function parseStation(text: string): Station {
  const input = text.trim();
  const known = STATIONS.find((s) => {
    const [city, code] = s.slice(0, -1).split(' (');
    const wanted = input.toLowerCase();
    return s.toLowerCase() === wanted || city.toLowerCase() === wanted || code.toLowerCase() === wanted;
  });
  const [, city, code] = (known ?? input).match(/^(.*?)\s*\(([^)]+)\)$/) ?? [null, input, ''];
  const shortCode = (code || city.replace(/[^\p{L}]/gu, '').slice(0, 4)).toUpperCase();
  return { city, code: shortCode, label: `${city} (${shortCode})` };
}

const pad = (n: number) => String(n).padStart(2, '0');

export function isoDate(daysFromNow = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parseDate(iso: string | null): Date | null {
  const [, y, m, d] = iso?.match(/^(\d{4})-(\d{2})-(\d{2})$/) ?? [];
  if (!y) return null;
  const date = new Date(+y, +m - 1, +d);
  return date.getMonth() === +m - 1 ? date : null;
}

export function formatDate(iso: string, addDays = 0): string {
  const date = parseDate(iso);
  if (!date) return iso;
  date.setDate(date.getDate() + addDays);
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export const formatTime = (minutes: number) => `${pad(Math.floor(minutes / 60) % 24)}:${pad(minutes % 60)}`;
export const formatDuration = (minutes: number) => `${pad(Math.floor(minutes / 60))}h ${pad(minutes % 60)}m`;
export const rupees = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

/** The same two stations always give the same distance, in both directions. */
export function distanceBetween(a: Station, b: Station): number {
  let hash = 0;
  for (const char of [a.code, b.code].sort().join('')) hash = (char.charCodeAt(0) + (hash << 5) - hash) | 0;
  return 300 + (Math.abs(hash) % 1500);
}

export function timing(train: Train, distance: number) {
  const minutes = Math.round((distance / train.kmPerHour) * 12) * 5;
  const arrives = train.departs + minutes;
  return { minutes, arrives: arrives % 1440, daysLater: Math.floor(arrives / 1440) };
}

export function price({ code, fare }: Fare, passengers: number) {
  const gst = Math.round((fare * 5) / 105);
  const catering = CATERING[code] ?? 0;
  return {
    base: (fare - gst - catering) * passengers,
    catering: catering * passengers,
    gst: gst * passengers,
    total: fare * passengers,
  };
}

export const MAX_SEATS = 6;
export const BOOKED_SEATS = [2, 5, 12, 18, 19, 24];
export const isChairCar = (code: ClassCode) => code === 'EC' || code === 'CC';
export const seatCount = (code: ClassCode) => (isChairCar(code) ? 32 : 25);
const BERTHS = ['Lower', 'Middle', 'Upper', 'Side Lower', 'Side Upper'];

/** Chair cars have rows of A B | C D, sleepers a lower, middle, upper and two side berths. */
export function describeSeat(code: ClassCode, seat: number) {
  if (!isChairCar(code)) return { label: String(seat), kind: BERTHS[(seat - 1) % 5] };
  const column = (seat - 1) % 4;
  return {
    label: `${Math.ceil(seat / 4)}${'ABCD'[column]}`,
    kind: column === 0 || column === 3 ? 'Window Seat' : 'Aisle Seat',
  };
}

export function readTrip(params: URLSearchParams) {
  const from = parseStation(params.get('from') || STATIONS[0]);
  const to = parseStation(params.get('to') || STATIONS[1]);
  const dateParam = params.get('date');
  const date = dateParam && parseDate(dateParam) ? dateParam : isoDate(1);
  const wanted = params.get('class') ?? '';
  const train = TRAINS.find((t) => t.number === params.get('train')) ?? TRAINS[0];
  const open = train.fares.filter((f) => !f.waiting);
  const fare = open.find((f) => CLASS_NAMES[f.code] === wanted) ?? open[0];
  const seats = [...new Set((params.get('seats') ?? '').split(',').map(Number))]
    .filter((n) => Number.isInteger(n) && n > 0 && n <= seatCount(fare.code) && !BOOKED_SEATS.includes(n))
    .slice(0, MAX_SEATS);
  const distance = distanceBetween(from, to);
  return {
    from,
    to,
    date,
    wanted,
    train,
    fare,
    seats,
    distance,
    className: CLASS_NAMES[fare.code],
    coach: COACHES[fare.code],
    ...timing(train, distance),
  };
}
export type Trip = ReturnType<typeof readTrip>;

/** The query string for this trip, with some parts changed. */
export function tripQuery(trip: Trip, change: Record<string, string> = {}) {
  return new URLSearchParams({
    from: trip.from.label,
    to: trip.to.label,
    date: trip.date,
    class: trip.wanted || trip.className,
    train: trip.train.number,
    ...(trip.seats.length > 0 && { seats: trip.seats.join(',') }),
    ...change,
  }).toString();
}
