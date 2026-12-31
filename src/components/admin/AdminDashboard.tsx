"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import styles from "./AdminDashboard.module.css";

type KycRow = {
  id: string;
  userName: string;
  docType: string;
  submittedAt: string;
};

type ComplaintRow = {
  id: string;
  userName: string;
  issue: string;
  reportedAt: string;
};

function UsersStatIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="9" cy="8" r="3.6" />
      <circle cx="17" cy="9" r="2.8" />
      <path d="M3 19c0-3.4 2.8-5.5 6-5.5s6 2.1 6 5.5v1H3v-1Z" />
    </svg>
  );
}
function BookingsStatIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 11 1.5-4h11L19 11l2 2v5h-2v-2H5v2H3v-5l2-2Zm1.5 0h11" />
      <circle cx="7" cy="17" r="1.5" />
      <circle cx="17" cy="17" r="1.5" />
    </svg>
  );
}
function RevenueStatIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 4h12M6 9h12M8 4c6 0 8 2 8 5s-2 5-8 5l9 6" />
    </svg>
  );
}
function HostsStatIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="10" cy="9" r="3.4" />
      <path d="M3 20c0-3.5 3-5.8 7-5.8 1.6 0 3 .4 4.2 1.2" />
      <path d="m18 9 1.4 2.7 3 .4-2.2 2 .5 2.9L18 15.6 15.3 17l.5-2.9-2.2-2 3-.4L18 9Z" />
    </svg>
  );
}
function TrendIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 17l6-6 4 4 8-8" />
      <path d="M15 7h6v6" />
    </svg>
  );
}
function ClockCircleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.2 2" />
    </svg>
  );
}
function AlertCircleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5M12 16h.01" />
    </svg>
  );
}
function UpArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 4l8 10h-5v6h-6v-6H4L12 4Z" />
    </svg>
  );
}

function fmtINR(n: number) {
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

function fmtDateIST(iso: string) {
  const d = new Date(iso);
  const date = d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
  const time = d.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });
  return `${date}, ${time}`;
}

function fmtYAxis(v: number) {
  if (v >= 100000) {
    const l = v / 100000;
    return `₹${Number.isInteger(l) ? l : l.toFixed(1)}L`;
  }
  if (v >= 1000) {
    const k = v / 1000;
    return `₹${Number.isInteger(k) ? k : k.toFixed(1)}k`;
  }
  return "₹0";
}

function pctDelta(curr: number, prev: number) {
  if (prev === 0) return curr > 0 ? 100 : 0;
  return Math.round(((curr - prev) / prev) * 100);
}

function RevenueChart({ values }: { values: number[] }) {
  const width = 900;
  const height = 260;
  const pad = { l: 70, r: 20, t: 20, b: 36 };

  const safe = values.length === 7 ? values : [0, 0, 0, 0, 0, 0, 0];
  const maxData = Math.max(...safe, 0);
  const maxVal = maxData > 0 ? maxData * 1.1 : 200000;
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;
  const stepX = innerW / 6;

  const points = safe.map((v, i) => ({
    x: pad.l + stepX * i,
    y: pad.t + innerH - (v / maxVal) * innerH,
  }));

  const pathLine = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const baseY = pad.t + innerH;
  const areaPath =
    points.length > 0
      ? `${pathLine} L ${points[points.length - 1].x.toFixed(1)} ${baseY} L ${points[0].x.toFixed(1)} ${baseY} Z`
      : "";

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const yTicks = [0, maxVal / 2, maxVal];

  return (
    <div className={styles.chartWrap}>
      <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
        <defs>
          <linearGradient id="revArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#18c46e" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#18c46e" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {yTicks.map((t, i) => {
          const y = pad.t + innerH - (t / maxVal) * innerH;
          return (
            <g key={i}>
              <line x1={pad.l} x2={width - pad.r} y1={y} y2={y} stroke="#e3ebe6" strokeWidth="1.4" />
              <text x={pad.l - 12} y={y + 5} textAnchor="end" fontSize="18" fontWeight="700" fill="#103b5d">
                {fmtYAxis(t)}
              </text>
            </g>
          );
        })}

        {points.length > 0 && <path d={areaPath} fill="url(#revArea)" />}
        {points.length > 0 && (
          <path d={pathLine} fill="none" stroke="#0fa65c" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        )}
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="9" fill="#0fa65c" stroke="#ffffff" strokeWidth="3" />
        ))}

        {days.map((d, i) => (
          <text key={d} x={pad.l + stepX * i} y={height - 6} textAnchor="middle" fontSize="18" fontWeight="700" fill="#294b68">
            {d}
          </text>
        ))}
      </svg>
    </div>
  );
}

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [totalUsers, setTotalUsers] = useState(0);
  const [usersDelta, setUsersDelta] = useState(0);
  const [totalBookings, setTotalBookings] = useState(0);
  const [bookingsDelta, setBookingsDelta] = useState(0);
  const [revenue, setRevenue] = useState(0);
  const [revenueDelta, setRevenueDelta] = useState(0);
  const [activeHosts, setActiveHosts] = useState(0);
  const [hostsDelta, setHostsDelta] = useState(0);
  const [chartData, setChartData] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);
  const [pendingKycCount, setPendingKycCount] = useState(0);
  const [kycRows, setKycRows] = useState<KycRow[]>([]);
  const [complaintsCount, setComplaintsCount] = useState(0);
  const [complaintRows, setComplaintRows] = useState<ComplaintRow[]>([]);

  useEffect(() => {
    let active = true;

    async function load() {
      const supabase = createClient();

      // Reference timestamps for "this month" vs "last month"
      const now = new Date();
      const startThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const startLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

      // ============ PROFILES: total users, active hosts, deltas ============
      try {
        const { data: profs, error } = await supabase
          .from("profiles")
          .select("id,role,created_at");
        if (!error && profs) {
          const total = profs.length;
          let thisMonthUsers = 0;
          let lastMonthUsers = 0;
          let hosts = 0;
          let thisMonthHosts = 0;
          let lastMonthHosts = 0;

          for (const p of profs as any[]) {
            const created = p.created_at ? new Date(p.created_at) : null;
            if (created) {
              if (created >= startThisMonth) thisMonthUsers++;
              else if (created >= startLastMonth && created < startThisMonth) lastMonthUsers++;
            }
            if (p.role === "host") {
              hosts++;
              if (created) {
                if (created >= startThisMonth) thisMonthHosts++;
                else if (created >= startLastMonth && created < startThisMonth) lastMonthHosts++;
              }
            }
          }

          if (active) {
            setTotalUsers(total);
            setActiveHosts(hosts);
            setUsersDelta(pctDelta(thisMonthUsers, lastMonthUsers));
            setHostsDelta(pctDelta(thisMonthHosts, lastMonthHosts));
          }
        }
      } catch { /* ignore */ }

      // ============ BOOKINGS: count, revenue, deltas, chart ============
      try {
        const { data: rows, error } = await supabase
          .from("bookings")
          .select("id,total_paise,starts_at,status");
        if (!error && rows) {
          const validStatuses = new Set(["confirmed", "checked_in", "completed"]);
          const today = new Date();
          const startDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
          const weekStart = new Date(startDay);
          weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));

          let bookingsCount = 0;
          let rev = 0;
          let bookingsThisMonth = 0;
          let bookingsLastMonth = 0;
          let revThisMonth = 0;
          let revLastMonth = 0;
          const buckets = [0, 0, 0, 0, 0, 0, 0];

          for (const r of rows as any[]) {
            const st = String(r.status || "");
            if (st === "cancelled" || st === "expired" || st === "requested" || st === "held") continue;

            bookingsCount++;
            const amt = (Number(r.total_paise) || 0) / 100;
            const start = r.starts_at ? new Date(r.starts_at) : null;

            if (validStatuses.has(st)) rev += amt;

            if (start) {
              if (start >= startThisMonth) {
                bookingsThisMonth++;
                if (validStatuses.has(st)) revThisMonth += amt;
              } else if (start >= startLastMonth && start < startThisMonth) {
                bookingsLastMonth++;
                if (validStatuses.has(st)) revLastMonth += amt;
              }

              if (start >= weekStart) {
                const idx = Math.floor((start.getTime() - weekStart.getTime()) / 86400000);
                if (idx >= 0 && idx < 7) buckets[idx] += amt;
              }
            }
          }

          if (active) {
            setTotalBookings(bookingsCount);
            setRevenue(rev);
            setChartData(buckets);
            setBookingsDelta(pctDelta(bookingsThisMonth, bookingsLastMonth));
            setRevenueDelta(pctDelta(revThisMonth, revLastMonth));
          }
        }
      } catch { /* bookings table may not exist */ }

      // ============ PENDING KYC ============
      try {
        const { data: kyc, error } = await supabase
          .from("kyc_requests")
          .select("id,user_id,id_proof_type,document_path,ownership_proof_path,created_at")
          .eq("status", "pending")
          .order("created_at", { ascending: false });
        if (!error && kyc) {
          if (active) setPendingKycCount(kyc.length);

          const userIds = Array.from(new Set(kyc.map((k: any) => k.user_id).filter(Boolean)));
          const nameMap: Record<string, string> = {};
          if (userIds.length) {
            const { data: profs } = await supabase
              .from("profiles")
              .select("id,full_name")
              .in("id", userIds);
            for (const p of profs ?? []) {
              nameMap[(p as any).id] = (p as any).full_name || "Host";
            }
          }

          const mapped: KycRow[] = kyc.slice(0, 3).map((k: any) => {
            const hasId = Boolean(k.document_path);
            const hasOwn = Boolean(k.ownership_proof_path);
            let docType = k.id_proof_type || "ID Proof";
            if (hasId && hasOwn) docType = `${k.id_proof_type || "ID Proof"} + Ownership`;
            else if (hasOwn && !hasId) docType = "Ownership Proof";
            else if (hasId) docType = k.id_proof_type || "ID Proof";
            return {
              id: k.id,
              userName: nameMap[k.user_id] || "Host",
              docType,
              submittedAt: fmtDateIST(k.created_at),
            };
          });
          if (active) setKycRows(mapped);
        }
      } catch { /* ignore */ }

      // ============ COMPLAINTS ============
      try {
        const { data: comp, error } = await supabase
          .from("complaints")
          .select("id,user_id,issue,created_at,status")
          .in("status", ["open", "pending"])
          .order("created_at", { ascending: false });
        if (!error && comp) {
          if (active) setComplaintsCount(comp.length);
          const userIds = Array.from(new Set(comp.map((c: any) => c.user_id).filter(Boolean)));
          const nameMap: Record<string, string> = {};
          if (userIds.length) {
            const { data: profs } = await supabase
              .from("profiles")
              .select("id,full_name")
              .in("id", userIds);
            for (const p of profs ?? []) {
              nameMap[(p as any).id] = (p as any).full_name || "User";
            }
          }
          const mapped: ComplaintRow[] = comp.slice(0, 3).map((c: any) => ({
            id: c.id,
            userName: nameMap[c.user_id] || "User",
            issue: c.issue || "Complaint",
            reportedAt: fmtDateIST(c.created_at),
          }));
          if (active) setComplaintRows(mapped);
        }
      } catch { /* ignore */ }

      if (active) setLoading(false);
    }

    void load();
    return () => { active = false; };
  }, []);

  const statData = useMemo(
    () => [
      {
        label: "Total Users",
        value: totalUsers.toLocaleString("en-IN"),
        delta: usersDelta,
        icon: <UsersStatIcon />,
      },
      {
        label: "Total Bookings",
        value: totalBookings.toLocaleString("en-IN"),
        delta: bookingsDelta,
        icon: <BookingsStatIcon />,
      },
      {
        label: "Revenue",
        value: fmtINR(revenue),
        delta: revenueDelta,
        icon: <RevenueStatIcon />,
      },
      {
        label: "Active Hosts",
        value: activeHosts.toLocaleString("en-IN"),
        delta: hostsDelta,
        icon: <HostsStatIcon />,
      },
    ],
    [totalUsers, totalBookings, revenue, activeHosts, usersDelta, bookingsDelta, revenueDelta, hostsDelta]
  );

  return (
    <>
      <div className={styles.grid4}>
        {statData.map((s) => (
          <div key={s.label} className={styles.statCard}>
            <div className={styles.statIcon}>{s.icon}</div>
            <div className={styles.statBody}>
              <span className={styles.statLabel}>{s.label}</span>
              <span className={styles.statValue}>{loading ? "…" : s.value}</span>
              <span className={styles.statDelta}>
                <UpArrowIcon /> {loading ? "0" : s.delta}% vs last month
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.chartCard}>
        <div className={styles.chartHead}>
          <div className={styles.chartTitle}>
            <TrendIcon />
            <span>Revenue, last 7 days</span>
          </div>
          <select className={styles.select} defaultValue="7d">
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
          </select>
        </div>
        <RevenueChart values={chartData} />
      </div>

      <div className={styles.grid2}>
        <div className={styles.panel}>
          <div className={styles.panelHead}>
            <div className={styles.panelIcon}><ClockCircleIcon /></div>
            <div className={styles.panelTitle}>Pending KYC ({pendingKycCount})</div>
            <Link href="/admin/kyc" className={styles.viewAll}>
              View all →
            </Link>
          </div>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>User</th>
                <th>Document</th>
                <th>Submitted On</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={3} className={styles.emptyCell}>Loading…</td>
                </tr>
              ) : kycRows.length === 0 ? (
                <tr>
                  <td colSpan={3} className={styles.emptyCell}>No pending KYC requests</td>
                </tr>
              ) : (
                kycRows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.userName}</td>
                    <td>{r.docType}</td>
                    <td>{r.submittedAt}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelHead}>
            <div className={styles.panelIcon}><AlertCircleIcon /></div>
            <div className={styles.panelTitle}>Open complaints ({complaintsCount})</div>
            <Link href="/admin/complaints" className={styles.viewAll}>
              View all →
            </Link>
          </div>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>User</th>
                <th>Issue</th>
                <th>Reported On</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={3} className={styles.emptyCell}>Loading…</td>
                </tr>
              ) : complaintRows.length === 0 ? (
                <tr>
                  <td colSpan={3} className={styles.emptyCell}>No open complaints</td>
                </tr>
              ) : (
                complaintRows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.userName}</td>
                    <td>{r.issue}</td>
                    <td>{r.reportedAt}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}