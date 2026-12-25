import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const instant = false;

export default async function Home() {
  // Prerender ke waqt Supabase/Date.now na chale
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role, phone')
    .eq('id', user.id)
    .single();

  return (
    <main className="min-h-[100dvh] bg-[#E9F8EE] p-6 flex items-center justify-center">
      <div className="w-full max-w-[520px] bg-[#FFFDF6] border-2 border-[#CBE2D0] rounded-2xl p-6 shadow-sm text-center">
        <h1 className="text-2xl font-extrabold text-[#064B2B]">ParkEasy</h1>
        <p className="text-sm text-[#374151] mt-2">
          Logged in as: <span className="font-semibold">{user.email}</span>
        </p>
        {profile && (
          <p className="text-sm text-[#374151] mt-1">
            Welcome, {profile.full_name || 'User'} ({profile.role})
          </p>
        )}
        <p className="text-xs text-[#6B7280] mt-3">
          Home screen (P05) will be built in M4.
        </p>
      </div>
    </main>
  );
}