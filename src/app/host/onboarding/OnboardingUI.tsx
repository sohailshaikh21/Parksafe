"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import styles from "./Onboarding.module.css";

type IconName =
  | "back"
  | "previous"
  | "forward"
  | "user"
  | "phone"
  | "car"
  | "pin"
  | "id"
  | "home"
  | "check"
  | "camera"
  | "info";

export function Icon({
  name,
  className = "",
}: {
  name: IconName;
  className?: string;
}) {
  const common = {
    className,
    viewBox: "0 0 48 48",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 3,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  const paths: Record<IconName, ReactNode> = {
    back: <path d="M29 8 13 24l16 16M13 24h27" />,
    previous: <path d="M39 24H9m0 0 12-12M9 24l12 12" />,
    forward: <path d="M9 24h30m0 0L27 12m12 12L27 36" />,
    user: (
      <>
        <circle cx="24" cy="14" r="8" fill="currentColor" stroke="none" />
        <path
          d="M7 42v-4c0-7 7-12 17-12s17 5 17 12v4H7Z"
          fill="currentColor"
          stroke="none"
        />
      </>
    ),
    phone: (
      <path
        d="M11 5h7l5 10-5 5c2 5 6 9 11 11l5-5 10 5v7c0 3-2 5-5 5C22 43 5 26 5 9c0-2 3-4 6-4Z"
        fill="currentColor"
        stroke="none"
      />
    ),
    car: (
      <>
        <path
          d="m7 25 4-12c1-3 3-4 6-4h14c3 0 5 1 6 4l4 12 2 3v10h-5v-4H10v4H5V28l2-3Z"
          fill="currentColor"
          stroke="none"
        />
        <path d="m14 13-3 9h26l-3-9H14Z" fill="#fff" stroke="none" />
        <circle cx="13" cy="32" r="2" fill="#fff" stroke="none" />
        <circle cx="35" cy="32" r="2" fill="#fff" stroke="none" />
      </>
    ),
    pin: (
      <>
        <path
          d="M24 43S7 28 7 17a17 17 0 1 1 34 0c0 11-17 26-17 26Z"
          fill="currentColor"
          stroke="none"
        />
        <circle cx="24" cy="17" r="11" stroke="#fff" strokeWidth="2.5" />
        <text
          x="24"
          y="22"
          textAnchor="middle"
          fontSize="16"
          fontWeight="800"
          fill="#fff"
          stroke="none"
        >
          P
        </text>
      </>
    ),
    id: (
      <>
        <rect
          x="4"
          y="7"
          width="40"
          height="34"
          rx="4"
          fill="currentColor"
          stroke="none"
        />
        <circle cx="16" cy="19" r="5" fill="#fff" stroke="none" />
        <path
          d="M8 34c1-6 4-9 8-9s7 3 8 9"
          fill="#fff"
          stroke="none"
        />
        <path d="M29 16h10M29 23h10M29 30h8" stroke="#fff" />
      </>
    ),
    home: (
      <>
        <path
          d="M3 23 24 5l21 18-4 5-3-3v18H10V25l-3 3-4-5Z"
          fill="currentColor"
          stroke="none"
        />
        <path
          d="M31 12V4h7v16h-3v-8Z"
          fill="currentColor"
          stroke="none"
        />
        <path d="M20 43V29h8v14" fill="#fff" stroke="none" />
      </>
    ),
    check: <path d="m9 24 10 10 20-22" />,
    camera: (
      <>
        <path
          d="M5 15h9l4-5h12l4 5h9v25H5Z"
          fill="currentColor"
          stroke="none"
        />
        <circle cx="24" cy="27" r="8" fill="#fff" stroke="none" />
      </>
    ),
    info: (
      <>
        <circle cx="24" cy="24" r="19" />
        <path d="M24 21v12M24 15h.02" />
      </>
    ),
  };

  return <svg {...common}>{paths[name]}</svg>;
}

function Brand() {
  return (
    <div className={styles.brand}>
      <Image
        src="/images/park-easy-pin-logo.png"
        alt=""
        width={58}
        height={72}
        className={styles.brandPin}
      />
      <span>ParkEasy</span>
    </div>
  );
}

function Stepper({ active }: { active: number }) {
  return (
    <div className={styles.stepper} aria-label={`Step ${active} of 4`}>
      {["Details", "KYC", "Parking", "Review"].map((label, index) => {
        const stepNumber = index + 1;
        const isComplete = stepNumber < active;
        return (
          <div className={styles.stepWrap} key={label}>
            <div
              className={`${styles.step} ${
                isComplete ? styles.complete : ""
              } ${stepNumber === active ? styles.active : ""}`}
            >
              <span>
                {isComplete ? <Icon name="check" /> : stepNumber}
              </span>
              <b>{label}</b>
            </div>
            {index < 3 && (
              <i
                className={`${styles.line} ${
                  stepNumber < active ? styles.done : ""
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function OnboardingShell({
  activeStep,
  title,
  subtitle,
  onBack,
  children,
}: {
  activeStep: number;
  title: string;
  subtitle: string;
  onBack: () => void;
  children: ReactNode;
}) {
  return (
    <main className={styles.page}>
      <section
        className={styles.device}
        aria-label={`Host onboarding: ${title}`}
      >
        <div className={styles.content}>
          <header className={styles.topbar}>
            <button
              className={styles.back}
              type="button"
              aria-label="Back"
              onClick={onBack}
            >
              <Icon name="back" />
            </button>
            <Brand />
          </header>

          <Stepper active={activeStep} />

          <h1>{title}</h1>
          <p className={styles.subtitle}>{subtitle}</p>

          {children}
        </div>

        <div className={styles.bottomWave} aria-hidden="true" />
      </section>
    </main>
  );
}

export function UploadBox({
  title,
  description,
  id,
  fileName,
  error,
  onChange,
}: {
  title: string;
  description: ReactNode;
  id: string;
  fileName: string;
  error: string;
  onChange: (file: File | null, error: string) => void;
}) {
  return (
    <div className={styles.uploadBox}>
      <div className={styles.uploadIcon}>
        <Icon name={id === "idproof" ? "id" : "home"} />
      </div>

      <div className={styles.uploadText}>
        <strong>{title}</strong>
        <span>{description}</span>
        {fileName && <small className={styles.chosen}>{fileName}</small>}
        {error && (
          <small className={styles.error} role="alert">
            {error}
          </small>
        )}
      </div>

      <small className={styles.uploadRequirements}>
        JPG, PNG or PDF, max 5 MB
      </small>

      <label className={styles.uploadButton}>
        <Icon name="camera" /> Upload
        <input
          type="file"
          accept=".jpg,.jpeg,.png,.pdf"
          aria-label={`Upload ${title}`}
          onChange={(event) => {
            const file = event.target.files?.[0] ?? null;
            const error = file ? validateDocument(file) || "" : "";
            if (error) event.target.value = "";
            onChange(error ? null : file, error);
          }}
        />
      </label>
    </div>
  );
}

export function validateDocument(file: File): string | null {
  if (
    !["image/jpeg", "image/png", "application/pdf"].includes(file.type)
  ) {
    return "Choose a JPG, PNG or PDF file.";
  }
  if (file.size > 5 * 1024 * 1024) {
    return "File must be 5 MB or smaller.";
  }
  return null;
}