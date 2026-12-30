'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import QRCode from 'react-qr-code';
import { describeSeat, formatDate, formatDuration, formatTime, price, readTrip, rupees } from '@/lib/booking';
import { saveBooking, useBooking } from '@/lib/useBooking';

export default function Page() {
  const router = useRouter();
  const booking = useBooking();
  const [shared, setShared] = useState(false);

  if (!booking) {
    return (
      <main className="pt-40 pb-40 px-4 text-center">
        <h1 className="text-3xl font-black tracking-tight mb-4">No booking yet</h1>
        <p className="text-on-surface-variant mb-6">Book a trip and your ticket will appear here until you close this tab.</p>
        <Link href="/" className="text-primary font-bold underline underline-offset-4">Search trains</Link>
      </main>
    );
  }

  const { reference, pnr, passengers } = booking;
  const trip = readTrip(new URLSearchParams(booking.trip));
  const seats = trip.seats.map(seat => describeSeat(trip.fare.code, seat));
  const total = price(trip.fare, trip.seats.length).total;
  const refund = Math.round(total * 0.9);
  const summary = `RailConnect ${reference} | PNR ${pnr} | ${trip.from.city} → ${trip.to.city} | ${formatDate(trip.date)} ${formatTime(trip.train.departs)} | Train ${trip.train.number} | ${seats.map(({ label }) => `${trip.coach}-${label}`).join(', ')}`;

  async function handleShare() {
    try {
      if (navigator.share) await navigator.share({ title: `RailConnect Ticket ${reference}`, text: summary });
      else await navigator.clipboard.writeText(summary);
      setShared(true);
      setTimeout(() => setShared(false), 3000);
    } catch {
      // Closing the share sheet ends up here too, so there is nothing to report.
    }
  }

  function handleCancel() {
    if (window.confirm(`Cancel booking ${reference}? ${rupees(refund)} of ${rupees(total)} would be refunded. This is a demo, so no money moves.`)) {
      saveBooking(null);
      router.push('/');
    }
  }

  return (
    <main className="pt-28 pb-16 px-4 md:px-8 max-w-6xl mx-auto">
{/* Hero Section / Ticket Header */}
<section className="mb-12 relative overflow-hidden rounded-xl h-48 md:h-64 flex items-end p-8">
<div className="absolute inset-0 z-0">
<img alt="Vande Bharat train" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDXhD-RFuF3gSuG_NckoAEbHgMirP_kvgfZk8__utbMEwevI6uOwAFIRISsDIRnV6bq97qRVGNJn4jFn6kJ9YHScbUjGOOB_qXcN9DSUuhZHHZC06OwK0goLvIeco6t52KQPaly0hMPrKXvyhB1sLtal8EsOkrAV2WA8iovUX_CA22a8wSYbMK-6LaesBxk3L_bF0Subxjx0U3Wdd0hYeggBg4H6LsdQr4MZYeEYQDACwqqtpattgBJP_1DE2cKk6P6vDjGsV752zEP"/>
<div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
</div>
<div className="relative z-10 w-full flex flex-col md:flex-row justify-between items-end gap-4">
<div>
<h1 className="text-white text-4xl md:text-5xl font-black tracking-tighter uppercase mb-2">Digital Ticket</h1>
<p className="text-white/80 font-medium tracking-wide">Booking Reference: {reference}</p>
</div>
<div className="bg-tertiary-container text-on-tertiary-container px-6 py-2 rounded-full font-bold flex items-center gap-2 shadow-lg">
<span className="material-symbols-outlined text-sm" style={{"fontVariationSettings":"'FILL' 1"}}>check_circle</span>
                    CONFIRMED
                </div>
</div>
</section>
{/* Main Ticket Body */}
<div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
{/* Left Column: Travel Details */}
<div className="lg:col-span-8 space-y-6">
<div className="bg-surface-container-lowest rounded-xl p-5 md:p-8 shadow-sm">
<div className="flex justify-between items-start mb-12">
<div className="space-y-1">
<span className="text-primary font-bold tracking-widest text-xs uppercase">Departure</span>
<h2 className="text-xl md:text-3xl font-black text-on-surface">{trip.from.city}</h2>
<p className="text-on-surface-variant font-medium">{trip.from.code} • {formatDate(trip.date)}</p>
<p className="text-2xl font-bold mt-2">{formatTime(trip.train.departs)}</p>
</div>
<div className="flex flex-col items-center flex-1 px-4 pt-10">
<div className="w-full h-[2px] bg-outline-variant relative flex items-center justify-center">
<span className="material-symbols-outlined text-primary bg-surface-container-lowest px-2">train</span>
</div>
<span className="text-xs font-bold text-outline mt-2 uppercase tracking-tighter">{formatDuration(trip.minutes)}</span>
</div>
<div className="text-right space-y-1">
<span className="text-primary font-bold tracking-widest text-xs uppercase">Arrival</span>
<h2 className="text-xl md:text-3xl font-black text-on-surface">{trip.to.city}</h2>
<p className="text-on-surface-variant font-medium">{trip.to.code} • {formatDate(trip.date, trip.daysLater)}</p>
<p className="text-2xl font-bold mt-2">{formatTime(trip.arrives)}</p>
</div>
</div>
{/* Passengers and seats */}
<ul className="py-6 border-t border-surface-container-high divide-y divide-surface-container-high">
{passengers.map(({ name, age }, i) => (
<li key={trip.seats[i]} className="flex justify-between gap-4 py-3">
<span className="font-bold text-on-surface break-words min-w-0">{name} <span className="font-medium text-on-surface-variant">({age})</span></span>
<span className="font-bold text-on-surface text-right shrink-0">{trip.coach}-{seats[i]?.label} <span className="block text-xs font-medium text-on-surface-variant">{seats[i]?.kind}</span></span>
</li>
))}
</ul>
<dl className="grid grid-cols-2 md:grid-cols-4 gap-6 py-8 border-t border-surface-container-high">
{[
  ['Train', `${trip.train.name} (${trip.train.number})`],
  ['Class', trip.className],
  ['PNR', pnr],
  ['Fare', rupees(total)],
].map(([term, value]) => (
<div key={term}>
<dt className="text-xs font-bold text-outline uppercase mb-1">{term}</dt>
<dd className="font-bold text-on-surface">{value}</dd>
</div>
))}
</dl>
</div>
{/* Action Buttons */}
<div className="flex flex-wrap gap-4 print:hidden">
<button
  onClick={() => window.print()}
  className="kinetic-gradient text-on-primary font-bold px-8 py-4 rounded-lg flex items-center gap-3 shadow-lg shadow-orange-900/10 active:scale-95 transition-all cursor-pointer"
>
<span className="material-symbols-outlined">print</span>
                        Print or Save as PDF
                    </button>
<button
  onClick={handleCancel}
  className="bg-secondary-container text-on-secondary-container font-bold px-8 py-4 rounded-lg flex items-center gap-3 active:scale-95 transition-all cursor-pointer hover:opacity-90"
>
<span className="material-symbols-outlined">cancel</span>
                        Cancel Booking
                    </button>
<button
  onClick={handleShare}
  className={`font-bold px-8 py-4 rounded-lg flex items-center gap-3 active:scale-95 transition-all cursor-pointer ${shared ? 'bg-tertiary-container text-on-tertiary-container' : 'bg-surface-container-high text-on-surface hover:bg-surface-container-highest'}`}
>
<span className="material-symbols-outlined">{shared ? 'check' : 'share'}</span>
                        {shared ? 'Shared' : 'Share Ticket'}
                    </button>
</div>
</div>
{/* Right Column: QR & Quick Info */}
<div className="lg:col-span-4 space-y-6">
{/* Boarding QR */}
<div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm flex flex-col items-center">
<h3 className="font-bold text-on-surface-variant uppercase tracking-widest text-xs mb-6">Boarding QR Code</h3>
<div className="p-4 bg-white rounded-lg border border-surface-container-high mb-6">
<QRCode value={summary} size={192} aria-label="QR code with the booking details" />
</div>
<p className="text-center text-sm text-on-surface-variant px-4">Holds the booking details. This is a demonstration ticket and is not valid for travel.</p>
</div>
{/* Back to Home */}
<Link
  href="/"
  className="print:hidden w-full py-4 rounded-xl border-2 border-outline-variant text-on-surface font-bold flex items-center justify-center gap-2 hover:border-primary hover:text-primary transition-all"
>
<span className="material-symbols-outlined">home</span>
  Back to Home
</Link>
</div>
</div>
</main>
  );
}
