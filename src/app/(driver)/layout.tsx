 'use client';

import HeaderBell from '@/components/layout/HeaderBell';
import BottomTabBar from '@/components/layout/BottomTabBar';
import { usePathname } from 'next/navigation';

export default function DriverLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isProfile = pathname === '/profile';

  return (
    <div className="min-h-[100dvh] bg-[#E9F8EE] flex flex-col">
      {!isProfile && <HeaderBell />}
      <main className={isProfile ? 'flex-1 w-full' : 'flex-1 w-full max-w-[1100px] mx-auto px-4 md:px-6 lg:px-8 py-6 pb-24 lg:pb-8'}>
        {children}
      </main>
      {!isProfile && <BottomTabBar />}
    </div>
  );
}
