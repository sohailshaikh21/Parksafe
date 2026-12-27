'use client';

import { usePathname } from 'next/navigation';
import HeaderBell from '@/components/layout/HeaderBell';
import BottomTabBar from '@/components/layout/BottomTabBar';

export default function DriverLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Profile aur uske sub-pages apna phone-frame + bottom nav khud dikhate hain
  if (pathname.startsWith('/profile')) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-[100dvh] bg-[#E9F8EE] flex flex-col">
      <HeaderBell />
      <main className="flex-1 w-full max-w-[1100px] mx-auto px-4 md:px-6 lg:px-8 py-6 pb-24 lg:pb-8">
        {children}
      </main>
      <BottomTabBar />
    </div>
  );
}