"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./BookingRequests.module.css";
import { createClient } from "@/lib/supabase/client";

type RequestItem = {
  id: string;
  driverName: string;
  vehicleLabel: string;
  dateLabel: string;
  amount: number;
  expiresAt: number;
};

const VEHICLE_LABELS: Record<string, string> = {
  bike: "Bike",
  small_car: "Small car",
  suv: "SUV",
};

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 12H5m7 7-7-7 7-7" />
    </svg>
  );
}
function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
    </svg>
  );
}
function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" width="42" height="42" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="8" r="4.6" />
      <path d="M4 21c0-4.5 3.6-7.2 8-7.2s8 2.7 8 7.2v.6H4V21Z" />
    </svg>
  );
}
function ClockIcon({ size = 26 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.2 2" />
    </svg>
  );
}
function CarIcon({ size = 24 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 11 1.5-4h11L19 11l2 2v5h-2v-2H5v2H3v-5l2-2Zm1.5 0h11" />
      <circle cx="7" cy="17" r="1.5" />
      <circle cx="17" cy="17" r="1.5" />
    </svg>
  );
}
function RupeeIcon({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 4h12M6 9h12M8 4c6 0 8 2 8 5s-2 5-8 5l9 6" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12 4.5 4.5L19 6.5" />
    </svg>
  );
}
function CrossIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function formatISTDateTime(startIso: string, endIso: string) {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const dateStr = start.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
  const fmtTime = (d: Date) =>
    d.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    });
  return `${dateStr} • ${fmtTime(start)} – ${fmtTime(end)}`;
}

function countdownLabel(expiresAt: number, now: number) {
  if (!now) return "30:00 min";
  const diff = Math.max(0, expiresAt - now);
  const totalSeconds = Math.floor(diff / 1000);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")} min`;
}

export default function BookingRequests() {
  const router = useRouter();
  const [items, setItems] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [now, setNow] = useState<number>(0);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data: auth } = await supabase.auth.getUser();
      if (!auth?.user) {
        router.replace("/login?next=/host/requests");
        return;
      }
      const hostId = auth.user.id;

      const { data: hostListings } = await supabase
        .from("listings")
        .select("id")
        .eq("host_id", hostId);
      const listingIds = (hostListings ?? []).map((l: any) => l.id);
      if (!listingIds.length) {
        setItems([]);
        return;
      }

      const { data: rows, error } = await supabase
        .from("bookings")
        .select("id,driver_id,listing_id,vehicle_type,starts_at,ends_at,total_paise,status,created_at")
        .in("listing_id", listingIds)
        .eq("status", "requested")
        .order("created_at", { ascending: false });

      if (error || !rows) {
        setItems([]);
        return;
      }

      const driverIds = Array.from(new Set(rows.map((r: any) => r.driver_id).filter(Boolean)));
      const driverMap: Record<string, string> = {};
      if (driverIds.length) {
        const { data: profs } = await supabase
          .from("profiles")
          .select("id,full_name")
          .in("id", driverIds);
        for (const p of profs ?? []) {
          driverMap[(p as any).id] = (p as any).full_name || "Driver";
        }
      }

      const mapped: RequestItem[] = rows.map((r: any) => {
        const createdMs = new Date(r.created_at).getTime();
        const expires = createdMs + 30 * 60 * 1000;
        return {
          id: r.id,
          driverName: driverMap[r.driver_id] || "Driver",
          vehicleLabel: VEHICLE_LABELS[String(r.vehicle_type || "").toLowerCase()] || "Vehicle",
          dateLabel: formatISTDateTime(r.starts_at, r.ends_at),
          amount: (Number(r.total_paise) || 0) / 100,
          expiresAt: expires,
        };
      });
      setItems(mapped);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleDecision(id: string, action: "accept" | "reject") {
    if (action === "reject") {
      const ok = window.confirm("Reject this booking request? The driver will be refunded.");
      if (!ok) return;
    }
    setBusyId(id);
    try {
      const supabase = createClient();
      const { data: auth } = await supabase.auth.getUser();
      if (!auth?.user) {
        router.replace("/login?next=/host/requests");
        return;
      }
      const nextStatus = action === "accept" ? "confirmed" : "cancelled";
      const { error } = await supabase
        .from("bookings")
        .update({
          status: nextStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id);
      if (error) throw error;
      setItems((old) => old.filter((x) => x.id !== id));
    } catch (e) {
      window.alert(e instanceof Error ? e.message : "Could not update the request.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className={styles.stage}>
      <section className={styles.phone} aria-label="ParkEasy booking requests">
        <header className={styles.header}>
          <button className={styles.iconButton} aria-label="Back" onClick={() => router.back()}>
            <BackIcon />
          </button>
          <div className={styles.brand}>
            <span className={styles.pinLogo}><b>P</b></span>
            <span>ParkEasy</span>
          </div>
          <button className={styles.iconButton} aria-label="Notifications" onClick={() => router.push("/notifications")}>
            <BellIcon />
          </button>
        </header>

        <h1 className={styles.heading}>Booking requests</h1>

        <div className={styles.listArea}>
          {loading ? (
            <div className={styles.emptyBox}>
              <strong>Loading requests…</strong>
            </div>
          ) : items.length === 0 ? (
            <div className={styles.emptyBox}>
              <strong>No booking requests</strong>
              When drivers request your parking spaces, their requests will appear here.
            </div>
          ) : (
            items.map((item) => (
              <article className={styles.requestCard} key={item.id}>
                <div className={styles.timerBox}>
                  <div className={styles.timerTitle}>
                    <ClockIcon size={28} />
                    <span>Respond within {countdownLabel(item.expiresAt, now)}</span>
                  </div>
                  <div className={styles.timerSub}>
                    If you do not respond, the booking is cancelled and the driver is refunded.
                  </div>
                </div>

                <div className={styles.driverRow}>
                  <div className={styles.driverAvatar}><UserIcon /></div>
                  <div className={styles.driverName}>{item.driverName}</div>
                </div>

                <div className={styles.metaList}>
                  <div className={styles.metaRow}>
                    <CarIcon size={24} />
                    <span>{item.vehicleLabel}</span>
                  </div>
                  <div className={styles.metaRow}>
                    <ClockIcon size={24} />
                    <span>{item.dateLabel}</span>
                  </div>
                  <div className={styles.metaRow}>
                    <RupeeIcon size={22} />
                    <span>₹{Math.round(item.amount).toLocaleString("en-IN")}</span>
                  </div>
                </div>

                <div className={styles.actions}>
                  <button
                    className={styles.acceptBtn}
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => void handleDecision(item.id, "accept")}
                  >
                    <CheckIcon /> Accept
                  </button>
                  <button
                    className={styles.rejectBtn}
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => void handleDecision(item.id, "reject")}
                  >
                    <CrossIcon /> Reject
                  </button>
                </div>
              </article>
            ))
          )}
        </div>

        <div className={styles.waves} aria-hidden="true"><span /><span /><span /></div>
      </section>
    </main>
  );
}