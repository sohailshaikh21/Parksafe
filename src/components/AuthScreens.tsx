'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

type IconName = 'mail' | 'lock' | 'eye' | 'eyeOff' | 'phone' | 'user';

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const props = {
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
    phone: (
      <path d="M7 2.8 4.5 4c-1.4.7-1.8 2.4-1.2 4 2.5 6.2 6.5 10.2 12.7 12.7 1.6.6 3.3.2 4-1.2l1.2-2.5-5-3-1.7 2c-2.5-1-4.5-3-5.5-5.5l2-1.7-3-5Z" fill="currentColor" stroke="none" />
    ),
    user: (
      <>
        <circle cx="12" cy="7.5" r="4.5" fill="currentColor" stroke="none" />
        <path d="M3.5 21c.5-4.5 3.8-7 8.5-7s8 2.5 8.5 7" fill="currentColor" stroke="none" />
      </>
    ),
  };

  return <svg {...props}>{paths[name]}</svg>;
}

function GoogleMark() {
  return (
    <svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5h6.6c3.9-3.6 6.1-8.8 6.1-14.9Z" />
      <path fill="#FF3D00" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.2A20 20 0 0 0 24 44Z" />
      <path fill="#4CAF50" d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.2H5.8a20 20 0 0 0 0 17.6l6.8-5.2Z" />
      <path fill="#1976D2" d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6 29.5 4 24 4A20 20 0 0 0 5.8 15.2l6.8 5.2C14.2 15.6 18.7 12 24 12Z" />
    </svg>
  );
}

function Brand() {
  return (
    <div className="auth-brand" aria-label="ParkEasy">
      <Image src="/images/auth/pin-mark.png" alt="" width={79} height={97} className="auth-brand-pin" />
      <div>
        <div className="auth-brand-name">ParkEasy</div>
        <div className="auth-brand-tag">Find · Book · Rent</div>
      </div>
    </div>
  );
}

function AuthFrame({ children, signup = false }: { children: ReactNode; signup?: boolean }) {
  return (
    <main className="auth-page">
      <div className="desktop-auth-art" aria-hidden="true">
        <Brand />
        <Image src={signup ? '/images/auth/signup-hero.png' : '/images/auth/login-hero.png'} alt="" width={518} height={140} />
      </div>
      <section className={`auth-card ${signup ? 'signup-card' : 'login-card'}`}>
        <svg className="corner-art" viewBox="0 0 220 130" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0H220C151 10 83 25 27 75C16 85 8 95 0 107Z" fill="#108642" />
          <path d="M0 0H220C148 12 78 31 27 83C17 93 8 104 0 118V0Z" fill="#20A64E" opacity=".18" />
        </svg>
        <Image className="top-leaves" src="/images/auth/top-leaves.png" alt="" width={112} height={150} />
        <div className="mobile-brand"><Brand /></div>
        {children}
        <div className="bottom-waves" aria-hidden="true">
          <span className="wave-left" />
          <span className="wave-right" />
          <span className="wave-leaf leaf-one" />
          <span className="wave-leaf leaf-two" />
        </div>
      </section>
    </main>
  );
}

export function Login() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [generalError, setGeneralError] = useState('');

  const emailError = submitted && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const passwordError = submitted && password.length < 8;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setGeneralError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) return;

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setGeneralError(error.message);
      return;
    }
    router.push('/');
    router.refresh();
  }

  return (
    <AuthFrame>
      <Image
        className="auth-hero"
        src="/images/auth/login-hero.png"
        alt=""
        width={518}
        height={140}
      />
      <h1>Welcome back</h1>
      <p className="auth-subtitle">Log in to your account</p>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="field-group">
          <label className="auth-field">
            <Icon name="mail" />
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email" />
          </label>
          {emailError && <p className="field-error">Enter a valid email address.</p>}
        </div>

        <div className="field-group">
          <label className="auth-field">
            <Icon name="lock" />
            <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} aria-label="Password" />
            <button type="button" className="password-toggle" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
              <Icon name={showPassword ? 'eye' : 'eyeOff'} size={20} />
            </button>
          </label>
          {passwordError && <p className="field-error">Password must be at least 8 characters.</p>}
        </div>

        <div className="forgot-row"><a href="/forgot-password">Forgot password?</a></div>
        {generalError && <p className="auth-general-error">{generalError}</p>}
        <button className="auth-primary" type="submit" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>

        <div className="or-divider"><span />or continue with<span /></div>
        <button className="google-button" type="button"><GoogleMark />Continue with Google</button>
      </form>

      <p className="auth-switch">New here? <a href="/signup">Sign up</a></p>
    </AuthFrame>
  );
}

export function Signup() {
  const router = useRouter();
  const supabase = createClient();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [terms, setTerms] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [generalError, setGeneralError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const nameError = submitted && fullName.trim().length < 2;
  const emailError = submitted && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const phoneError = submitted && !/^\d{10}$/.test(phone);
  const passwordError = submitted && password.length < 8;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setGeneralError('');
    setSuccessMessage('');

    const valid =
      fullName.trim().length >= 2 &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
      /^\d{10}$/.test(phone) &&
      password.length >= 8 &&
      terms;
    if (!valid) return;

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName.trim(), phone: `+91${phone}` } },
    });
    setLoading(false);

    if (error) {
      setGeneralError(error.message);
      return;
    }
    if (data.session) {
      router.push('/');
      router.refresh();
    } else {
      setSuccessMessage('Account created. Please check your email.');
    }
  }

  return (
    <AuthFrame signup>
      <Image className="auth-hero signup-hero" src="/images/auth/signup-hero.png" alt="" width={514} height={140} />
      <h1>Create your account</h1>
      <p className="auth-subtitle">Join ParkEasy today</p>

      <form className="auth-form signup-form" onSubmit={handleSubmit} noValidate>
        <div className="field-group">
          <label className="auth-field">
            <Icon name="user" />
            <input type="text" placeholder="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} aria-label="Full name" />
          </label>
          {nameError && <p className="field-error">Enter your full name.</p>}
        </div>

        <div className="field-group">
          <label className="auth-field">
            <Icon name="mail" />
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email" />
          </label>
          {emailError && <p className="field-error">Enter a valid email address.</p>}
        </div>

        <div className="field-group">
          <label className="auth-field phone-field">
            <Icon name="phone" />
            <span className="phone-prefix">+91</span>
            <input type="tel" inputMode="numeric" maxLength={10} placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} aria-label="Phone number" />
          </label>
          {phoneError && <p className="field-error">Enter a 10-digit phone number.</p>}
        </div>

        <div className="field-group">
          <label className="auth-field">
            <Icon name="lock" />
            <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} aria-label="Password" />
            <button type="button" className="password-toggle" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
              <Icon name={showPassword ? 'eye' : 'eyeOff'} size={20} />
            </button>
          </label>
          {passwordError ? <p className="field-error">Use at least 8 characters.</p> : <p className="password-hint">At least 8 characters</p>}
        </div>

        <label className="terms-row">
          <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
          <span className="terms-box" aria-hidden="true">{terms ? '✓' : ''}</span>
          <span>I agree to the <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a></span>
        </label>

        {generalError && <p className="auth-general-error">{generalError}</p>}
        {successMessage && <p className="auth-success">{successMessage}</p>}
        <button className="auth-primary signup-primary" type="submit" disabled={!terms || loading}>{loading ? 'Creating account...' : 'Sign up'}</button>
      </form>

      <p className="auth-switch signup-switch"><span />Already have an account? <a href="/login">Login</a><span /></p>
    </AuthFrame>
  );
}
