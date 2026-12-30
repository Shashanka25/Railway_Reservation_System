'use client';

import Link from 'next/link';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { formatDate, readTrip } from '@/lib/booking';
import { useBooking } from '@/lib/useBooking';

export default function Header() {
  const pathname = usePathname();
  const [showPNR, setShowPNR] = useState(false);
  const [pnrInput, setPnrInput] = useState('');
  const [pnrResult, setPnrResult] = useState('');
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const booking = useBooking();
  const trip = booking && readTrip(new URLSearchParams(booking.trip));

  function handlePNRCheck() {
    if (!pnrInput.trim()) {
      setPnrResult('Please enter a PNR number.');
      return;
    }
    if (booking && trip && pnrInput.replace(/\D/g, '') === booking.pnr) {
      setPnrResult(`PNR ${booking.pnr} → ${trip.train.name} (${trip.train.number}) | ${trip.from.city} → ${trip.to.city} | ${formatDate(trip.date)} | CONFIRMED`);
    } else {
      setPnrResult('No booking with this PNR was made in this browser tab.');
    }
  }

  const navLinks = [
    { label: 'Schedules', href: '/search' },
    { label: 'PNR Status', href: '#', action: () => { setShowPNR(v => !v); setShowMenu(false); } },
    { label: 'My Ticket', href: '/ticket' },
  ];

  return (
    <>
      <nav className="print:hidden fixed top-0 w-full z-50 bg-white/80 backdrop-blur-lg shadow-xl shadow-slate-900/5">
        <div className="flex justify-between items-center px-4 md:px-8 py-4 max-w-screen-2xl mx-auto">
          <div className="flex items-center gap-12">
            <Link href="/" className="text-2xl font-black tracking-tighter text-orange-600 uppercase font-headline">
              RailConnect
            </Link>
            <div className="hidden md:flex gap-8 items-center">
              {navLinks.map(link => (
                link.action ? (
                  <button
                    key={link.label}
                    onClick={link.action}
                    className={`font-headline tracking-tight font-bold transition-colors duration-300 cursor-pointer ${
                      link.label === 'PNR Status' && showPNR
                        ? 'text-orange-600 border-b-2 border-orange-600 pb-1'
                        : 'text-slate-600 hover:text-orange-500'
                    }`}
                  >
                    {link.label}
                  </button>
                ) : (
                  <Link
                    key={link.label}
                    href={link.href}
                    className={`font-headline tracking-tight font-bold transition-colors duration-300 ${
                      pathname === link.href
                        ? 'text-orange-600 border-b-2 border-orange-600 pb-1'
                        : 'text-slate-600 hover:text-orange-500'
                    }`}
                  >
                    {link.label}
                  </Link>
                )
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4 md:gap-6 relative">
            <div className="relative">
              <button
                aria-label="Notifications"
                onClick={() => { setShowNotif(v => !v); setShowProfile(false); }}
                className="flex items-center gap-2 text-slate-600 hover:text-orange-500 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined">notifications</span>
              </button>
              {showNotif && (
                <div className="absolute right-0 top-full mt-3 bg-white rounded-xl shadow-2xl border border-outline-variant/20 p-4 w-72 z-50">
                  <p className="font-bold text-sm mb-3 text-on-surface">Notifications</p>
                  {booking && trip ? (
                    <Link href="/ticket" onClick={() => setShowNotif(false)} className="block p-3 bg-primary/5 rounded-lg border-l-2 border-primary">
                      <p className="text-xs font-bold text-primary">BOOKING CONFIRMED</p>
                      <p className="text-xs text-on-surface-variant mt-1">Train {trip.train.number} | {formatDate(trip.date)} | PNR: {booking.pnr}</p>
                    </Link>
                  ) : (
                    <p className="text-xs text-on-surface-variant">Nothing new. Your bookings will show up here.</p>
                  )}
                </div>
              )}
            </div>
            <div className="relative">
              <button
                aria-label="Profile"
                onClick={() => { setShowProfile(v => !v); setShowNotif(false); }}
                className="flex items-center gap-2 text-slate-600 hover:text-orange-500 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined">account_circle</span>
              </button>
              {showProfile && (
                <div className="absolute right-0 top-full mt-3 bg-white rounded-xl shadow-2xl border border-outline-variant/20 p-4 w-56 z-50">
                  <div className="flex items-center gap-3 mb-4 pb-4 border-b border-outline-variant/20">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="material-symbols-outlined text-primary">person</span>
                    </div>
                    <div>
                      <p className="font-bold text-sm text-on-surface">Guest</p>
                      <p className="text-xs text-on-surface-variant">No account needed</p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Link
                      href="/ticket"
                      onClick={() => setShowProfile(false)}
                      className="block px-3 py-2 text-sm text-on-surface-variant hover:bg-surface-container-low hover:text-primary rounded-lg transition-colors"
                    >
                      My Ticket
                    </Link>
                    <button
                      onClick={() => { setShowProfile(false); setShowPNR(true); }}
                      className="w-full text-left px-3 py-2 text-sm text-on-surface-variant hover:bg-surface-container-low hover:text-primary rounded-lg transition-colors cursor-pointer"
                    >
                      Check a PNR
                    </button>
                  </div>
                </div>
              )}
            </div>
            <button
              aria-label={showMenu ? 'Close menu' : 'Open menu'}
              aria-expanded={showMenu}
              onClick={() => { setShowMenu(v => !v); setShowNotif(false); setShowProfile(false); }}
              className="md:hidden flex items-center text-slate-600 cursor-pointer"
            >
              <span className="material-symbols-outlined">{showMenu ? 'close' : 'menu'}</span>
            </button>
          </div>
        </div>
        {showMenu && (
          <div className="md:hidden border-t border-outline-variant/20 bg-white px-4 pb-4">
            {navLinks.map(link => link.action ? (
              <button key={link.label} onClick={link.action} className="block w-full text-left py-4 font-bold text-slate-700 border-b border-outline-variant/20 cursor-pointer">{link.label}</button>
            ) : (
              <Link key={link.label} href={link.href} onClick={() => setShowMenu(false)} className="block py-4 font-bold text-slate-700 border-b border-outline-variant/20">{link.label}</Link>
            ))}
          </div>
        )}
        {/* PNR Status Dropdown */}
        {showPNR && (
          <div className="border-t border-outline-variant/10 bg-white/95 px-4 md:px-8 py-4 max-w-screen-2xl mx-auto">
            <div className="flex flex-wrap gap-3 items-center max-w-xl">
              <label htmlFor="pnr" className="text-xs font-bold uppercase tracking-widest text-outline">Check PNR Status</label>
              <input
                className="flex-1 min-w-[180px] bg-surface-container-highest rounded-lg px-4 py-2 text-sm font-medium border-none focus:ring-2 focus:ring-primary"
                id="pnr"
                inputMode="numeric"
                placeholder="Enter 10-digit PNR number"
                value={pnrInput}
                onChange={e => { setPnrInput(e.target.value); setPnrResult(''); }}
                onKeyDown={e => e.key === 'Enter' && handlePNRCheck()}
              />
              <button
                onClick={handlePNRCheck}
                className="bg-orange-600 text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-orange-500 transition-colors cursor-pointer"
              >
                Check
              </button>
            </div>
            {pnrResult && (
              <p className="mt-3 text-sm text-on-surface bg-surface-container-low rounded-lg px-4 py-2 max-w-2xl">{pnrResult}</p>
            )}
          </div>
        )}
      </nav>
      {/* Overlay to close dropdowns */}
      {(showNotif || showProfile) && (
        <div className="fixed inset-0 z-40" onClick={() => { setShowNotif(false); setShowProfile(false); }} />
      )}
    </>
  );
}
