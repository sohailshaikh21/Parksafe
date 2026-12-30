'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './StatusScreen.module.css';
import { createClient } from '@/lib/supabase/client';

export type StatusName = 'pending' | 'approved' | 'rejected';

type Props = { previewState?: StatusName };
type Kyc = {
  status?: string | null;
  reject_reason?: string | null;
  document_path?: string | null;
  ownership_proof_path?: string | null;
};
type Listing = {
  id?: string | null;
  title?: string | null;
  status?: string | null;
  reject_reason?: string | null;
};
type Profile = { full_name?: string | null; phone?: string | null; role?: string | null };

function BackIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M20 5 9 16l11 11M10 16h18" />
    </svg>
  );
}

function Logo() {
  return (
    <svg className={styles.pin} viewBox="0 0 64 78" aria-label="ParkEasy pin logo">
      <defs>
        <linearGradient id="pin" x2="1" y2="1">
          <stop stopColor="#7ce66e" />
          <stop offset=".5" stopColor="#18b95f" />
          <stop offset="1" stopColor="#08763f" />
        </linearGradient>
      </defs>
      <path
        d="M32 2C15 2 2 15 2 32c0 20 30 44 30 44s30-24 30-44C62 15 49 2 32 2Z"
        fill="url(#pin)"
      />
      <circle cx="32" cy="30" r="22" fill="#075a37" stroke="#a4f58a" strokeWidth="2.5" />
      <text x="32" y="40" textAnchor="middle" fontSize="30" fontWeight="800" fill="white">
        P
      </text>
    </svg>
  );
}

function IdArt({ status }: { status: StatusName }) {
  const tone = status === 'pending' ? '#f5a623' : status === 'approved' ? '#13a85b' : '#e63e49';
  return (
    <svg
      className={styles.art}
      viewBox="0 0 430 250"
      role="img"
      aria-label="Identity document status illustration"
    >
      <defs>
        <linearGradient id="card" x2="0" y2="1">
          <stop stopColor="#f5fbfd" />
          <stop offset="1" stopColor="#e9f4f7" />
        </linearGradient>
      </defs>
      <rect x="34" y="25" width="260" height="165" rx="20" fill="url(#card)" stroke="#83b1c0" strokeWidth="9" />
      <circle cx="105" cy="82" r="23" fill="#5d8ba5" />
      <path d="M70 145c3-26 17-39 35-39s32 13 35 39v10H70Z" fill="#5d8ba5" />
      <rect x="165" y="68" width="92" height="15" rx="7" fill="#8fb9c7" />
      <rect x="165" y="101" width="75" height="14" rx="7" fill="#8fb9c7" />
      <rect x="165" y="134" width="52" height="14" rx="7" fill="#8fb9c7" />
      <path d="M333 32 342 10M365 54l19-8" stroke={tone} strokeWidth="9" strokeLinecap="round" />
      <circle cx="316" cy="160" r="64" fill={tone} stroke="white" strokeWidth="7" />
      {status === 'pending' ? (
        <path
          d="M316 128v34h23"
          fill="none"
          stroke="#fff1c8"
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : status === 'approved' ? (
        <path
          d="m282 160 23 23 47-50"
          fill="none"
          stroke="white"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="m291 135 50 50m0-50-50 50"
          fill="none"
          stroke="white"
          strokeWidth="12"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

function Stepper({ status }: { status: StatusName }) {
  const names = ['Details', 'KYC', 'Parking', 'Review'];
  return (
    <div className={`${styles.stepper} ${styles[`stepper_${status}`]}`}>
      <div className={styles.line}>
        <span />
      </div>
      {names.map((name, i) => {
        const error = status === 'rejected' && i === 1;
        const done =
          status === 'approved' ||
          (status === 'pending' && i < 3) ||
          (status === 'rejected' && (i === 0 || i === 2));
        const pendingReview = status === 'pending' && i === 3;
        return (
          <div className={styles.step} key={name}>
            <span
              className={`${styles.circle} ${done || pendingReview ? styles.done : ''} ${error ? styles.bad : ''}`}
            >
              {error ? '!' : done ? '✓' : 4}
            </span>
            <b className={done || error || pendingReview ? styles.labelDone : ''}>{name}</b>
          </div>
        );
      })}
    </div>
  );
}

function Pill({
  label,
  value,
  tone,
  icon,
}: {
  label: string;
  value: string;
  tone: 'amber' | 'green' | 'red';
  icon: string;
}) {
  return (
    <div className={`${styles.pill} ${styles[`pill_${tone}`]}`}>
      <strong>{label}</strong>
      <span>
        <i className={value === 'On hold' ? styles.pauseIcon : ''}>{icon}</i>
        {value}
      </span>
    </div>
  );
}

export default function StatusScreen({ previewState }: Props) {
  const router = useRouter();
  const [state, setState] = useState<StatusName>('pending');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [kyc, setKyc] = useState<Kyc | null>(null);
  const [listing, setListing] = useState<Listing | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');
  const status = previewState ?? state;

  useEffect(() => {
    if (previewState) return;

    let active = true;
    void (async () => {
      try {
        const supabase = createClient();
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();
        if (authError || !user) {
          router.replace('/login?next=/host/status');
          return;
        }

        const [profileResult, kycResult, listingResult] = await Promise.all([
          supabase
            .from('profiles')
            .select('full_name,phone,role')
            .eq('id', user.id)
            .maybeSingle(),
          supabase
            .from('kyc_requests')
            .select('status,reject_reason,document_path,ownership_proof_path')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle(),
          supabase
            .from('listings')
            .select('id,title,status,reject_reason')
            .eq('host_id', user.id)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle(),
        ]);

        if (!active) return;
        if (profileResult.error) throw profileResult.error;
        if (kycResult.error) throw kycResult.error;
        if (listingResult.error) throw listingResult.error;

        const kycData = (kycResult.data ?? null) as Kyc | null;
        const listingData = (listingResult.data ?? null) as Listing | null;
        setProfile((profileResult.data ?? null) as Profile | null);
        setKyc(kycData);
        setListing(listingData);
        setState(
          kycData?.status === 'rejected' || listingData?.status === 'rejected'
            ? 'rejected'
            : kycData?.status === 'approved' && listingData?.status === 'live'
              ? 'approved'
              : 'pending',
        );
      } catch (caught) {
        if (active) {
          setError(caught instanceof Error ? caught.message : 'Unable to load status.');
        }
      } finally {
        if (active) setLoaded(true);
      }
    })();

    return () => {
      active = false;
    };
  }, [previewState, router]);

  const reasons = useMemo(() => {
    const items: { text: string; good: boolean }[] = [];
    if (kyc?.status === 'rejected') {
      items.push({ text: `ID Proof: ${kyc.reject_reason || 'Please upload a clear document.'}`, good: false });
    } else if (kyc?.ownership_proof_path) {
      items.push({ text: 'Ownership proof: OK', good: true });
    }
    if (listing?.status === 'rejected') {
      items.push({
        text: `Listing: ${listing.reject_reason || 'Please review and resubmit the listing.'}`,
        good: false,
      });
    }
    return items;
  }, [kyc, listing]);

  const go = (path: string) => router.push(path);
  const loading = !previewState && !loaded;

  return (
    <main className={styles.page}>
      <section className={styles.phone}>
        <header className={styles.header}>
          <button className={styles.back} onClick={() => go('/profile')} aria-label="Back to profile">
            <BackIcon />
          </button>
          <div className={styles.brand}>
            <Logo />
            <span>ParkEasy</span>
          </div>
        </header>
        <Stepper status={status} />
        <div className={styles.content}>
          <IdArt status={status} />
          {status === 'pending' && (
            <>
              <div className={styles.pills}>
                <Pill label="KYC" value="Pending" tone="amber" icon="◷" />
                <Pill label="Listing" value="Pending review" tone="amber" icon="◷" />
              </div>
              <h1>
                We are reviewing
                <br />
                your documents
                <br />
                and parking.
              </h1>
              <p className={styles.sub}>We will notify you.</p>
              <div className={styles.actions}>
                <button className={styles.primary} onClick={() => go('/host/onboarding/review')}>
                  View submitted details
                </button>
              </div>
            </>
          )}
          {status === 'approved' && (
            <>
              <div className={styles.pills}>
                <Pill label="KYC" value="Approved" tone="green" icon="✓" />
                <Pill label="Listing" value="Live" tone="green" icon="✓" />
              </div>
              <h1 className={styles.approvedTitle}>
                You are verified.
                <br />
                Your parking is live.
              </h1>
              <div className={`${styles.actions} ${styles.approvedActions}`}>
                <button className={styles.primary} onClick={() => go('/host/listings')}>
                  View my listing
                </button>
                <button className={styles.outline} onClick={() => go('/host/dashboard')}>
                  Go to dashboard
                </button>
              </div>
            </>
          )}
          {status === 'rejected' && (
            <>
              <div className={styles.pills}>
                <Pill label="KYC" value="Rejected" tone="red" icon="×" />
                <Pill label="Listing" value="On hold" tone="red" icon="Ⅱ" />
              </div>
              <h1 className={styles.rejectedTitle}>
                We could not verify
                <br />
                your documents
              </h1>
              <div className={styles.reasons}>
                {(reasons.length
                  ? reasons
                  : [
                      { text: 'ID Proof: not clear', good: false },
                      { text: 'Ownership proof: OK', good: true },
                    ]
                ).map((reason, i) => (
                  <p key={i}>
                    <i className={reason.good ? styles.good : styles.no}>
                      {reason.good ? '✓' : '×'}
                    </i>
                    {reason.text}
                  </p>
                ))}
              </div>
              <div className={`${styles.actions} ${styles.rejectedActions}`}>
                <button className={styles.primary} onClick={() => go('/host/onboarding/kyc')}>
                  Resubmit documents
                </button>
                <button className={styles.outline} onClick={() => go('/help')}>
                  Contact support
                </button>
              </div>
            </>
          )}
          {loading && <div className={styles.loading}>Loading your status…</div>}
          {error && !previewState && <p className={styles.error}>{error}</p>}
          {profile?.full_name && (
            <span className={styles.sr}>Signed in as {profile.full_name}</span>
          )}
          {listing?.title && <span className={styles.sr}>Listing: {listing.title}</span>}
        </div>
        <div className={styles.waves} aria-hidden="true">
          <svg viewBox="0 0 795 130" preserveAspectRatio="none">
            <path
              d="M0 40C105 4 160 12 258 58s155 45 249 5 169-67 288-20v87H0Z"
              fill="#e2fbe9"
            />
            <path
              d="M0 70c103-35 161-24 260 21s153 37 247 2 172-56 288-12v49H0Z"
              fill="#c9f7d9"
            />
            <path
              d="M0 93c105-29 166-16 257 20s164 26 257-4 166-36 281-5v38H0Z"
              fill="#a9f0c5"
              opacity=".8"
            />
          </svg>
        </div>
      </section>
    </main>
  );
}
