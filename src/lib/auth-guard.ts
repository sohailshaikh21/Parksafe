import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export type UserRole = 'visitor' | 'driver' | 'host' | 'volunteer' | 'admin';

export async function getCurrentUserAndRole() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { user: null, role: null as UserRole | null, profile: null };

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name, phone, role')
    .eq('id', user.id)
    .single();

  return {
    user,
    role: (profile?.role as UserRole) ?? 'driver',
    profile,
  };
}

export async function requireAuth(nextPath = '/profile') {
  const { user, role, profile } = await getCurrentUserAndRole();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return { user, role: role as UserRole, profile };
}

export async function requireRole(allowed: UserRole[], nextPath = '/') {
  const { user, role, profile } = await requireAuth(nextPath);
  if (!allowed.includes(role)) {
    redirect('/');
  }
  return { user, role, profile };
}import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export type UserRole = 'visitor' | 'driver' | 'host' | 'volunteer' | 'admin';

export async function getCurrentUserAndRole() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { user: null, role: null as UserRole | null, profile: null };

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name, phone, role')
    .eq('id', user.id)
    .single();

  return {
    user,
    role: (profile?.role as UserRole) ?? 'driver',
    profile,
  };
}

export async function requireAuth(nextPath = '/profile') {
  const { user, role, profile } = await getCurrentUserAndRole();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return { user, role: role as UserRole, profile };
}

export async function requireRole(allowed: UserRole[], nextPath = '/') {
  const { user, role, profile } = await requireAuth(nextPath);
  if (!allowed.includes(role)) {
    redirect('/');
  }
  return { user, role, profile };
}