'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState, Suspense } from 'react';
import { CLASS_NAMES, TRAINS, formatDate, formatDuration, formatTime, readTrip, rupees, timing, tripQuery } from '@/lib/booking';

const SLOTS = [
  { name: 'Early Morning', hours: '00–06', from: 0, to: 6 },
  { name: 'Morning', hours: '06–12', from: 6, to: 12 },
  { name: 'Afternoon', hours: '12–18', from: 12, to: 18 },
  { name: 'Night', hours: '18–24', from: 18, to: 24 },
];

function SearchContent() {
  const trip = readTrip(useSearchParams());
  const { from, to, distance } = trip;

  // Nothing chosen means everything is shown.
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [activeDeparture, setActiveDeparture] = useState('');
  const slot = SLOTS.find(({ name }) => name === activeDeparture);
  const trains = TRAINS.filter(({ type, departs }) =>
    (activeFilters.length === 0 || activeFilters.includes(type)) &&
    (!slot || (departs >= slot.from * 60 && departs < slot.to * 60)));

  function toggleFilter(name: string) {
    setActiveFilters(prev =>
      prev.includes(name) ? prev.filter(f => f !== name) : [...prev, name]
    );
  }

  return (
    <main className="mt-24 px-4 md:px-8 max-w-screen-2xl mx-auto pb-24">
{/* Search Info Header (Asymmetric Layout) */}
<div className="flex flex-col lg:flex-row justify-between items-start gap-8 mb-12">
<div className="max-w-2xl">
<h1 className="text-4xl md:text-6xl font-black tracking-tight mb-4 leading-none">
                    {from.city} <span className="text-orange-500">→</span> {to.city}
                </h1>
<p className="text-body-lg text-on-surface-variant max-w-md">
                    Experience the future of Indian rail. Premium high-speed connections, all the way to your seat.
                </p>
</div>
<div className="bg-surface-container-low p-6 rounded-xl flex flex-wrap gap-8 items-center border border-outline-variant/10">
<div>
<p className="text-[10px] uppercase tracking-widest font-bold text-outline mb-1">Travel Date</p>
<p className="font-bold text-lg">{formatDate(trip.date)}</p>
</div>
<div>
<p className="text-[10px] uppercase tracking-widest font-bold text-outline mb-1">Class</p>
<p className="font-bold text-lg">{trip.wanted || 'Any'}</p>
</div>
<Link
  href="/"
  className="kinetic-gradient text-white px-8 py-3 rounded-lg font-bold shadow-lg shadow-primary/20 active:scale-95 transition-all cursor-pointer"
>
                    Modify Search
                </Link>
</div>
</div>
<div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
{/* Filters Sidebar (Surface Tiering) */}
<aside className="lg:col-span-3 lg:sticky top-32 space-y-8">
<div className="bg-surface-container-lowest p-8 rounded-xl shadow-sm border border-outline-variant/10">
<h3 className="font-bold text-xl mb-6">Refine Results</h3>
{/* Train Type Filter */}
<div className="mb-8">
<p className="text-[10px] uppercase tracking-widest font-black text-primary mb-4">Train Type</p>
<div className="space-y-3">
{['RailConnect Exp', 'Rajdhani', 'Shatabdi'].map(name => (
  <label key={name} className="flex items-center gap-3 cursor-pointer group">
    <input
      type="checkbox"
      checked={activeFilters.includes(name)}
      onChange={() => toggleFilter(name)}
      className="w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary cursor-pointer"
    />
    <span className={`font-medium group-hover:text-primary transition-colors ${activeFilters.includes(name) ? 'text-primary' : ''}`}>{name}</span>
  </label>
))}
</div>
</div>
{/* Departure Time */}
<div>
<p className="text-[10px] uppercase tracking-widest font-black text-primary mb-4">Departure</p>
<div className="grid grid-cols-2 gap-2">
{SLOTS.map(({ name: time, hours }) => (
  <button
    key={time}
    aria-pressed={activeDeparture === time}
    onClick={() => setActiveDeparture(activeDeparture === time ? '' : time)}
    className={`p-3 rounded-lg text-sm font-bold transition-all cursor-pointer ${
      activeDeparture === time
        ? 'bg-primary-container text-on-primary-container'
        : 'bg-surface-container-low hover:bg-primary-container hover:text-on-primary-container'
    }`}
  >{time}<span className="block text-[10px] font-medium opacity-70">{hours}</span></button>
))}
</div>
</div>
</div>
<Link className="block rounded-xl overflow-hidden relative h-64 group shadow-lg" href={`/seat-selection?${tripQuery(trip, { train: TRAINS[0].number, class: CLASS_NAMES.EC, seats: '' })}`}>
<img alt="Vande Bharat train moving through the scenic Western Ghats at high speed" className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBixMLwkMIVuA9CwEcWjbRnp7V9MUDvTwrZLsMnMbnW_iJCxQGoYmwwMUeWUe5VJC68RrvVYmG0a7ubJrqkbQ48zhQHEoy-kQFbDyFQX4jaSDvDt1ycKtzWeR0Mq-eAfGOjE6rCpNHaYxHPxMCT37jIH1scMrMdeCh3vCKGgOj8AYgY4HhuofCC0fCb1aIy7XaHifbV6XHqER9_Sx_PosPNsIZliwvLPVnDMBJe53BlNpNSq1GKTSnq6dyMY9qpcD0kexxIbMdZQdQ7"/>
<div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-6">
<p className="text-white font-black text-lg leading-tight mb-1">Upgrade to Executive Class</p>
<p className="text-white/70 text-xs">Experience world-class hospitality on wheels.</p>
</div>
</Link>
</aside>
{/* Results List (Tonal Layering) */}
<div className="lg:col-span-9 space-y-6">
{trains.length === 0 && (
<div className="bg-surface-container-lowest rounded-xl p-12 text-center border border-outline-variant/10">
<p className="font-bold text-lg mb-4">No trains match these filters.</p>
<button
  onClick={() => { setActiveFilters([]); setActiveDeparture(''); }}
  className="text-primary font-bold underline underline-offset-4 cursor-pointer"
>Show all trains</button>
</div>
)}
{trains.map((train) => {
const premium = train.type === 'RailConnect Exp';
const { minutes, arrives, daysLater } = timing(train, distance);
return (
<article key={train.number} className="bg-surface-container-lowest rounded-xl shadow-sm hover:shadow-xl transition-shadow duration-500 overflow-hidden border border-outline-variant/10">
{premium && (
<div className="bg-primary/5 px-5 md:px-8 py-3 flex justify-between items-center gap-4">
<div className="flex items-center gap-3">
<span className="material-symbols-outlined text-primary" style={{"fontVariationSettings":"'FILL' 1"}}>speed</span>
<span className="font-black text-primary tracking-widest text-xs uppercase">Premium High Speed</span>
</div>
<span className="text-[10px] font-bold text-on-surface-variant">Operates Daily</span>
</div>
)}
<div className="p-5 md:p-8">
<div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
<div className="flex-1">
<h2 className="text-2xl font-black mb-1">{train.name} ({train.number})</h2>
<p className="text-sm text-outline font-medium">{from.code} <span className="material-symbols-outlined align-middle text-sm">arrow_forward</span> {to.code}</p>
</div>
<div className="flex items-center justify-between md:justify-start gap-4 md:gap-10 text-center">
<div>
<p className="text-2xl font-black">{formatTime(train.departs)}</p>
<p className="text-[10px] font-bold text-outline uppercase">{from.city}</p>
</div>
<div className="flex flex-col items-center min-w-[100px] md:min-w-[120px]">
<p className="text-[10px] font-black text-primary uppercase tracking-tighter mb-1">{formatDuration(minutes)}</p>
<div className="w-full h-[2px] bg-outline-variant relative">
<div className="absolute -top-1 left-0 w-2 h-2 rounded-full bg-outline"></div>
<div className="absolute -top-1 right-0 w-2 h-2 rounded-full bg-primary"></div>
</div>
<p className="text-[10px] font-bold text-outline mt-1 uppercase">Direct • {distance} km</p>
</div>
<div>
<p className="text-2xl font-black">{formatTime(arrives)}{daysLater > 0 && <sup className="text-xs text-primary ml-1">+{daysLater}</sup>}</p>
<p className="text-[10px] font-bold text-outline uppercase">{to.city}</p>
</div>
</div>
</div>
<div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
{train.fares.map(({ code, fare, seats, waiting }) => {
const content = (
<>
<span className="font-black text-sm" title={CLASS_NAMES[code]}>{code}</span>
<span className="text-xl font-bold mt-1">{rupees(fare)}</span>
<span className={`text-[10px] font-bold mt-1 ${waiting ? 'text-error' : 'opacity-70'}`}>{waiting ? 'WAITING LIST' : 'AVAILABLE'} {String(seats).padStart(2, '0')}</span>
</>
);
if (waiting) return (
<div key={code} className="p-4 rounded-lg bg-surface-container-low opacity-60 flex flex-col items-start" title={`${CLASS_NAMES[code]}: waiting list only`}>{content}</div>
);
return (
<Link
  key={code}
  href={`/seat-selection?${tripQuery(trip, { train: train.number, class: CLASS_NAMES[code], seats: '' })}`}
  className={`p-4 rounded-lg flex flex-col items-start transition-all ${CLASS_NAMES[code] === trip.wanted ? 'bg-primary-container text-on-primary-container ring-2 ring-primary ring-offset-2 hover:opacity-90' : 'bg-surface-container-low hover:bg-surface-container-high'}`}
>{content}</Link>
);
})}
</div>
</div>
</article>
);
})}
</div>
</div>
</main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="pt-32 text-center">Loading search results...</div>}>
      <SearchContent />
    </Suspense>
  );
}