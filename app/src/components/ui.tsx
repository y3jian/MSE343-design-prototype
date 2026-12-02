import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.svg';

/* ---------- Button (Figma: "Button") ---------- */
type Variant = 'primary' | 'secondary' | 'neutral' | 'ghost' | 'danger';
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  to?: string;
  block?: boolean;
}
export function Button({ variant = 'primary', to, block, className = '', children, ...rest }: ButtonProps) {
  const cls = `btn btn-${variant}${block ? ' btn-block' : ''} ${className}`.trim();
  if (to) {
    return (
      <Link to={to} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={cls} {...rest}>
      {children}
    </button>
  );
}

/** Bold inline text link (Figma: "Action · …" text links). */
export function TextLink({ to, onClick, children, className = '' }: { to?: string; onClick?: () => void; children: ReactNode; className?: string }) {
  if (to) {
    return (
      <Link to={to} className={`link ${className}`} onClick={onClick}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={`link ${className}`} onClick={onClick}>
      {children}
    </button>
  );
}

/* ---------- Brand ---------- */
export function Brand() {
  return (
    <div className="row gap-16">
      <img src={logo} width={64} height={64} alt="" className="brand-logo" />
      <p className="bold brand-name" style={{ fontSize: 28 }}>
        TravelBuddy
      </p>
    </div>
  );
}

/* ---------- Page heading: breadcrumb trail (or sign-up step) · title · lead ---------- */
const CRUMB_LINKS: Record<string, string> = {
  'Find trips': '/home',
  'My trips': '/my-trips',
  Organizing: '/my-trips/organizing',
  'Manage trip': '/organizer/laurentians',
  Messages: '/messages',
};

/**
 * `path` is "Section / Sub / Current". One segment repeats the nav, so it isn't shown; deeper paths render as a
 * breadcrumb trail ("you are here", M3 §2.1). "Sign up · Step 1 of 3 · …" renders as a step indicator.
 */
export function PageHeading({ eyebrow: path, title, lead, children }: { eyebrow?: string; title: string; lead?: ReactNode; children?: ReactNode }) {
  const step = path?.match(/Step (\d+) of (\d+)/);
  const crumbs = !step && path ? path.split(' / ').map((s) => s.replace(/ · Step.*$/, '')) : [];
  return (
    <header className="page-heading">
      {step && (
        <p className="step-indicator" aria-label={`Step ${step[1]} of ${step[2]}`}>
          {Array.from({ length: Number(step[2]) }, (_, i) => (
            <span key={i} className={i < Number(step[1]) ? 'on' : ''} />
          ))}
          <span className="step-indicator-text">
            Step {step[1]} of {step[2]}
          </span>
        </p>
      )}
      {crumbs.length > 1 && (
        <nav aria-label="Breadcrumb" className="crumbs">
          <ol>
            {crumbs.map((c, i) => {
              const last = i === crumbs.length - 1;
              const to = CRUMB_LINKS[c];
              return (
                <li key={c + i}>
                  {last || !to ? <span aria-current={last ? 'page' : undefined}>{c}</span> : <Link to={to}>{c}</Link>}
                </li>
              );
            })}
          </ol>
        </nav>
      )}
      <h1 className="h1">{title}</h1>
      {lead && <p className="lead">{lead}</p>}
      {children}
    </header>
  );
}

/* ---------- Avatar (Figma: SDS Avatar, Large 40px, circle) ---------- */
export function Avatar({ src, initials, size, alt = '' }: { src?: string; initials?: string; size?: 'sm' | 'xl'; alt?: string }) {
  return (
    <span className={`avatar${size ? ' ' + size : ''}`} aria-label={alt || undefined}>
      {src ? <img src={src} alt={alt} /> : initials}
    </span>
  );
}

export function AvatarGroup({ srcs, overflow }: { srcs: string[]; overflow?: number }) {
  return (
    <span className="avatar-group">
      {srcs.map((s, i) => (
        <Avatar key={i} src={s} />
      ))}
      {overflow ? <span className="avatar-overflow">+{overflow}</span> : null}
    </span>
  );
}

/* ---------- Section header used across detail pages ---------- */
export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="row between gap-16">
      <h2 className="h4">{children}</h2>
      {action}
    </div>
  );
}

/* ---------- Status notice ---------- */
export function Status({ tone = 'success', children }: { tone?: 'success' | 'neutral' | 'warn' | 'danger' | 'info'; children: ReactNode }) {
  return <p className={`status${tone === 'success' ? '' : ' ' + tone}`}>{children}</p>;
}

/* ---------- Simple labelled value tile ---------- */
export function InfoTile({ label, value, subtle }: { label: string; value: ReactNode; subtle?: boolean }) {
  return (
    <div className={`tile grow${subtle ? ' subtle' : ''}`}>
      <p className="bold muted" style={{ fontSize: 14 }}>
        {label}
      </p>
      <div style={{ fontSize: 17 }}>{value}</div>
    </div>
  );
}
