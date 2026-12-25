'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import styles from './Profile.module.css';

type IconName = 'settings' | 'phone' | 'car' | 'heart' | 'globe' | 'headset' | 'terms' | 'logout' | 'chevron' | 'plus' | 'home' | 'search' | 'bell' | 'user';
type Profile = { full_name: string | null; phone: string | null; role: string | null };
type Vehicle = { plate_number: string; vehicle_type: string };
type AuthFallback = { fullName: string; phone: string; emailPrefix: string };
const SUPPORTED_LANGUAGES = ['English', 'Hindi', 'Marathi'] as const;
const VEHICLE_TYPE_LABELS: Record<string, string> = { bike: 'Bike', small_car: 'Small car', suv: 'SUV' };

function Icon({ name, size = 30, className = '' }: { name: IconName; size?: number; className?: string }) {
  const common = { width: size, height: size, viewBox: '0 0 48 48', fill: 'none', stroke: 'currentColor', strokeWidth: 3.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, className };
  const paths: Record<IconName, React.ReactNode> = {
    settings: <><path d="M19 4h10l2 5 5 2 5-1 5 9-4 4v6l4 4-5 9-5-1-5 2-2 5H19l-2-5-5-2-5 1-5-9 4-4v-6l-4-4 5-9 5 1 5-2z" /><circle cx="24" cy="24" r="8" /></>, phone: <path d="M13 5c-3 0-6 3-6 7 0 13 16 29 29 29 4 0 7-3 7-6l-1-5-9-4-5 5c-5-2-10-7-12-12l5-5-4-9z" fill="currentColor" stroke="none" />, car: <><path d="M7 29l3-11c1-3 3-5 6-5h16c3 0 5 2 6 5l3 11" /><path d="M5 29h38v9H5z" /><circle cx="13" cy="38" r="3" fill="currentColor" /><circle cx="35" cy="38" r="3" fill="currentColor" /><path d="M12 25h24" /></>, heart: <path d="M24 42S5 30 5 17C5 7 18 3 24 14 30 3 43 7 43 17c0 13-19 25-19 25z" fill="currentColor" stroke="none" />, globe: <><circle cx="24" cy="24" r="20" /><path d="M4 24h40M24 4c7 7 10 14 10 20S31 37 24 44M24 4C17 11 14 18 14 24s3 13 10 20M8 13h32M8 35h32" /></>, headset: <><path d="M6 26v-5a18 18 0 0 1 36 0v5" /><path d="M6 25h7v13H9a3 3 0 0 1-3-3zM42 25h-7v13h4a3 3 0 0 0 3-3z" fill="currentColor" /><path d="M35 39c-2 4-6 5-12 5" /></>, terms: <><rect x="7" y="4" width="34" height="40" rx="4" fill="currentColor" stroke="none" /><path d="M15 15h18M15 23h18M15 31h13" stroke="white" /></>, logout: <><path d="M22 8H9a4 4 0 0 0-4 4v24a4 4 0 0 0 4 4h13" /><path d="M27 14l12 10-12 10M39 24H17" /></>, chevron: <path d="M18 8l14 16-14 16" />, plus: <><circle cx="24" cy="24" r="19" /><path d="M24 13v22M13 24h22" /></>, home: <><path d="M4 22L24 5l20 17v20H29V29H19v13H4z" fill="currentColor" stroke="none" /></>, search: <><circle cx="20" cy="20" r="13" /><path d="M30 30l12 12" /></>, bell: <><path d="M8 34h32l-4-6V19a12 12 0 0 0-24 0v9z" fill="currentColor" stroke="none" /><path d="M19 40a5 5 0 0 0 10 0" /></>, user: <><circle cx="24" cy="15" r="9" fill="currentColor" stroke="none" /><path d="M7 43c1-10 7-15 17-15s16 5 17 15z" fill="currentColor" stroke="none" /></>,
  };
  return <svg {...common} aria-hidden="true">{paths[name]}</svg>;
}

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [authFallback, setAuthFallback] = useState<AuthFallback>({ fullName: '', phone: '', emailPrefix: '' });
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [languageIndex, setLanguageIndex] = useState(-1);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !active) return;
      const fullName = user.user_metadata?.full_name;
      const phone = user.user_metadata?.phone;
      const fallbacks: AuthFallback = {
        fullName: typeof fullName === 'string' ? fullName.trim() : '',
        phone: typeof phone === 'string' ? phone.trim() : '',
        emailPrefix: user.email?.split('@')[0]?.trim() ?? '',
      };
      const [{ data: profileData }, { data: vehicleData }] = await Promise.all([
        supabase.from('profiles').select('full_name, phone, role').eq('id', user.id).maybeSingle(),
        supabase.from('vehicles').select('plate_number, vehicle_type').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).maybeSingle(),
      ]);
      if (active) {
        setAuthFallback(fallbacks);
        setProfile(profileData);
        setVehicle(vehicleData);
      }
    }
    void load(); return () => { active = false; };
  }, []);
  const name = profile?.full_name?.trim() || authFallback.fullName || authFallback.emailPrefix;
  const phone = profile?.phone?.trim() || authFallback.phone;
  const vehicleLabel = vehicle ? VEHICLE_TYPE_LABELS[vehicle.vehicle_type] ?? 'Vehicle' : '';
  async function logout() {
    setIsLoggingOut(true);
    setLogoutError(null);
    const { error } = await createClient().auth.signOut();
    if (error) {
      setLogoutError(error.message);
      setIsLoggingOut(false);
      return;
    }
    router.replace('/login');
  }
  const row = (label: string, icon: IconName, href: string, className = '') => <button type="button" className={`${styles.menuRow} ${className}`} onClick={() => router.push(href)}><Icon name={icon} size={58} /><span>{label}</span><Icon name="chevron" size={30} className={styles.chev} /></button>;
  return <main className={styles.pageShell}><section className={styles.phoneFrame} aria-label="ParkEasy profile screen">
    <div className={styles.profileContent}>
    <header className={styles.topbar}><div className={styles.brand}><img src="/images/park-easy-pin-logo.png" alt="" className={styles.brandPin} /><span>ParkEasy</span></div><button type="button" className={styles.settingsButton} aria-label="Edit profile" onClick={() => router.push('/profile/edit')}><Icon name="settings" size={48} /></button></header>
    <section className={styles.profileHead}><img className={styles.avatar} src="/images/profile-avatar.png" alt={`${name} profile avatar`} /><div className={styles.profileMeta}><h1>{name}</h1><div className={styles.phoneLine}><Icon name="phone" size={38} /><span>{phone}</span></div></div></section><div className={styles.rule} />
    <section className={styles.vehicleSection}><button type="button" className={styles.sectionTitle} onClick={() => router.push('/profile/vehicles')}><Icon name="car" size={58} /><span>My vehicles</span><Icon name="chevron" size={31} className={styles.chev} /></button><div className={styles.vehicleCard}><button type="button" className={styles.vehicleDetails} onClick={() => router.push('/profile/vehicles')}><img src="/images/vehicle-car.png" alt="" className={styles.vehicleImage} /><span className={styles.vehicleInfo}><strong>{vehicle?.plate_number || 'Add your vehicle'}</strong><span>{vehicle ? vehicleLabel : 'Save details for bookings'}</span></span><span className={styles.vehicleDivider} /></button><button type="button" className={styles.addVehicle} onClick={() => router.push('/profile/vehicles')}><Icon name="plus" size={35} />Add vehicle</button></div></section>
    {row('Favourites', 'heart', '/favourites', styles.favRow)}<button type="button" className={`${styles.menuRow} ${styles.languageRow}`} aria-label="Language preferences" onClick={() => setLanguageIndex((current) => (current + 1) % SUPPORTED_LANGUAGES.length)}><Icon name="globe" size={58} /><span className={styles.twoLine}><b>Language</b><small>{languageIndex < 0 ? SUPPORTED_LANGUAGES.join(', ') : SUPPORTED_LANGUAGES[languageIndex]}</small></span><Icon name="chevron" size={30} className={styles.chev} /></button>
    <section className={styles.hostBanner}><img src="/images/host-parking-illustration.png" alt="Car parked beside a parking sign and small shop" /><div className={styles.hostCopy}><strong>Become a host</strong><span>List your parking space and<br />earn money</span></div><button type="button" onClick={() => router.push('/host/onboarding')}>Get Started</button></section>
    {row('Help', 'headset', '/help', styles.compactRow)}{row('Terms', 'terms', '/terms', styles.compactRow)}<button type="button" className={`${styles.menuRow} ${styles.compactRow} ${styles.logoutRow}`} onClick={logout} disabled={isLoggingOut}><Icon name="logout" size={58} /><span>{isLoggingOut ? 'Logging out...' : 'Logout'}</span><Icon name="chevron" size={30} className={styles.chev} /></button>{logoutError && <p className={styles.logoutError} role="alert">{logoutError}</p>}
    </div>
    <nav className={styles.bottomNav} aria-label="Main navigation">{[['Home', 'home', '/'], ['Search', 'search', '/search'], ['Notifications', 'bell', '/notifications'], ['Profile', 'user', '/profile']].map(([label, icon, href]) => <button key={label} type="button" className={`${styles.navItem} ${label === 'Profile' ? styles.selected : ''}`} onClick={() => router.push(href)}><span className={styles.navIconWrap}><Icon name={icon as IconName} size={43} />{label === 'Notifications' && <span className={styles.notificationDot} />}</span><span>{label}</span></button>)}</nav><div className={styles.bottomWave} />
  </section></main>;
}
