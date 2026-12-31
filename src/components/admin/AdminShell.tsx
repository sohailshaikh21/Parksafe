"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import styles from "./AdminShell.module.css";

type ShellApi = { openMenu: () => void };
const ShellCtx = createContext<ShellApi>({ openMenu: () => {} });
export const useAdminShell = () => useContext(ShellCtx);

function DashboardIcon() {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 10.8 12 3.2l9 7.6V21h-6.2v-6H9.2v6H3V10.8Z" /></svg>;
}
function UsersIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="9" cy="8" r="3.6" />
      <circle cx="17" cy="9" r="2.8" />
      <path d="M3 19c0-3.4 2.8-5.5 6-5.5s6 2.1 6 5.5v1H3v-1Z" />
    </svg>
  );
}
function CarIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 11 1.5-4h11L19 11l2 2v5h-2v-2H5v2H3v-5l2-2Zm1.5 0h11" /><circle cx="7" cy="17" r="1.5" /><circle cx="17" cy="17" r="1.5" /></svg>;
}
function CalendarIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2.5" /><path d="M8 3v4M16 3v4M3 10h18" /></svg>;
}
function IdCardIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2.5" /><circle cx="8.5" cy="11.5" r="2.2" /><path d="M13 10h6M13 14h4" /></svg>;
}
function RefundIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3" /><path d="M20 12a8 8 0 0 1-14 5.3" /><path d="M18 4v4h-4M6 20v-4h4" /></svg>;
}
function PayoutIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="2.5" /><path d="M3 10h18" /><circle cx="7.5" cy="14.5" r="1.2" fill="currentColor" stroke="none" /></svg>;
}
function AlertIcon() {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 6v7" stroke="#0b4a2a" strokeWidth="2.4" strokeLinecap="round" /><circle cx="12" cy="16.6" r="1.4" fill="#0b4a2a" /></svg>;
}
function SensorIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" /><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14" /></svg>;
}
function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.6 1.6 0 0 0 1 1.5h.1a1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1h.2a2 2 0 1 1 0 4h-.2a1.6 1.6 0 0 0-1.5 1Z" />
    </svg>
  );
}
function LogoutIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" /><path d="M10 17l-5-5 5-5M15 12H5" /></svg>;
}

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pendingKyc, setPendingKyc] = useState(0);
  const [complaints, setComplaints] = useState(0);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const supabase = createClient();
        const { count } = await supabase
          .from("kyc_requests")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending");
        if (!active) return;
        setPendingKyc(count ?? 0);
      } catch { /* ignore */ }
      try {
        const supabase = createClient();
        const { count } = await supabase
          .from("complaints")
          .select("id", { count: "exact", head: true })
          .in("status", ["open", "pending"]);
        if (!active) return;
        setComplaints(count ?? 0);
      } catch { /* ignore */ }
    })();
    return () => { active = false; };
  }, [pathname]);

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: <DashboardIcon /> },
    { href: "/admin/users", label: "Users", icon: <UsersIcon /> },
    { href: "/admin/listings", label: "Listings", icon: <CarIcon /> },
    { href: "/admin/bookings", label: "Bookings", icon: <CalendarIcon /> },
    { href: "/admin/kyc", label: "KYC Queue", icon: <IdCardIcon />, badge: pendingKyc },
    { href: "/admin/refunds", label: "Refunds", icon: <RefundIcon /> },
    { href: "/admin/payouts", label: "Payouts", icon: <PayoutIcon /> },
    { href: "/admin/complaints", label: "Complaints", icon: <AlertIcon />, badge: complaints },
    { href: "/admin/sensors", label: "Sensors", icon: <SensorIcon /> },
    { href: "/admin/settings", label: "Settings", icon: <SettingsIcon /> },
  ];

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
  }

  return (
    <ShellCtx.Provider value={{ openMenu: () => setOpen(true) }}>
      <div className={styles.shell}>
        {open && <div className={styles.overlay} onClick={() => setOpen(false)} />}
        <aside className={`${styles.sidebar} ${open ? styles.open : ""}`}>
          <Link href="/admin" className={styles.brand} onClick={() => setOpen(false)}>
            <span className={styles.brandPin}><b>P</b></span>
            <span>ParkEasy</span>
          </Link>

          <nav className={styles.nav}>
            {navItems.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/admin" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${styles.navItem} ${active ? styles.navActive : ""}`}
                  onClick={() => setOpen(false)}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge && item.badge > 0 ? (
                    <span className={styles.badge}>{item.badge}</span>
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className={styles.divider} />
          <button
            className={`${styles.navItem} ${styles.logout}`}
            type="button"
            onClick={() => void handleLogout()}
          >
            <LogoutIcon />
            <span>Logout</span>
          </button>
        </aside>

        <div className={styles.main}>{children}</div>
      </div>
    </ShellCtx.Provider>
  );
}