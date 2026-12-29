'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

type IconName = 'mail' | 'lock' | 'eye' | 'eyeOff' | 'phone' | 'user' | 'check';

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  };

  const paths: Record<IconName, React.ReactNode> = {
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
    phone: (
      <path
        d="M7 2.8 4.5 4c-1.4.7-1.8 2.4-1.2 4 2.5 6.2 6.5 10.2 12.7 12.7 1.6.6 3.3.2 4-1.2l1.2-2.5-5-3-1.7 2c-2.5-1-4.5-3-5.5-5.5l2-1.7-3-5Z"
        fill="currentColor"
        stroke="none"
      />
    ),
    user: (
      <>
        <path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Z" fill="currentColor" stroke="none" />
        <path d="M3 21c.4-4.2 3.8-6.5 9-6.5s8.6 2.3 9 6.5" fill="currentColor" stroke="none" />
      </>
    ),
    check: <path d="m5 12 4.2 4.2L19.5 6" strokeWidth="3" />,
  };

  return <svg {...common}>{paths[name]}</svg>;
}

function GoogleMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5h6.6c3.9-3.6 6.1-8.8 6.1-14.9Z" />
      <path fill="#FF3D00" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.2A20 20 0 0 0 24 44Z" />
      <path fill="#4CAF50" d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.2H5.8a20 20 0 0 0 0 17.6l6.8-5.2Z" />
      <path fill="#1976D2" d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6 29.5 4 24 4A20 20 0 0 0 5.8 15.2l6.8 5.2C14.2 15.6 18.7 12 24 12Z" />
    </svg>
  );
}

function Brand() {
  return (
    <div className="mobile-brand">
      <img src="/images/auth/pin-mark.png" alt="" />
      <div>
        <div className="brand-name">ParkEasy</div>
        <div className="brand-tag">Find · Book · Rent</div>
      </div>
    </div>
  );
}

export function LoginCard() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [generalError, setGeneralError] = useState('');

  const emailBad = submitted && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const passBad = submitted && password.length < 8;

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    setGeneralError('');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) return;

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setGeneralError(error.message);
        return;
      }
      router.push('/');
      router.refresh();
    } catch (err: unknown) {
      setGeneralError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card login-card">
        <div className="corner-wave" />
        <img className="top-leaves" src="/images/auth/top-leaves.png" alt="" />

        <Brand />
        <div className="auth-hero">
          <img src="/images/auth/login-hero.png" alt="" />
        </div>

        <h1>Welcome back</h1>
        <p className="auth-subtitle">Log in to your account</p>

        <form className="auth-form" onSubmit={handleLogin} noValidate>
          <label className="field">
            <Icon name="mail" />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label="Email"
            />
          </label>
          {emailBad && <p className="error">Enter a valid email address.</p>}

          <label className="field">
            <Icon name="lock" />
            <input
              type={show ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-label="Password"
            />
            <button
              className="eye"
              type="button"
              onClick={() => setShow(!show)}
              aria-label={show ? 'Hide password' : 'Show password'}
            >
              <Icon name={show ? 'eye' : 'eyeOff'} size={20} />
            </button>
          </label>
          {passBad && <p className="error">Password must be at least 8 characters.</p>}

          <div className="forgot-row">
            <Link href="/forgot-password">Forgot password?</Link>
          </div>

          {generalError && <p className="error">{generalError}</p>}

          <button className="primary" type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>

          <div className="or-divider">
            <span />
            or continue with
            <span />
          </div>

          <button className="google-btn" type="button">
            <GoogleMark />
            Continue with Google
          </button>
        </form>

        <p className="auth-switch">
          New here? <Link href="/signup">Sign up</Link>
        </p>

        <div className="bottom-waves" />
      </section>
    </main>
  );
}

export function SignupCard() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [agree, setAgree] = useState(false);
  const [attempt, setAttempt] = useState(false);
  const [loading, setLoading] = useState(false);
  const [generalError, setGeneralError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const errors = {
    name: attempt && name.trim().length < 2,
    email: attempt && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    phone: attempt && !/^\d{10}$/.test(phone),
    password: attempt && password.length < 8,
  };

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setAttempt(true);
    setGeneralError('');
    setSuccessMsg('');

    const valid =
      name.trim().length >= 2 &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
      /^\d{10}$/.test(phone) &&
      password.length >= 8 &&
      agree;

    if (!valid) return;

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name.trim(),
            phone: `+91${phone}`,
          },
        },
      });

      if (error) {
        setGeneralError(error.message);
        return;
      }

      if (data.session) {
        router.push('/');
        router.refresh();
      } else {
        setSuccessMsg('Account created. Please check your email.');
      }
    } catch (err: unknown) {
      setGeneralError(err instanceof Error ? err.message : 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card signup-card">
        <div className="corner-wave" />
        <img className="top-leaves" src="/images/auth/top-leaves.png" alt="" />

        <Brand />
        <div className="auth-hero signup-hero">
          <img src="/images/auth/signup-hero.png" alt="" />
        </div>

        <h1>Create your account</h1>
        <p className="auth-subtitle">Join ParkEasy today</p>

        <form className="auth-form" onSubmit={handleSignup} noValidate>
          <label className="field">
            <Icon name="user" />
            <input
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-label="Full name"
            />
          </label>
          {errors.name && <p className="error">Enter your full name.</p>}

          <label className="field">
            <Icon name="mail" />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label="Email"
            />
          </label>
          {errors.email && <p className="error">Enter a valid email address.</p>}

          <label className="field">
            <Icon name="phone" />
            <span className="prefix">+91</span>
            <input
              className="phone-input"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              aria-label="Phone number"
            />
          </label>
          {errors.phone && <p className="error">Enter a 10-digit phone number.</p>}

          <label className="field">
            <Icon name="lock" />
            <input
              type={show ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-label="Password"
            />
            <button
              className="eye"
              type="button"
              onClick={() => setShow(!show)}
              aria-label={show ? 'Hide password' : 'Show password'}
            >
              <Icon name={show ? 'eye' : 'eyeOff'} size={20} />
            </button>
          </label>
          {errors.password && <p className="error">At least 8 characters</p>}

          <label className="terms">
            <input
              type="checkbox"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
            />
            <span className="custom-check">
              <Icon name="check" size={15} />
            </span>
            <span>
              I agree to the <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>
            </span>
          </label>

          {generalError && <p className="error">{generalError}</p>}
          {successMsg && (
            <p className="error" style={{ color: '#0F6B35' }}>
              {successMsg}
            </p>
          )}

          <button className="primary" type="submit" disabled={!agree || loading}>
            {loading ? 'Creating account...' : 'Sign up'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link href="/login">Login</Link>
        </p>

        <div className="bottom-waves" />
      </section>
    </main>
  );
}

// Backward-compatible exports so any import name works
export const Login = LoginCard;
export const Signup = SignupCard;
export default LoginCard;