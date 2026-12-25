import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import LogoutButton from '@/components/LogoutButton';

export const instant = false;

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  return (
    <main style={{ padding: 24 }}>
      <h1>ParkEasy</h1>
      <p>Logged in as: {user.email}</p>
      <p>Home screen M4 me banegi.</p>
      <LogoutButton />
    </main>
  );
}