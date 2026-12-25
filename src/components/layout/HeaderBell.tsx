'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: 'Home' },
  { href: '/search', label: 'Search' },
  { href: '/bookings', label: 'Bookings' },
  { href: '/profile', label: 'Profile' },
];

export default function HeaderBell() {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile top bar */}
      <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-[#FFFDF6] border-b border-[#D5DED6] sticky top-0 z-40">
        <Link href="/" className="flex items-center gap-2">
          <img src="/images/auth/pin-mark.png" alt="" className="w-8 h-8 object-contain" />
          <span className="font-extrabold text-[#064B2B] text-lg">ParkEasy</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/notifications"
            aria-label="Notifications"
            className="w-10 h-10 rounded-full border border-[#D5DED6] bg-white grid place-items-center text-[#0B4A2A]"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 01-3.46 0" />
            </svg>
          </Link>
          <Link
            href="/profile"
            aria-label="Profile"
            className="w-10 h-10 rounded-full bg-[#0F6B35] text-white font-bold grid place-items-center"
          >
            P
          </Link>
        </div>
      </header>

      {/* Desktop top nav */}
      <header className="hidden lg:flex items-center justify-between px-8 h-16 bg-[#FFFDF6] border-b border-[#D5DED6] sticky top-0 z-40">
        <Link href="/" className="flex items-center gap-2">
          <img src="/images/auth/pin-mark.png" alt="" className="w-9 h-9 object-contain" />
          <span className="font-extrabold text-[#064B2B] text-xl">ParkEasy</span>
        </Link>

        <nav className="flex items-center gap-8">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`text-sm font-semibold ${
                  active ? 'text-[#0F6B35]' : 'text-[#102E20] hover:text-[#0F6B35]'
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4">
          <Link
            href="/notifications"
            aria-label="Notifications"
            className="w-10 h-10 rounded-full border border-[#D5DED6] bg-white grid place-items-center text-[#0B4A2A]"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 01-3.46 0" />
            </svg>
          </Link>
          <Link
            href="/profile"
            aria-label="Profile"
            className="w-10 h-10 rounded-full bg-[#0F6B35] text-white font-bold grid place-items-center"
          >
            P
          </Link>
        </div>
      </header>
    </>
  );
}