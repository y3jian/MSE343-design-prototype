import { useRef, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import tremblant from '../assets/trips/mont-tremblant.jpg';
import oldQuebec from '../assets/trips/quebec-city.jpg';
import logoLarge from '../assets/logo-white-bg.svg';
import eye from '../assets/eye.svg';
import check from '../assets/check.svg';
import genericAvatar from '../assets/generic-avatar.svg';
import { AppNav } from '../components/AppNav';
import { useToast } from '../components/Toast';
import { Brand, Button, PageHeading, Status, TextLink } from '../components/ui';
import './Auth.css';
import { Icon } from '../components/Icon';

const EMAIL = 'sophia.laurent@mail.mcgill.ca';

/* ---------------- Login (Figma 2:3) ---------------- */
export function Login() {
  const navigate = useNavigate();
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate('/home');
  };
  return (
    <div className="login">
      <div className="login-hero">
        <img src={tremblant} alt="Mont-Tremblant village in winter" />
        <p className="login-hero-caption">
          <strong>Mont-Tremblant, 110 km from campus.</strong>
          <span>Six McGill students are going on Nov 28 — find the trip that fits your term.</span>
        </p>
      </div>
      <div className="login-panel">
        <div className="login-brand">
          <img src={logoLarge} width={100} height={100} alt="TravelBuddy" />
        </div>
        <form className="login-content" onSubmit={submit}>
          <header className="stack gap-12">
            <h1 className="h-display">Login</h1>
            <p className="bold" style={{ fontSize: 24 }}>
              Welcome back to your campus travel community
            </p>
          </header>
          <div className="stack gap-16">
            <label className="field">
              <span className="bold">University email</span>
              <input className="input login-input" type="email" defaultValue={EMAIL} />
            </label>
            <label className="field">
              <span className="bold">Password</span>
              <span className="login-input-wrap">
                <input className="input login-input" type={showPw ? 'text' : 'password'} defaultValue="travelbuddy" />
                <button type="button" className="login-eye" aria-label={showPw ? 'Hide password' : 'Show password'} onClick={() => setShowPw((v) => !v)}>
                  <img src={eye} width={20} height={20} alt="" />
                </button>
              </span>
            </label>
            <div className="row between">
              <label className="row gap-10 bold" style={{ cursor: 'pointer' }}>
                <input type="checkbox" className="sr-only" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                <span className={`login-check${remember ? ' on' : ''}`}>{remember && <img src={check} width={12} height={12} alt="" />}</span>
                Remember me
              </label>
              <TextLink>Forgot Password?</TextLink>
            </div>
          </div>
          <div className="stack gap-16">
            <button type="submit" className="login-submit">
              Login
            </button>
            <TextLink to="/signup" className="login-signup">
              Don’t have an account? <span className="u">Sign Up</span>
            </TextLink>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ---------------- 02 Sign up (Figma 4002:114) ---------------- */
export function SignUp() {
  const navigate = useNavigate();
  return (
    <div className="page">
      <Brand />
      <PageHeading eyebrow="Sign up · Step 1 of 3 · Create account" title="Join your campus community" lead="A university email is your ticket to trusted travel companions." />
      <div className="row items-start gap-20 responsive-row">
        <form
          className="card"
          style={{ width: 780 }}
          onSubmit={(e) => {
            e.preventDefault();
            navigate('/signup/code-sent');
          }}
        >
          <h2 className="h2">Your next adventure starts here</h2>
          <label className="field">
            <span className="label">University email</span>
            <input className="input" type="email" defaultValue={EMAIL} />
          </label>
          <p className="small muted">Use your university-issued email. Personal email addresses aren’t accepted.</p>
          <label className="field">
            <span className="label">Password</span>
            <input className="input" type="password" defaultValue="travelbuddy1" />
          </label>
          <label className="field">
            <span className="label">Confirm password</span>
            <input className="input" type="password" defaultValue="travelbuddy1" />
          </label>
          <p className="caption">Use at least 8 characters, including a number.</p>
          <div>
            <button type="submit" className="btn btn-primary">
              Send code
            </button>
          </div>
          <p className="caption">By continuing, you agree to the Terms of Service and Privacy Policy.</p>
          <TextLink to="/login">Already a member? Log in</TextLink>
        </form>
        <aside className="card" style={{ width: 556 }}>
          <img src={oldQuebec} alt="Old Quebec in autumn" className="photo" style={{ height: 210 }} />
          <p className="bold" style={{ fontSize: 30, lineHeight: 1.4 }}>
            Travel beyond your timetable
          </p>
          <p className="lead">Meet verified university students, split trip costs and plan something memorable.</p>
          <Status>University email verification required</Status>
          <ol className="signup-steps">
            {['Verify your email', 'Set up your travel profile', 'Find your people'].map((s, i) => (
              <li key={s}>
                <span className="signup-step-num">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
  );
}

/* ---------------- 02a Code sent (Figma 4002:138) ---------------- */
export function CodeSent() {
  return (
    <div className="page">
      <Brand />
      <PageHeading eyebrow="Sign up · Step 2 of 3 · Verify email" title="Check your university inbox" lead={`We sent a verification code to ${EMAIL}.`} />
      <section className="card">
        <Status>Code sent successfully</Status>
        <p className="bold" style={{ fontSize: 32, lineHeight: 1.4 }}>
          A small step toward your next big trip.
        </p>
        <p className="bold" style={{ fontSize: 24, lineHeight: 1.4 }}>
          {EMAIL}
        </p>
        <p className="lead">Check your inbox and spam folder for a six-digit code. The code expires in 10 minutes.</p>
        <div>
          <Button to="/signup/verify">Enter code</Button>
        </div>
        <TextLink to="/signup">Wrong email? Change university email</TextLink>
        <p className="small muted">You can request a new code after 30 seconds.</p>
      </section>
    </div>
  );
}

/* ---------------- 02b Enter verification code (Figma 4002:162) ---------------- */
export function VerifyCode() {
  const navigate = useNavigate();
  const [digits, setDigits] = useState(['2', '8', '4', '1', '6', '9']);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const complete = digits.every((d) => /^\d$/.test(d));

  const setDigit = (i: number, v: string) => {
    const d = v.replace(/\D/g, '').slice(-1);
    setDigits((prev) => prev.map((x, j) => (j === i ? d : x)));
    if (d && i < 5) refs.current[i + 1]?.focus();
  };

  return (
    <div className="page">
      <Brand />
      <PageHeading eyebrow="Sign up · Step 2 of 3 · Verify email" title="Verify your university email" lead="Enter the six-digit code from your university inbox." />
      <form
        className="card"
        onSubmit={(e) => {
          e.preventDefault();
          if (complete) navigate('/signup/verified');
        }}
      >
        <Status>McGill University · Email verification</Status>
        <h2 className="h2">Your verification code</h2>
        <p className="lead">Sent to {EMAIL}</p>
        <div className="row gap-16" role="group" aria-label="Six-digit code">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              className="code-digit"
              inputMode="numeric"
              aria-label={`Digit ${i + 1}`}
              value={d}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus();
              }}
            />
          ))}
        </div>
        <p className="small muted">Code expires in 09:42. Keep this page open.</p>
        <div>
          <button type="submit" className="btn btn-primary" disabled={!complete}>
            Verify email
          </button>
        </div>
        <TextLink to="/signup/code-sent">Didn’t receive a code? Resend code</TextLink>
        <TextLink to="/signup">Use a different university email</TextLink>
      </form>
    </div>
  );
}

/* ---------------- 02c Email verified (Figma 4002:186) ---------------- */
export function EmailVerified() {
  return (
    <div className="page">
      <Brand />
      <PageHeading eyebrow="Sign up · Step 3 of 3 · Done" title="You’re verified, Sophia" lead="Your McGill University email is confirmed. Let’s make this trip yours." />
      <section className="card">
        <Status>Verified university student</Status>
        <p className="bold" style={{ fontSize: 36, lineHeight: 1.4 }}>
          Welcome to the McGill travel community.
        </p>
        <p className="bold" style={{ fontSize: 22, lineHeight: 1.4 }}>
          {EMAIL}
        </p>
        <p className="muted" style={{ fontSize: 20, lineHeight: 1.4 }}>
          Your verified badge will appear on your companion profile. Next, tell us what you study and how you like to travel.
        </p>
        <div>
          <Button to="/profile-setup?onboarding=1">Set up profile</Button>
        </div>
      </section>
    </div>
  );
}

/* ---------------- 03 Profile setup (Figma 4002:210) ---------------- */
const INTEREST_OPTIONS = ['Culture', 'Food', 'Day trips', 'Nature', 'Outdoors', 'Adventure', 'Nightlife', 'Photography'];

export function ProfileSetup() {
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const onboarding = params.get('onboarding') === '1';
  const [p, setP] = useState({
    name: 'Sophia Laurent',
    university: 'McGill University',
    program: 'BSc Computer Science',
    year: 'Year 2',
    exchange: false,
    term: 'Fall 2026',
    min: '$50',
    max: '$120',
    interests: ['Culture', 'Food', 'Day trips', 'Nature'],
    languages: 'English, French',
  });
  type TextKey = Exclude<keyof typeof p, 'exchange' | 'interests'>;
  const upd = (k: TextKey) => (e: React.ChangeEvent<HTMLInputElement>) => setP({ ...p, [k]: e.target.value });

  const Field = ({ label, k }: { label: string; k: TextKey }) => (
    <label className="field grow">
      <span className="label">{label}</span>
      <input className="input" value={String(p[k])} onChange={upd(k)} />
    </label>
  );

  return (
    <div className="page">
      {onboarding ? <AppNav active="Find trips" /> : <AppNav />}
      <PageHeading
        title={onboarding ? 'Tell us a little about you' : 'Your profile'}
        lead={onboarding ? 'Find students with the same schedule, budget and sense of adventure.' : 'This is what other students see when you join or organize a trip.'}
      />
      <div className="row items-start gap-20 responsive-row">
        <form
          className="card"
          style={{ width: 820 }}
          onSubmit={(e) => {
            e.preventDefault();
            if (onboarding) navigate('/home');
            else toast('Profile saved · Companions will see the update');
          }}
        >
          <h2 className="h2">Your university life</h2>
          <div className="row gap-20 items-start">
            {Field({ label: 'Full name', k: 'name' })}
            <label className="field grow">
              <span className="label row gap-4">
                University · Verified <Icon name="lock" size={14} label="Locked" />
              </span>
              <input className="input" value={p.university} readOnly aria-readonly="true" style={{ background: 'var(--surface-subtle)', color: 'var(--muted)' }} />
            </label>
          </div>
          <div className="row gap-20 items-start">
            {Field({ label: 'Program / degree', k: 'program' })}
            {Field({ label: 'Year of study', k: 'year' })}
          </div>
          <div className="row gap-20 items-start">
            <div className="field grow">
              <span className="label">Exchange student</span>
              <div className="segmented" role="radiogroup" aria-label="Exchange student">
                {[false, true].map((v) => (
                  <button key={String(v)} type="button" role="radio" aria-checked={p.exchange === v} className={`segmented-option${p.exchange === v ? ' on' : ''}`} onClick={() => setP({ ...p, exchange: v })}>
                    {v ? 'Yes, on exchange' : 'No'}
                  </button>
                ))}
              </div>
            </div>
            {Field({ label: 'Enrolled term', k: 'term' })}
          </div>
          <h2 className="h2">Your travel preferences</h2>
          <div className="row gap-20 items-start">
            {Field({ label: 'Minimum budget · CAD', k: 'min' })}
            {Field({ label: 'Maximum budget · CAD', k: 'max' })}
          </div>
          <fieldset className="field chip-field">
            <legend className="label">Interests</legend>
            <div className="row gap-8 wrap">
              {INTEREST_OPTIONS.map((x) => {
                const on = p.interests.includes(x);
                return (
                  <button key={x} type="button" className={`chip outline${on ? ' selected' : ''}`} aria-pressed={on} onClick={() => setP({ ...p, interests: on ? p.interests.filter((i) => i !== x) : [...p.interests, x] })}>
                    {on && <Icon name="check" size={14} />} {x}
                  </button>
                );
              })}
            </div>
          </fieldset>
          {Field({ label: 'Languages you speak', k: 'languages' })}
          <div>
            <button type="submit" className="btn btn-primary">
              {onboarding ? 'Find trips' : 'Save changes'}
            </button>
          </div>
        </form>
        <aside className="card" style={{ width: 516 }}>
          <p className="h4">What companions can see</p>
          <div className="row gap-20">
            <span className="profile-pic">
              <img src={genericAvatar} width={71} height={72} alt="" />
              <span className="profile-pic-check" aria-label="Verified university email" />
            </span>
            <div className="stack gap-4 grow">
              <p className="bold" style={{ fontSize: 28, lineHeight: 1.3 }}>
                {p.name}
              </p>
              <p className="label" style={{ color: 'var(--success-text)' }}>
                University email verified
              </p>
            </div>
          </div>
          <div style={{ fontSize: 18, lineHeight: 1.4 }}>
            <p>{p.university}</p>
            <p>
              {p.program} · {p.year}
            </p>
            <p>
              {p.exchange ? 'On exchange' : 'Not on exchange'} · {p.term}
            </p>
            {p.languages.trim() && <p>Speaks {p.languages}</p>}
            {p.interests.length > 0 && <p className="muted">{p.interests.join(' · ')}</p>}
          </div>
          <p className="small muted">Your choices can be changed later.</p>
        </aside>
      </div>
    </div>
  );
}
