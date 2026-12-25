'use client';

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './PasswordRecovery.module.css';
import { createClient } from '@/lib/supabase/client';

type IconName = 'mail' | 'lock' | 'eye' | 'eyeOff' | 'send' | 'back' | 'check';

function Icon({ name, className }: { name: IconName; className?: string }) {
  const props = {
    className,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  };

  const paths: Record<IconName, ReactNode> = {
    mail: (
      <>
        <rect x="2.5" y="4.5" width="19" height="15" rx="2.2" fill="currentColor" stroke="none" />
        <path d="m3.5 6 8.5 7 8.5-7" stroke="#FFFDF6" strokeWidth="1.8" />
      </>
    ),
    lock: (
      <>
        <rect x="4" y="10" width="16" height="12" rx="2.5" fill="currentColor" stroke="none" />
        <path d="M7 10V7a5 5 0 0 1 10 0v3" />
        <circle cx="12" cy="15.5" r="1.2" fill="#FFFDF6" stroke="none" />
        <path d="M12 16.5v2" stroke="#FFFDF6" />
      </>
    ),
    eye: (
      <>
        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    eyeOff: (
      <>
        <path d="m3 3 18 18M10.6 6.2A10.8 10.8 0 0 1 12 6c6.5 0 10 6 10 6a16 16 0 0 1-3.1 3.7M6.2 6.8C3.5 8.5 2 12 2 12s3.5 6 10 6c1.3 0 2.5-.3 3.5-.7" />
        <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      </>
    ),
    send: (
      <path
        d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    ),
    back: <path d="M19 12H5m7-7-7 7 7 7" />,
    check: (
      <>
        <circle cx="12" cy="12" r="10" fill="currentColor" stroke="none" />
        <path d="m7 12 3.2 3.2L17.5 8" stroke="#FFFDF6" strokeWidth="2.8" />
      </>
    ),
  };

  return <svg {...props}>{paths[name]}</svg>;
}

function PasswordCard({
  kind,
  children,
  footer,
}: {
  kind: 'forgot' | 'reset';
  children: ReactNode;
  footer?: ReactNode;
}) {
  const hero = kind === 'forgot' ? 'forgot-hero.png' : 'reset-hero.png';
  const wave = kind === 'forgot' ? 'bottom-wave-left.png' : 'bottom-wave-right.png';

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <svg className={styles.topCurve} viewBox="0 0 220 130" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0h220C151 10 83 25 27 75 16 85 8 95 0 107Z" fill="#108642" />
          <path d="M0 0h220C148 12 78 31 27 83 17 93 8 104 0 118V0Z" fill="#20A64E" opacity=".18" />
        </svg>

        <Image
          className={styles.topLeaves}
          src="/images/auth/top-leaves.png"
          alt=""
          width={150}
          height={180}
        />

        <Image
          className={styles.brand}
          src="/images/auth/password/brand-logo.png"
          alt="ParkEasy · Find · Book · Rent"
          width={335}
          height={101}
          priority
        />

        <Image
          className={styles.hero}
          src={`/images/auth/password/${hero}`}
          alt=""
          width={440}
          height={190}
        />

        <div className={styles.content}>{children}</div>

        {footer}

        <Image
          className={styles.wave}
          src={`/images/auth/password/${wave}`}
          alt=""
          width={576}
          height={140}
        />
      </section>
    </main>
  );
}

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [sent, setSent] = useState(false);

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setErrorMessage('');
    if (!isValidEmail) return;

    setLoading(true);
    try {
      // Client sirf click par banao (prerender/SSR me nahi)
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) {
        setErrorMessage(error.message);
        return;
      }
      setSent(true);
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to send the reset link. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <PasswordCard kind="forgot">
        <div className={styles.successState} role="status">
          <h1>Check your email</h1>
          <p>If this email is registered, we sent a reset link.</p>
          <Link className={styles.primary} href="/login">
            Back to Login
          </Link>
        </div>
      </PasswordCard>
    );
  }

  return (
    <PasswordCard
      kind="forgot"
      footer={
        <div className={styles.forgotFooter}>
          <div className={styles.divider}>
            <span />
            or
            <span />
          </div>
          <Link className={styles.backLink} href="/login">
            <Icon name="back" />
            Back to Login
          </Link>
        </div>
      }
    >
      <h1>Forgot Password?</h1>
      <p className={styles.description}>
        <span>Enter your email address and</span>
        <span>we&apos;ll send you a reset link.</span>
      </p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <label className={styles.field}>
          <Icon name="mail" />
          <input
            type="email"
            autoComplete="email"
            aria-label="Email"
            aria-invalid={submitted && !isValidEmail}
            placeholder="Email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>

        {submitted && !isValidEmail && (
          <p className={styles.error}>Please enter a valid email address.</p>
        )}
        {errorMessage && (
          <p className={styles.error} role="alert">
            {errorMessage}
          </p>
        )}

        <button className={styles.primary} type="submit" disabled={loading}>
          <Icon name="send" />
          {loading ? 'Sending...' : 'Send reset link'}
        </button>
      </form>
    </PasswordCard>
  );
}

type LinkStatus = 'checking' | 'ready' | 'invalid';

export function ResetPassword() {
  const router = useRouter();

  const [linkStatus, setLinkStatus] = useState<LinkStatus>('checking');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const strength = useMemo(() => {
    let score = 0;
    if (newPassword.length >= 8) score += 1;
    if (/[a-z]/.test(newPassword) && /[A-Z]/.test(newPassword)) score += 1;
    if (/\d/.test(newPassword)) score += 1;
    if (/[^A-Za-z0-9]/.test(newPassword)) score += 1;
    return score;
  }, [newPassword]);

  useEffect(() => {
    let active = true;
    // Client sirf useEffect ke andar banao
    const supabase = createClient();

    async function checkRecovery() {
      const query = new URLSearchParams(window.location.search);
      const hash = new URLSearchParams(window.location.hash.slice(1));

      const hasError = hash.has('error_description') || query.has('error_description');
      if (hasError) {
        if (active) setLinkStatus('invalid');
        return;
      }

      const code = query.get('code');
      const tokenHash = query.get('token_hash');
      const type = query.get('type') || hash.get('type');

      const hasRecoveryUrl =
        Boolean(code) || Boolean(tokenHash) || Boolean(hash.get('access_token')) || type === 'recovery';

      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (active) setLinkStatus(error ? 'invalid' : 'ready');
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!active) return;

      if (session && hasRecoveryUrl) {
        setLinkStatus('ready');
        return;
      }

      if (hasRecoveryUrl) {
        await new Promise((r) => setTimeout(r, 400));
        const {
          data: { session: retrySession },
        } = await supabase.auth.getSession();
        if (!active) return;
        setLinkStatus(retrySession ? 'ready' : 'invalid');
        return;
      }

      setLinkStatus('invalid');
    }

    checkRecovery();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY' && session) {
        setLinkStatus('ready');
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setErrorMessage('');
    if (newPassword.length < 8 || newPassword !== confirmPassword) return;

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setErrorMessage(error.message);
        return;
      }
      router.replace('/login');
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to update your password. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  if (linkStatus === 'checking') {
    return (
      <PasswordCard kind="reset">
        <p className={styles.description} role="status">
          Checking your reset link...
        </p>
      </PasswordCard>
    );
  }

  if (linkStatus === 'invalid') {
    return (
      <PasswordCard kind="reset">
        <div className={styles.invalidState}>
          <h1>Reset link expired</h1>
          <p>This password reset link is invalid or has expired. Request a new link to continue.</p>
          <Link className={styles.primary} href="/forgot-password">
            Request a new link
          </Link>
        </div>
      </PasswordCard>
    );
  }

  const strengthLabel = strength >= 4 ? 'Strong' : strength >= 2 ? 'Medium' : 'Weak';
  const filledBars = strength >= 4 ? 4 : strength >= 2 ? 2 : 1;

  return (
    <PasswordCard kind="reset">
      <h1>Reset Password</h1>
      <p className={styles.description}>Create a new password for your account.</p>

      <form className={`${styles.form} ${styles.resetForm}`} onSubmit={handleSubmit} noValidate>
        <PasswordField
          label="New password"
          value={newPassword}
          visible={showNewPassword}
          onChange={setNewPassword}
          onToggle={() => setShowNewPassword((visible) => !visible)}
        />
        {submitted && newPassword.length < 8 && (
          <p className={styles.error}>Password must be at least 8 characters.</p>
        )}

        <PasswordField
          label="Confirm password"
          value={confirmPassword}
          visible={showConfirmPassword}
          onChange={setConfirmPassword}
          onToggle={() => setShowConfirmPassword((visible) => !visible)}
        />
        {submitted && confirmPassword !== newPassword && (
          <p className={styles.error}>Passwords do not match.</p>
        )}

        {newPassword && (
          <div className={styles.strength} aria-live="polite">
            <span>Password strength:</span>
            <span className={styles.meter} aria-hidden="true">
              {[0, 1, 2, 3].map((index) => (
                <i key={index} className={index < filledBars ? styles.filled : ''} />
              ))}
            </span>
            <strong>{strengthLabel}</strong>
          </div>
        )}

        {errorMessage && (
          <p className={styles.error} role="alert">
            {errorMessage}
          </p>
        )}

        <button className={styles.primary} type="submit" disabled={loading}>
          <Icon name="check" />
          {loading ? 'Saving...' : 'Save password'}
        </button>
      </form>
    </PasswordCard>
  );
}

function PasswordField({
  label,
  value,
  visible,
  onChange,
  onToggle,
}: {
  label: string;
  value: string;
  visible: boolean;
  onChange: (value: string) => void;
  onToggle: () => void;
}) {
  return (
    <div className={styles.field}>
      <Icon name="lock" />
      <input
        type={visible ? 'text' : 'password'}
        autoComplete="new-password"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <button
        className={styles.passwordToggle}
        type="button"
        aria-label={visible ? 'Hide password' : 'Show password'}
        onClick={onToggle}
      >
        <Icon name={visible ? 'eye' : 'eyeOff'} />
      </button>
    </div>
  );
}