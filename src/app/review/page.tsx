'use client';

import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { describeSeat, formatDate, price, readTrip, rupees, tripQuery } from '@/lib/booking';
import { digits, saveBooking } from '@/lib/useBooking';

type PaymentMethod = 'upi' | 'cards' | 'netbanking' | 'wallets';

function ReviewContent() {
  const router = useRouter();
  const trip = readTrip(useSearchParams());
  const query = tripQuery(trip, { class: trip.className });
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>('upi');
  const [passengers, setPassengers] = useState(() => trip.seats.map(() => ({ name: '', age: '' })));

  if (trip.seats.length === 0) {
    return (
      <main className="pt-40 pb-40 px-4 text-center">
        <h1 className="text-3xl font-black tracking-tight mb-4">Choose your seats first</h1>
        <Link href={`/seat-selection?${query}`} className="text-primary font-bold underline underline-offset-4">Go to seat selection</Link>
      </main>
    );
  }

  const cost = price(trip.fare, trip.seats.length);

  function update(index: number, change: Partial<{ name: string; age: string }>) {
    setPassengers(prev => prev.map((p, i) => (i === index ? { ...p, ...change } : p)));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    saveBooking({
      reference: `RC${digits(6)}`,
      pnr: digits(10),
      trip: query,
      passengers: passengers.map(p => ({ name: p.name.trim(), age: p.age })),
    });
    router.push('/ticket');
  }

  return (
    <main className="pt-28 pb-20 px-4 md:px-8 max-w-screen-2xl mx-auto">
<form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
{/* Left Column: Booking Details */}
<div className="lg:col-span-8 space-y-8">
{/* Hero Section: Journey Recap */}
<section className="relative min-h-48 rounded-xl overflow-hidden shadow-sm">
<img className="absolute inset-0 w-full h-full object-cover" alt="a high-speed Vande Bharat train moving through a lush green Indian landscape with cinematic motion blur and morning mist" src="https://lh3.googleusercontent.com/aida-public/AB6AXuC0dXEoKhoNgUbZ8tH2QE_HyDx2OMO3qsR2vclefuBwEgu6G9HPK-axWMZ9nT9wSmkaW88JhWIFBRCda1iPo_LnYQ2JO2ONHZAF3LKN_eoed1CPoA-gRUnsLthWJB9kfXA2UVTxh9jbBggFBfHbg6Ie3PvaMB4rch_3qAGWT46BOWung_-cfwksnwgEffToZ0nZQilnORM087egr7HbxxaleBI6cuRel95ac7I_ay8MFGB4IfUm7awsLdA_oiWTQsQXa_R2z-oM9CAt"/>
<div className="relative min-h-48 bg-gradient-to-r from-on-primary-fixed/80 to-transparent flex flex-col justify-center p-8 text-white">
<p className="label-md uppercase tracking-[0.2em] font-medium opacity-80">Review Journey</p>
<h1 className="text-3xl md:text-4xl font-black tracking-tight mt-2">{trip.from.city} → {trip.to.city}</h1>
<p className="mt-2 text-lg font-light">{trip.train.name} ({trip.train.number}) • {trip.className} • {formatDate(trip.date)}</p>
</div>
</section>
{/* Passenger Details */}
<div className="bg-surface-container-lowest rounded-xl p-8 space-y-6">
<div className="flex items-center gap-3">
<span className="material-symbols-outlined text-primary">person</span>
<h2 className="text-2xl font-bold tracking-tight">Passenger Details</h2>
</div>
{trip.seats.map((seat, i) => {
const { label, kind } = describeSeat(trip.fare.code, seat);
return (
<fieldset key={seat} className="p-6 bg-surface-container-low rounded-lg border border-outline-variant/15">
<legend className="float-left w-full mb-4 text-sm font-bold text-primary">Seat {trip.coach}-{label} <span className="font-medium text-on-surface-variant">({kind})</span></legend>
<div className="clear-both grid grid-cols-1 md:grid-cols-12 gap-6">
<div className="md:col-span-9 space-y-2">
<label htmlFor={`name-${seat}`} className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">Full Name</label>
<input
  id={`name-${seat}`}
  className="w-full bg-surface-container-lowest border-none border-b-2 border-outline-variant focus:border-primary focus:ring-0 p-3"
  placeholder="Passenger name"
  type="text"
  required
  pattern=".*\S.*"
  title="Please enter a name"
  maxLength={60}
  value={passengers[i]?.name ?? ''}
  onChange={e => update(i, { name: e.target.value })}
/>
</div>
<div className="md:col-span-3 space-y-2">
<label htmlFor={`age-${seat}`} className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">Age</label>
<input
  id={`age-${seat}`}
  className="w-full bg-surface-container-lowest border-none border-b-2 border-outline-variant focus:border-primary focus:ring-0 p-3"
  placeholder="Years"
  type="number"
  required
  min={0}
  max={120}
  value={passengers[i]?.age ?? ''}
  onChange={e => update(i, { age: e.target.value })}
/>
</div>
</div>
</fieldset>
);
})}
<Link
  className="flex items-center gap-2 text-primary font-bold text-sm hover:opacity-70 transition-opacity w-fit"
  href={`/seat-selection?${query}`}
>
<span className="material-symbols-outlined text-lg">add_circle</span>
                            ADD OR CHANGE SEATS
                        </Link>
</div>
{/* Payment Methods */}
<div className="bg-surface-container-lowest rounded-xl p-8 space-y-8">
<div className="flex items-center gap-3">
<span className="material-symbols-outlined text-primary">payments</span>
<h2 className="text-2xl font-bold tracking-tight">Payment Method</h2>
</div>
<p className="text-sm text-on-surface-variant -mt-4">This is a demonstration. Pick any method: no payment details are asked for and nothing is charged.</p>
{/* Payment Bento Grid */}
<div role="radiogroup" aria-label="Payment method" className="grid grid-cols-1 md:grid-cols-3 gap-4">
{/* UPI */}
<div
  className={`md:col-span-3 p-6 rounded-xl border-2 cursor-pointer relative group transition-all ${selectedPayment === 'upi' ? 'border-primary bg-primary/5' : 'border-outline-variant/30 hover:border-primary/50 bg-surface-container-low'}`}
  role="radio"
  aria-checked={selectedPayment === 'upi'}
  tabIndex={0}
  onClick={() => setSelectedPayment('upi')}
  onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setSelectedPayment('upi'); } }}
>
<div className="flex justify-between items-start">
<div className="space-y-4">
<div className="flex items-center gap-2">
<span className="font-bold text-lg">UPI</span>
<span className="px-2 py-0.5 bg-tertiary-container text-on-tertiary-container text-[10px] font-black rounded uppercase">Fastest</span>
</div>
<div className="flex gap-4 items-center">
<img className="h-8 w-auto grayscale group-hover:grayscale-0 transition-all" alt="payment app icon representing mobile payments" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD242NToo35Dl8OpDx0M4Wt2lpw1vvEpdMSJBLLQ4yZVlFIr32YTNEB6nWjpbwnQun-YTynrmMk0INeum7ad7aboxmTzkXnC1TfpuhI7XXngNy8PKqDIWPBHFm_OYQhjvVxKqtr_A5jHNVvRE3c6oiJLQAtM6rDejZ69mJXWJibAtgl4pXa-6-dzzuPpYq__oNEuM-5gKxjVyJ-jwJxBVAvQwqN7SNQdelBUSY1dd1C70CeQLDBeJ_he9w3ug7iaSMLaMclPtaifite"/>
<span className="text-sm font-medium text-on-surface-variant">Paytm, Google Pay, PhonePe</span>
</div>
</div>
<div className={`h-6 w-6 rounded-full border-2 flex items-center justify-center transition-colors ${selectedPayment === 'upi' ? 'border-primary' : 'border-outline-variant'}`}>
{selectedPayment === 'upi' && <div className="h-3 w-3 rounded-full bg-primary"></div>}
</div>
</div>
</div>
{/* Cards */}
<div
  className={`p-6 rounded-xl border cursor-pointer transition-all group ${selectedPayment === 'cards' ? 'border-primary bg-primary/5' : 'border-outline-variant/30 hover:border-primary/50 bg-surface-container-low'}`}
  role="radio"
  aria-checked={selectedPayment === 'cards'}
  tabIndex={0}
  onClick={() => setSelectedPayment('cards')}
  onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setSelectedPayment('cards'); } }}
>
<span className={`material-symbols-outlined mb-4 transition-colors ${selectedPayment === 'cards' ? 'text-primary' : 'text-on-surface-variant group-hover:text-primary'}`}>credit_card</span>
<h3 className="font-bold">Cards</h3>
<p className="text-xs text-on-surface-variant mt-1">Debit &amp; Credit</p>
</div>
{/* Net Banking */}
<div
  className={`p-6 rounded-xl border cursor-pointer transition-all group ${selectedPayment === 'netbanking' ? 'border-primary bg-primary/5' : 'border-outline-variant/30 hover:border-primary/50 bg-surface-container-low'}`}
  role="radio"
  aria-checked={selectedPayment === 'netbanking'}
  tabIndex={0}
  onClick={() => setSelectedPayment('netbanking')}
  onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setSelectedPayment('netbanking'); } }}
>
<span className={`material-symbols-outlined mb-4 transition-colors ${selectedPayment === 'netbanking' ? 'text-primary' : 'text-on-surface-variant group-hover:text-primary'}`}>account_balance</span>
<h3 className="font-bold">Net Banking</h3>
<p className="text-xs text-on-surface-variant mt-1">All Indian Banks</p>
</div>
{/* Wallets */}
<div
  className={`p-6 rounded-xl border cursor-pointer transition-all group ${selectedPayment === 'wallets' ? 'border-primary bg-primary/5' : 'border-outline-variant/30 hover:border-primary/50 bg-surface-container-low'}`}
  role="radio"
  aria-checked={selectedPayment === 'wallets'}
  tabIndex={0}
  onClick={() => setSelectedPayment('wallets')}
  onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setSelectedPayment('wallets'); } }}
>
<span className={`material-symbols-outlined mb-4 transition-colors ${selectedPayment === 'wallets' ? 'text-primary' : 'text-on-surface-variant group-hover:text-primary'}`}>account_balance_wallet</span>
<h3 className="font-bold">Other Wallets</h3>
<p className="text-xs text-on-surface-variant mt-1">Mobikwik, etc.</p>
</div>
</div>
</div>
</div>
{/* Right Column: Order Summary */}
<div className="lg:col-span-4 lg:sticky top-28">
<div className="bg-surface-container-lowest rounded-xl shadow-xl shadow-slate-900/5 overflow-hidden">
<div className="bg-on-primary-fixed p-6 text-white">
<h2 className="text-xl font-bold tracking-tight">Order Summary</h2>
<p className="text-sm opacity-70">{trip.seats.length} {trip.seats.length === 1 ? 'Ticket' : 'Tickets'} • Train {trip.train.number}</p>
</div>
<div className="p-6 space-y-6">
<div className="space-y-4">
<div className="flex justify-between items-center text-sm">
<span className="text-on-surface-variant">Base Fare</span>
<span className="font-medium text-on-surface">{rupees(cost.base)}</span>
</div>
<div className="flex justify-between items-center text-sm">
<span className="text-on-surface-variant">Catering Charges</span>
<span className="font-medium text-on-surface">{rupees(cost.catering)}</span>
</div>
<div className="flex justify-between items-center text-sm">
<span className="text-on-surface-variant">GST (5%)</span>
<span className="font-medium text-on-surface">{rupees(cost.gst)}</span>
</div>
</div>
<div className="pt-6 border-t border-dashed border-outline-variant">
<div className="flex justify-between items-end">
<div>
<p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Total Amount</p>
<p className="text-3xl font-black text-on-surface tracking-tighter">{rupees(cost.total)}</p>
</div>
</div>
</div>
<div className="space-y-3 pt-4">
<button
  type="submit"
  className="cursor-pointer w-full bg-gradient-to-br from-primary to-primary-container text-on-primary font-bold py-4 rounded-lg shadow-lg shadow-primary/20 active:scale-[0.98] transition-all flex justify-center items-center gap-2"
>
                                CONFIRM BOOKING
                                <span className="material-symbols-outlined text-xl">arrow_forward</span>
</button>
</div>
</div>
{/* Security Badge */}
<div className="bg-surface-container-low px-6 py-4 flex items-center gap-3">
<span className="material-symbols-outlined text-tertiary">info</span>
<span className="text-xs font-semibold text-on-surface-variant">Demo checkout. No real ticket is issued.</span>
</div>
</div>
</div>
</form>
</main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="pt-32 text-center">Loading your booking...</div>}>
      <ReviewContent />
    </Suspense>
  );
}
