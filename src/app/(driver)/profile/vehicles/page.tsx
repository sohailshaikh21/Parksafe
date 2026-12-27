'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import styles from './Vehicles.module.css';

type IconName = 'back' | 'car' | 'plus' | 'trash' | 'home' | 'search' | 'bell' | 'user';
type VehicleType = 'bike' | 'small_car' | 'suv';
type Vehicle = { id: string; plate_number: string; vehicle_type: VehicleType | string };

const VEHICLE_TYPES: { value: VehicleType; label: string }[] = [
  { value: 'bike', label: 'Bike' },
  { value: 'small_car', label: 'Small car' },
  { value: 'suv', label: 'SUV' },
];
const VEHICLE_TYPE_LABELS: Record<string, string> = {
  bike: 'Bike',
  small_car: 'Small car',
  suv: 'SUV',
};
const VEHICLE_IMAGES: Record<string, string> = {
  bike: '/images/vehicle-bike.png',
  small_car: '/images/vehicle-car.png',
  suv: '/images/vehicle-suv.png',
};
const PLATE_PATTERN = /^[A-Z0-9][A-Z0-9 -]{3,14}$/;

function Icon({
  name,
  size = 30,
  className = '',
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 48 48',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 3.2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
  };

  const paths: Record<IconName, React.ReactNode> = {
    back: <path d="M30 8L14 24l16 16M15 24h26" />,
    car: (
      <>
        <path d="M7 29l3-11c1-3 3-5 6-5h16c3 0 5 2 6 5l3 11" />
        <path d="M5 29h38v9H5z" />
        <circle cx="13" cy="38" r="3" fill="currentColor" />
        <circle cx="35" cy="38" r="3" fill="currentColor" />
        <path d="M12 25h24" />
      </>
    ),
    plus: (
      <>
        <circle cx="24" cy="24" r="19" />
        <path d="M24 13v22M13 24h22" />
      </>
    ),
    trash: (
      <>
        <path d="M8 12h32M18 12V7h12v5M12 12l2 30h20l2-30M20 20v14M28 20v14" />
      </>
    ),
    home: (
      <path
        d="M4 22L24 5l20 17v20H29V29H19v13H4z"
        fill="currentColor"
        stroke="none"
      />
    ),
    search: (
      <>
        <circle cx="20" cy="20" r="13" />
        <path d="M30 30l12 12" />
      </>
    ),
    bell: (
      <>
        <path
          d="M8 34h32l-4-6V19a12 12 0 0 0-24 0v9z"
          fill="currentColor"
          stroke="none"
        />
        <path d="M19 40a5 5 0 0 0 10 0" />
      </>
    ),
    user: (
      <>
        <circle cx="24" cy="15" r="9" fill="currentColor" stroke="none" />
        <path
          d="M7 43c1-10 7-15 17-15s16 5 17 15z"
          fill="currentColor"
          stroke="none"
        />
      </>
    ),
  };

  return (
    <svg {...common} aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

export default function VehiclesPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [plate, setPlate] = useState('');
  const [type, setType] = useState<VehicleType>('small_car');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;
      if (!user) {
        router.replace('/login?next=/profile/vehicles');
        return;
      }

      setUserId(user.id);

      const { data, error: loadError } = await supabase
        .from('vehicles')
        .select('id, plate_number, vehicle_type')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (!active) return;
      if (loadError) setError(loadError.message);
      else setVehicles((data as Vehicle[]) ?? []);
      setLoading(false);
    }

    void load();
    return () => {
      active = false;
    };
  }, [router]);

  async function addVehicle(e: React.FormEvent) {
    e.preventDefault();
    if (!userId || saving) return;

    const cleaned = plate.trim().replace(/\s+/g, ' ').toUpperCase();
    if (!PLATE_PATTERN.test(cleaned)) {
      setError('Enter a valid plate number, e.g. MH 01 AB 1234.');
      return;
    }

    setSaving(true);
    setError(null);

    const supabase = createClient();
    const { data, error: insertError } = await supabase
      .from('vehicles')
      .insert({ user_id: userId, plate_number: cleaned, vehicle_type: type })
      .select('id, plate_number, vehicle_type')
      .single();

    if (insertError) setError(insertError.message);
    else if (data) {
      setVehicles((current) => [data as Vehicle, ...current]);
      setPlate('');
    }
    setSaving(false);
  }

  async function deleteVehicle(id: string) {
    if (!userId || deletingId) return;
    setDeletingId(id);
    setError(null);

    const supabase = createClient();
    const { error: deleteError } = await supabase
      .from('vehicles')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (deleteError) setError(deleteError.message);
    else setVehicles((current) => current.filter((v) => v.id !== id));
    setDeletingId(null);
  }

  return (
    <main className={styles.pageShell}>
      <section className={styles.phoneFrame} aria-label="ParkEasy my vehicles screen">
        <div className={styles.content}>
          <header className={styles.topbar}>
            <button
              type="button"
              className={styles.backButton}
              aria-label="Back to profile"
              onClick={() => router.push('/profile')}
            >
              <Icon name="back" size={48} />
            </button>
            <div className={styles.brand}>
              <img
                src="/images/park-easy-pin-logo.png"
                alt=""
                className={styles.brandPin}
              />
              <span>ParkEasy</span>
            </div>
          </header>

          <section className={styles.heading}>
            <h1>My vehicles</h1>
            <p>Saved vehicles are used to prefill your bookings.</p>
          </section>

          <section className={styles.listSection} aria-label="Saved vehicles">
            {loading ? (
              <p className={styles.note}>Loading...</p>
            ) : vehicles.length === 0 ? (
              <div className={styles.vehicleCard}>
                <img
                  src="/images/vehicle-car.png"
                  alt=""
                  className={styles.vehicleImage}
                />
                <span className={styles.vehicleInfo}>
                  <strong>Add your vehicle</strong>
                  <span>Save details for bookings</span>
                </span>
              </div>
            ) : (
              vehicles.map((v) => (
                <div key={v.id} className={styles.vehicleCard}>
                  <img
                    src={VEHICLE_IMAGES[v.vehicle_type] ?? VEHICLE_IMAGES.small_car}
                    alt=""
                    className={styles.vehicleImage}
                  />
                  <span className={styles.vehicleInfo}>
                    <strong>{v.plate_number}</strong>
                    <span>{VEHICLE_TYPE_LABELS[v.vehicle_type] ?? 'Vehicle'}</span>
                  </span>
                  <span className={styles.vehicleDivider} />
                  <button
                    type="button"
                    className={styles.deleteButton}
                    aria-label={`Delete ${v.plate_number}`}
                    disabled={deletingId === v.id}
                    onClick={() => deleteVehicle(v.id)}
                  >
                    <Icon name="trash" size={30} />
                    {deletingId === v.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              ))
            )}
          </section>

          <form className={styles.addSection} onSubmit={addVehicle}>
            <div className={styles.sectionTitle}>
              <Icon name="car" size={58} />
              <span>Add a vehicle</span>
            </div>
            <label className={styles.fieldLabel} htmlFor="plate">
              Plate number
            </label>
            <input
              id="plate"
              className={styles.input}
              value={plate}
              onChange={(e) => setPlate(e.target.value)}
              placeholder="MH 01 AB 1234"
              autoCapitalize="characters"
              autoComplete="off"
              maxLength={15}
            />
            <span className={styles.fieldLabel} id="type-label">
              Vehicle type
            </span>
            <div
              className={styles.typeGroup}
              role="radiogroup"
              aria-labelledby="type-label"
            >
              {VEHICLE_TYPES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  role="radio"
                  aria-checked={type === t.value}
                  className={`${styles.typeOption} ${
                    type === t.value ? styles.typeSelected : ''
                  }`}
                  onClick={() => setType(t.value)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}
            <button
              type="submit"
              className={styles.addButton}
              disabled={saving || !userId}
            >
              <Icon name="plus" size={35} />
              {saving ? 'Adding...' : 'Add vehicle'}
            </button>
          </form>
        </div>

        <nav className={styles.bottomNav} aria-label="Main navigation">
          {[
            ['Home', 'home', '/'],
            ['Search', 'search', '/search'],
            ['Notifications', 'bell', '/notifications'],
            ['Profile', 'user', '/profile'],
          ].map(([label, icon, href]) => (
            <button
              key={label}
              type="button"
              className={`${styles.navItem} ${
                label === 'Profile' ? styles.selected : ''
              }`}
              onClick={() => router.push(href)}
            >
              <span className={styles.navIconWrap}>
                <Icon name={icon as IconName} size={43} />
                {label === 'Notifications' && (
                  <span className={styles.notificationDot} />
                )}
              </span>
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className={styles.bottomWave} />
      </section>
    </main>
  );
}