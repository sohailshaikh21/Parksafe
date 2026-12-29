"use client";

import type { ReactNode } from "react";
import styles from "./Screen17.module.css";

type IconName =
  | "back"
  | "pin"
  | "phone"
  | "car"
  | "bike"
  | "smallcar"
  | "suv"
  | "rupee"
  | "calendar"
  | "clock"
  | "star"
  | "camera"
  | "user"
  | "shield"
  | "edit"
  | "check";

export function Screen17Icon({
  name,
  size = 27,
  className = "",
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.1,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true as const,
  };
  const paths: Record<IconName, ReactNode> = {
    back: (
      <>
        <path d="M19 12H5" />
        <path d="m12 19-7-7 7-7" />
      </>
    ),
    pin: (
      <>
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    phone: (
      <>
        <path d="M21 16.5v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 10.2 18a19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 1.5 3.2 2 2 0 0 1 3.5 1h3a2 2 0 0 1 2 1.7l.5 3a2 2 0 0 1-.6 1.7L6.5 9.3a16 16 0 0 0 6 6l1.9-1.9a2 2 0 0 1 1.7-.6l3 .5a2 2 0 0 1 1.9 3.2Z" />
      </>
    ),
    car: (
      <>
        <path d="m5 11 1.6-4.4A2.5 2.5 0 0 1 9 5h6a2.5 2.5 0 0 1 2.4 1.6L19 11" />
        <path d="M3 11h18v7H3z" />
        <path d="M6 18v2m12-2v2" />
        <circle cx="7" cy="15" r="1" />
        <circle cx="17" cy="15" r="1" />
      </>
    ),
    bike: (
      <>
        <circle cx="6" cy="17" r="3" />
        <circle cx="18" cy="17" r="3" />
        <path d="m6 17 4-7h4l4 7M10 10l-2-2H5m7 2 2-3h3" />
      </>
    ),
    smallcar: (
      <>
        <path d="m4 12 2-5h11l3 5v5H4z" />
        <path d="M3 12h18" />
        <circle cx="7" cy="17" r="1" />
        <circle cx="17" cy="17" r="1" />
      </>
    ),
    suv: (
      <>
        <path d="m3 12 2-5h12l4 5v5H3z" />
        <path d="M8 7v5m6-5v5M3 12h18" />
        <circle cx="7" cy="17" r="1" />
        <circle cx="17" cy="17" r="1" />
      </>
    ),
    rupee: (
      <>
        <path d="M5 5h14M5 9h14M7 5c6 0 8 2 8 5s-2 5-8 5l9 6" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M7 3v4m10-4v4M3 10h18" />
        <path d="M8 14h2m4 0h2m-8 3h2m4 0h2" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l4 2" />
      </>
    ),
    star: (
      <path
        d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z"
        fill="currentColor"
        stroke="none"
      />
    ),
    camera: (
      <>
        <path d="M4 7h3l2-2h6l2 2h3a2 2 0 0 1 2 2v9H2V9a2 2 0 0 1 2-2Z" />
        <circle cx="12" cy="13" r="3.2" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="7" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    shield: (
      <>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
        <path d="m8 12 2.5 2.5L16 9" />
      </>
    ),
    edit: (
      <>
        <path d="m15 5 4 4" />
        <path d="M4 20h4l11-11a2.8 2.8 0 0 0-4-4L4 16v4Z" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
  };

  return <svg {...common}>{paths[name]}</svg>;
}

function Brand() {
  return (
    <div className={styles.brand}>
      <svg className={styles.brandPin} viewBox="0 0 64 78" aria-hidden="true">
        <defs>
          <linearGradient id="screen17PinGradient" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#23d46c" />
            <stop offset="1" stopColor="#008342" />
          </linearGradient>
        </defs>
        <path
          d="M32 2C15 2 2 15 2 32c0 22 30 44 30 44s30-22 30-44C62 15 49 2 32 2Z"
          fill="url(#screen17PinGradient)"
          stroke="#0a9b51"
          strokeWidth="2"
        />
        <circle cx="32" cy="31" r="21" fill="#087c43" stroke="#69e18d" strokeWidth="4" />
        <text x="32" y="40" textAnchor="middle" fontSize="31" fontWeight="700" fill="white">
          P
        </text>
      </svg>
      <span>ParkEasy</span>
    </div>
  );
}

function Stepper({ active }: { active: 3 | 4 }) {
  const steps = ["Details", "KYC", "Parking", "Review"];

  return (
    <div
      className={styles.stepper}
      data-active={active}
      aria-label={`Step ${active} of 4`}
    >
      {steps.map((label, index) => {
        const number = index + 1;
        const isDone = number < active;
        const isCurrent = number === active;
        return (
          <div className={styles.step} key={label}>
            <div className={`${styles.stepDot} ${isDone || isCurrent ? styles.on : ""}`}>
              {isDone ? <Screen17Icon name="check" size={22} /> : number}
            </div>
            <span className={`${styles.stepLabel} ${isDone || isCurrent ? styles.onText : ""}`}>
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function Screen17Shell({
  activeStep,
  title,
  subtitle,
  onBack,
  children,
}: {
  activeStep: 3 | 4;
  title: string;
  subtitle: string;
  onBack: () => void;
  children: ReactNode;
}) {
  return (
    <main className={styles.screenWrap}>
      <section className={styles.phone} aria-label={`Host onboarding: ${title}`}>
        <div className={styles.viewport}>
          <div className={styles.formContent}>
            <header className={styles.topbar}>
              <button className={styles.back} type="button" aria-label="Back" onClick={onBack}>
                <Screen17Icon name="back" size={30} />
              </button>
              <Brand />
            </header>
            <Stepper active={activeStep} />
            <div className={styles.pageHeading}>
              <h1>{title}</h1>
              <p>{subtitle}</p>
            </div>
            {children}
          </div>
        </div>
        <svg
          className={styles.bottomWave}
          viewBox="0 0 560 60"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 18 Q85 0 170 25 T340 27 T560 12 V60 H0Z" fill="#d9f8e5" />
          <path d="M0 35 Q100 12 190 43 T370 42 T560 27 V60 H0Z" fill="#a9edc6" />
        </svg>
      </section>
    </main>
  );
}
