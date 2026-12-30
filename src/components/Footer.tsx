import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="print:hidden bg-slate-950 text-slate-400 font-headline text-sm tracking-wide w-full py-12 px-4 md:px-8 border-t border-white/5 mt-auto">
      <div className="max-w-screen-2xl mx-auto flex flex-col md:flex-row md:justify-between items-start gap-10">
        <div className="max-w-xs">
          <span className="text-lg font-bold text-white block mb-4 uppercase">RailConnect</span>
          <p className="leading-relaxed">Connecting heritage with the speed of tomorrow.</p>
        </div>
        <div className="flex flex-col gap-3">
          <span className="text-white font-semibold mb-2">Travel Tools</span>
          <Link href="/" className="hover:text-orange-400 transition-colors">Book a Train</Link>
          <Link href="/search" className="hover:text-orange-400 transition-colors">Schedules</Link>
          <Link href="/ticket" className="hover:text-orange-400 transition-colors">My Ticket</Link>
        </div>
        <div className="max-w-xs">
          <span className="text-white font-semibold block mb-4">Demonstration project</span>
          <p className="leading-relaxed">Trains, fares and tickets are examples. RailConnect is not affiliated with IRCTC or Indian Railways.</p>
        </div>
      </div>
    </footer>
  );
}
