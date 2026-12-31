"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./HostEarnings.module.css";
import { createClient } from "@/lib/supabase/client";

type BookingRow = {
  id: string;
  starts_at: string;
  ends_at: string;
  gross: number;
  commission: number;
  share: number;
};

type PayoutRow = {
  id: string;
  paid_at: string | null;
  created_at: string;
  amount: number;
  status: string;
  reference: string | null;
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
function BagIcon({ size = 32 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="#0f8a4b" aria-hidden="true">
      <path d="M6 8h12l1 13H5L6 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="#0f8a4b" strokeWidth="2" />
      <text x="12" y="17" textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff" fontFamily="sans-serif">₹</text>
    </svg>
  );
}
function CalendarIcon({ size = 32 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="#0f8a4b" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="2.5" />
      <path d="M8 3v4M16 3v4M3 10h18" />
      <circle cx="8" cy="14" r="1" fill="#0f8a4b" stroke="none" />
      <circle cx="12" cy="14" r="1" fill="#0f8a4b" stroke="none" />
      <circle cx="16" cy="14" r="1" fill="#0f8a4b" stroke="none" />
    </svg>
  );
}
function WalletIcon({ size = 32 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="#0f8a4b" aria-hidden="true">
      <path d="M3.5 7.5A2.5 2.5 0 0 1 6 5h11.5A2.5 2.5 0 0 1 20 7.5V8H3.5V7.5Z" />
      <rect x="3.5" y="8" width="17" height="11.5" rx="2.5" />
      <rect x="14.5" y="11.2" width="7" height="5.2" rx="2.4" fill="#fff" />
      <circle cx="17.4" cy="13.8" r="1.2" fill="#0f8a4b" />
    </svg>
  );
}
function GrowthIcon({ size = 32 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="#0f8a4b" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 18 9 13l3.5 3.5L20 8" />
      <path d="M15 8h5v5" />
    </svg>
  );
}
function ListIcon({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="#103b5d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="2.5" />
      <path d="M8 3v4M16 3v4M3 10h18M8 14h8M8 17.5h5" />
    </svg>
  );
}
function CardIcon({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="#103b5d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2.5" y="5" width="19" height="14" rx="3" />
      <path d="M2.5 10h19" />
      <circle cx="7" cy="15" r="1.2" fill="#103b5d" stroke="none" />
    </svg>
  );
}

function fmtINR(n: number) {
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

function fmtDateShort(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

function fmtDateTimeParts(startIso: string, endIso: string) {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const d = start.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    timeZone: "Asia/Kolkata",
  });
  const t = (dt: Date) =>
    dt.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    });
  return { date: d, time: `${t(start)} – ${t(end)}` };
}

export default function HostEarnings() {
  const router = useRouter();
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [thisMonth, setThisMonth] = useState(0);
  const [pendingPayout, setPendingPayout] = useState(0);
  const [availableBalance, setAvailableBalance] = useState(0);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [payouts, setPayouts] = useState<PayoutRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const supabase = createClient();
        const { data: auth } = await supabase.auth.getUser();
        if (!auth?.user) {
          router.replace("/login?next=/host/earnings");
          return;
        }
        const hostId = auth.user.id;

        const { data: hostListings } = await supabase
          .from("listings")
          .select("id")
          .eq("host_id", hostId);
        const listingIds = (hostListings ?? []).map((l: any) => l.id);

        let rows: any[] = [];
        if (listingIds.length) {
          try {
            const { data, error } = await supabase
              .from("bookings")
              .select("id,starts_at,ends_at,total_paise,status")
              .in("listing_id", listingIds)
              .in("status", ["confirmed", "checked_in", "completed"])
              .order("starts_at", { ascending: false });
            if (!error && data) rows = data;
          } catch {
            // table missing
          }
        }

        let payoutRows: any[] = [];
        try {
          const { data, error } = await supabase
            .from("payouts")
            .select("id,amount_paise,status,reference,paid_at,created_at")
            .eq("host_id", hostId)
            .order("created_at", { ascending: false });
          if (!error && data) payoutRows = data;
        } catch {
          // table missing
        }

        if (!active) return;

        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        let totalShare = 0;
        let monthShare = 0;
        const mappedBookings: BookingRow[] = [];

        for (const r of rows) {
          const gross = (Number(r.total_paise) || 0) / 100;
          const commission = gross * 0.1;
          const share = gross - commission;
          totalShare += share;
          const st = new Date(r.starts_at);
          if (st >= startOfMonth) monthShare += share;
          mappedBookings.push({
            id: r.id,
            starts_at: r.starts_at,
            ends_at: r.ends_at,
            gross,
            commission,
            share,
          });
        }

        const paidSum = payoutRows
          .filter((p: any) => String(p.status).toLowerCase() === "paid")
          .reduce((acc: number, p: any) => acc + (Number(p.amount_paise) || 0) / 100, 0);

        const pendingSum = payoutRows
          .filter((p: any) => String(p.status).toLowerCase() !== "paid")
          .reduce((acc: number, p: any) => acc + (Number(p.amount_paise) || 0) / 100, 0);

        setTotalEarnings(totalShare);
        setThisMonth(monthShare);
        setPendingPayout(pendingSum);
        setAvailableBalance(Math.max(0, totalShare - paidSum));
        setBookings(mappedBookings.slice(0, 8));
        setPayouts(
          payoutRows.map((p: any) => ({
            id: p.id,
            paid_at: p.paid_at,
            created_at: p.created_at,
            amount: (Number(p.amount_paise) || 0) / 100,
            status: String(p.status || "pending").toLowerCase(),
            reference: p.reference || null,
          }))
        );
      } catch {
        // ignore
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => { active = false; };
  }, [router]);

  return (
    <main className={styles.stage}>
      <section className={styles.phone} aria-label="ParkEasy earnings and payouts">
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

        <h1 className={styles.heading}>Earnings and payouts</h1>

        <div className={styles.stats}>
          <div className={styles.statCard}>
            <div className={styles.statIcon}><BagIcon size={32} /></div>
            <div className={styles.statMeta}>
              <small>Total Earnings</small>
              <b>{fmtINR(totalEarnings)}</b>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}><CalendarIcon size={32} /></div>
            <div className={styles.statMeta}>
              <small>This Month</small>
              <b>{fmtINR(thisMonth)}</b>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}><WalletIcon size={32} /></div>
            <div className={styles.statMeta}>
              <small>Pending Payout</small>
              <b>{fmtINR(pendingPayout)}</b>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}><GrowthIcon size={32} /></div>
            <div className={styles.statMeta}>
              <small>Available Balance</small>
              <b>{fmtINR(availableBalance)}</b>
            </div>
          </div>
        </div>

        <div className={styles.contentArea}>
          <div className={styles.sectionHead}>
            <ListIcon size={28} />
            <span>Your Bookings</span>
          </div>

          <div className={styles.tableCard}>
            <div className={styles.tableHead}>
              <span>Date &amp; Time</span>
              <span>Gross</span>
              <span>Commission</span>
              <span>Your Share</span>
            </div>
            {loading ? (
              <div className={styles.tableRow}>
                <span className={styles.dateCell}><small>Loading…</small></span>
                <span>—</span><span>—</span><span>—</span>
              </div>
            ) : bookings.length === 0 ? (
              <div className={styles.tableRow}>
                <span className={styles.dateCell}>No completed bookings yet</span>
                <span>₹0</span><span>₹0</span><span>₹0</span>
              </div>
            ) : (
              bookings.map((b) => {
                const { date, time } = fmtDateTimeParts(b.starts_at, b.ends_at);
                return (
                  <div className={styles.tableRow} key={b.id}>
                    <span className={styles.dateCell}>
                      {date}
                      <small>{time}</small>
                    </span>
                    <span>{fmtINR(b.gross)}</span>
                    <span>{fmtINR(b.commission)}</span>
                    <span>{fmtINR(b.share)}</span>
                  </div>
                );
              })
            )}
          </div>

          <div className={styles.sectionHead}>
            <CardIcon size={28} />
            <span>Payouts</span>
          </div>

          <div className={styles.payoutCard}>
            {loading ? (
              <div className={styles.payoutRow}>
                <span className={styles.payoutDate}>Loading payouts…</span>
              </div>
            ) : payouts.length === 0 ? (
              <div className={styles.payoutRow}>
                <span className={styles.payoutDate}>No payouts recorded yet</span>
              </div>
            ) : (
              payouts.map((p) => (
                <div className={styles.payoutRow} key={p.id}>
                  <span className={styles.payoutDate}>
                    {fmtDateShort(p.paid_at || p.created_at)}
                  </span>
                  <span className={styles.payoutAmt}>{fmtINR(p.amount)}</span>
                  <div className={styles.payoutRight}>
                    <span className={`${styles.statusPill} ${p.status === "paid" ? styles.paid : styles.pending}`}>
                      {p.status === "paid" ? "Paid" : "Pending"}
                    </span>
                    {p.reference && <span className={styles.refText}>Ref: {p.reference}</span>}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className={styles.waves} aria-hidden="true"><span /><span /><span /></div>
      </section>
    </main>
  );
}