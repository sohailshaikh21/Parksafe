"use client";

import { useRouter } from "next/navigation";
import styles from "./AdminShell.module.css";
import { useAdminShell } from "./AdminShell";

export default function AdminTopbar({ title }: { title: string }) {
  const router = useRouter();
  const { openMenu } = useAdminShell();

  return (
    <header className={styles.topbar}>
      <button
        className={styles.hamburger}
        type="button"
        aria-label="Open menu"
        onClick={openMenu}
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>

      <h1 className={styles.pageTitle}>{title}</h1>

      <div className={styles.topActions}>
        <button
          className={styles.iconBtn}
          type="button"
          aria-label="Notifications"
          onClick={() => router.push("/notifications")}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
          </svg>
          <span className={styles.notifDot} />
        </button>

        <button className={styles.adminPill} type="button">
          <span className={styles.avatar}>A</span>
          <span className={styles.adminLabel}>Admin</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>
    </header>
  );
}