'use client';

import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function LogoutButton({
  className = '',
}: {
  className?: string;
}) {
  const router = useRouter();

  async function handleLogout() {
    // Client sirf click par banao
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      className={
        className ||
        'w-full h-12 rounded-full border border-[#DC2626] text-[#DC2626] font-bold text-sm bg-white hover:bg-red-50'
      }
    >
      Logout
    </button>
  );
}