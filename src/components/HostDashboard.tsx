"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./HostDashboard.module.css";
import { createClient } from "@/lib/supabase/client";

type StatValues = {
  today: number;
  month: number;
  total: number;
  pending: number;
};

type TodayBooking = {
  id: string;
  listingTitle: string;
  vehicleType: string;
  timeLabel: string;
  amount: number;
  photoUrl?: string;
};

const FALLBACK_PHOTO = "/images/parking-photo-1.png";

function formatINR(value: number) {
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 12H5m7 7-7-7 7-7" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" width="52" height="52" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="8" r="4.5" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7v1H4v-1Z" />
    </svg>
  );
}

function CalendarIcon({ size = 36 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="2.5" />
      <path d="M8 3v4M16 3v4M3 10h18" />
      <circle cx="8" cy="14" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="14" r="1" fill="currentColor" stroke="none" />
      <circle cx="16" cy="14" r="1" fill="currentColor" stroke="none" />
      <circle cx="8" cy="17.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="17.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function BarChartIcon({ size = 36 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <rect x="4" y="13" width="3.4" height="7" rx="1.2" />
      <rect x="10.3" y="9" width="3.4" height="11" rx="1.2" />
      <rect x="16.6" y="4" width="3.4" height="16" rx="1.2" />
    </svg>
  );
}

function WalletIcon({ size = 36 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18a2 2 0 0 1 2 2v10.5a2 2 0 0 1-2 2H6.5A2.5 2.5 0 0 1 4 17V7.5Z" />
      <path d="M16 10.5h6v5h-6a2.5 2.5 0 0 1 0-5Z" />
      <circle cx="18.2" cy="13" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ClockIcon({ size = 36 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.2 2" />
    </svg>
  );
}

function TrendIcon({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 17l6-6 4 4 8-8" />
      <path d="M15 7h6v6" />
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="40" height="40" fill="currentColor" aria-hidden="true">
      <path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3V10.5Z" />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M8 6h12M8 12h12M8 18h12" />
      <circle cx="4" cy="6" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="4" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="4" cy="18" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ScanIcon() {
  return (
    <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" />
      <path d="M4 12h16" />
    </svg>
  );
}

function CarIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 11 1.5-4h11L19 11l2 2v5h-2v-2H5v2H3v-5l2-2Zm1.5 0h11" />
      <circle cx="7" cy="17" r="1.5" />
      <circle cx="17" cy="17" r="1.5" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

function EarningsChart({ values }: { values: number[] }) {
  const width = 720;
  const height = 260;
  const pad = { l: 72, r: 16, t: 20, b: 40 };
  const maxVal = Math.max(2000, ...values, 1);
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;

  const stepX = innerW / 6;
  const points = values.map((v, i) => {
    const x = pad.l + stepX * i;
    const y = pad.t + innerH - (v / maxVal) * innerH;
    return { x, y };
  });

  const pathLine = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaPath =
    points.length > 0
      ? `${pathLine} L ${points[points.length - 1].x.toFixed(1)} ${pad.t + innerH} L ${points[0].x.toFixed(1)} ${pad.t + innerH} Z`
      : "";

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const yTicks = [0, 1000, 2000];

  return (
    <div className={styles.chartWrap}>
      <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
        <defs>
          <linearGradient id="earningsArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#16b96b" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#16b96b" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {yTicks.map((t, i) => {
          const y = pad.t + innerH - (t / maxVal) * innerH;
          const label = t === 0 ? "₹0" : `₹${t / 1000}k`;
          return (
            <g key={i}>
              <line x1={pad.l} x2={width - pad.r} y1={y} y2={y} stroke="#e3ebe6" strokeWidth="1.5" />
              <text x={pad.l - 14} y={y + 6} textAnchor="end" fontSize="22" fontWeight="700" fill="#103b5d">
                {label}
              </text>
            </g>
          );
        })}

        {points.length > 0 && <path d={areaPath} fill="url(#earningsArea)" />}
        {points.length > 0 && <path d={pathLine} fill="none" stroke="#0fa65c" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />}
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="9" fill="#0fa65c" stroke="#ffffff" strokeWidth="3" />
        ))}

        {days.map((d, i) => (
          <text key={d} x={pad.l + stepX * i} y={height - 6} textAnchor="middle" fontSize="22" fontWeight="700" fill="#294b68">
            {d}
          </text>
        ))}
      </svg>
    </div>
  );
}

export default function HostDashboard() {
  const router = useRouter();
  const [greetName, setGreetName] = useState("Host");
  const [stats, setStats] = useState<StatValues>({ today: 0, month: 0, total: 0, pending: 0 });
  const [requestsCount, setRequestsCount] = useState(0);
  const [bookings, setBookings] = useState<TodayBooking[]>([]);
  const [chart, setChart] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const supabase = createClient();
        const { data: auth, error: authErr } = await supabase.auth.getUser();
        if (authErr || !auth?.user) {
          router.replace("/login?next=/host/dashboard");
          return;
        }
        const user = auth.user;

        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", user.id)
          .maybeSingle();

        if (!active) return;
        const rawName = (profile?.full_name || user.user_metadata?.full_name || user.email || "Host") as string;
        const first = rawName.trim().split(/\s+/)[0];
        setGreetName(first || "Host");

        // pending review listings count
        const { count: pendingCount } = await supabase
          .from("listings")
          .select("id", { count: "exact", head: true })
          .eq("host_id", user.id)
          .eq("status", "pending_review");

        if (!active) return;
        setRequestsCount(pendingCount ?? 0);

        // Try to load bookings (tables may not exist yet — ignore errors)
        try {
          const { data: rows, error: bErr } = await supabase
            .from("bookings")
            .select("id,status,total_paise,starts_at,ends_at,listing_id,vehicle_type")
            .order("starts_at", { ascending: true })
            .limit(50);
          if (!bErr && rows) {
            // Filter host's own listings
            const listingIds = Array.from(new Set(rows.map((r: any) => r.listing_id).filter(Boolean)));
            let listingsById: Record<string, { title: string; photoUrl?: string }> = {};
            if (listingIds.length) {
              const { data: ls } = await supabase
                .from("listings")
                .select("id,title,address,host_id")
                .in("id", listingIds)
                .eq("host_id", user.id);
              if (ls) {
                const ids = ls.map((l: any) => l.id);
                let photos: Record<string, string> = {};
                if (ids.length) {
                  const { data: ph } = await supabase
                    .from("listing_photos")
                    .select("listing_id,photo_path")
                    .in("listing_id", ids)
                    .order("sort_order", { ascending: true });
                  for (const p of ph ?? []) {
                    if (!photos[(p as any).listing_id] && (p as any).photo_path) {
                      photos[(p as any).listing_id] = supabase.storage
                        .from("listing-photos")
                        .getPublicUrl((p as any).photo_path).data.publicUrl;
                    }
                  }
                }
                for (const l of ls) {
                  listingsById[(l as any).id] = {
                    title: (l as any).title || (l as any).address || "Parking",
                    photoUrl: photos[(l as any).id],
                  };
                }
              }
            }

            const hostRows = rows.filter((r: any) => listingsById[r.listing_id]);
            if (hostRows.length) {
              const now = new Date();
              const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
              const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
              const weekStart = new Date(startOfDay);
              weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));

              let today = 0, month = 0, total = 0, pending = 0;
              const weekBuckets = [0, 0, 0, 0, 0, 0, 0];

              for (const r of hostRows) {
                const amt = (Number((r as any).total_paise) || 0) / 100;
                const st = String((r as any).status || "");
                if (st === "cancelled" || st === "expired") continue;
                const start = new Date((r as any).starts_at);
                if (start >= startOfMonth) month += amt;
                if (start >= startOfDay) today += amt;
                if (start >= weekStart) {
                  const idx = Math.floor((start.getTime() - weekStart.getTime()) / (24 * 60 * 60 * 1000));
                  if (idx >= 0 && idx < 7) weekBuckets[idx] += amt;
                }
                if (st === "completed" || st === "checked_in" || st === "confirmed") total += amt;
                if (st !== "cancelled" && st !== "expired" && st !== "completed") pending += amt;
              }

              if (!active) return;
              setStats({ today, month, total, pending });
              setChart(weekBuckets);

              const todays: TodayBooking[] = hostRows
                .filter((r: any) => new Date((r as any).starts_at) >= startOfDay)
                .slice(0, 5)
                .map((r: any) => {
                  const start = new Date(r.starts_at);
                  const end = new Date(r.ends_at);
                  const fmt = (d: Date) =>
                    d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
                  const vmap: Record<string, string> = { bike: "Bike", small_car: "Small car", suv: "SUV" };
                  return {
                    id: r.id,
                    listingTitle: listingsById[r.listing_id]?.title || "Parking",
                    vehicleType: vmap[String(r.vehicle_type || "").toLowerCase()] || "Vehicle",
                    timeLabel: `${fmt(start)} – ${fmt(end)}`,
                    amount: (Number(r.total_paise) || 0) / 100,
                    photoUrl: listingsById[r.listing_id]?.photoUrl,
                  };
                });
              setBookings(todays);
            }
          }
        } catch {
          // bookings table missing or failed — ignore, keep zeros
        }
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Unable to load dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => { active = false; };
  }, [router]);

  return (
    <main className={styles.stage}>
      <section className={styles.phone} aria-label="ParkEasy host dashboard">
        <header className={styles.header}>
          <div className={styles.brand}>
            <span className={styles.pinLogo}><b>P</b></span>
            <span>ParkEasy</span>
          </div>
          <button className={styles.iconButton} aria-label="Notifications" onClick={() => router.push("/notifications")}>
            <BellIcon />
          </button>
        </header>

        <div className={styles.greetRow}>
          <div className={styles.avatar}><UserIcon /></div>
          <div className={styles.greetText}>Hello, {greetName}</div>
        </div>

        <div className={styles.stats}>
          <div className={styles.statCard}>
            <div className={styles.statIcon}><CalendarIcon size={40} /></div>
            <div className={styles.statMeta}>
              <small>Today</small>
              <b>{formatINR(stats.today)}</b>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}><BarChartIcon size={40} /></div>
            <div className={styles.statMeta}>
              <small>This month</small>
              <b>{formatINR(stats.month)}</b>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}><WalletIcon size={40} /></div>
            <div className={styles.statMeta}>
              <small>Total</small>
              <b>{formatINR(stats.total)}</b>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}><ClockIcon size={40} /></div>
            <div className={styles.statMeta}>
              <small>Pending payout</small>
              <b>{formatINR(stats.pending)}</b>
            </div>
          </div>
        </div>

        <div className={styles.chartCard}>
          <div className={styles.chartHead}>
            <div className={styles.chartTitle}>
              <TrendIcon size={32} />
              <span>Earnings, last 7 days</span>
            </div>
            <button className={styles.dropdown} type="button">
              Last 7 days <ChevronIcon />
            </button>
          </div>
          <EarningsChart values={chart} />
        </div>

        <div className={styles.sectionRow}>
          <div className={styles.sectionTitle}>
            <CalendarIcon size={36} />
            <span>Today&apos;s bookings</span>
          </div>
          <button className={styles.requestsLink} type="button" onClick={() => router.push("/host/requests")}>
            Booking requests ({requestsCount}) <ArrowRightIcon />
          </button>
        </div>

        {error && <p className={styles.error} role="alert">{error}</p>}

        <div className={styles.bookingsArea}>
          {loading ? (
            <div className={styles.emptyBookings}>Loading dashboard…</div>
          ) : bookings.length === 0 ? (
            <div className={styles.emptyBookings}>
              No bookings yet today. Once drivers book your spaces, their bookings will appear here.
            </div>
          ) : (
            bookings.map((b) => (
              <article key={b.id} className={styles.bookingCard}>
                <div className={styles.bookingThumb}>
                  <img src={b.photoUrl || FALLBACK_PHOTO} alt="" />
                </div>
                <div className={styles.bookingMeta}>
                  <div className={styles.bookingTitle}>{b.listingTitle}</div>
                  <div className={styles.bookingSub}>
                    <CarIcon />
                    <span>{b.vehicleType} • {b.timeLabel}</span>
                  </div>
                </div>
                <div className={styles.bookingPrice}>{formatINR(b.amount)}</div>
              </article>
            ))
          )}
        </div>

        <nav className={styles.bottomNav} aria-label="Host navigation">
          <button className={`${styles.navItem} ${styles.navActive}`} onClick={() => router.push("/host/dashboard")}>
            <HomeIcon />
            <small>Dashboard</small>
          </button>
          <button className={styles.navItem} onClick={() => router.push("/host/listings")}>
            <ListIcon />
            <small>Listings</small>
          </button>
          <button className={styles.navItem} onClick={() => router.push("/host/scan")}>
            <ScanIcon />
            <small>Scan</small>
          </button>
          <button className={styles.navItem} onClick={() => router.push("/host/earnings")}>
            <WalletIcon size={40} />
            <small>Earnings</small>
          </button>
        </nav>

        <div className={styles.waves} aria-hidden="true"><span /><span /><span /></div>
      </section>
    </main>
  );
}