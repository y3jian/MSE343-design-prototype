import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.svg';

/* ---------- Button (Figma: "Button" · SDS Primary/Medium, 150×56, hover #004CFF) ---------- */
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
      <img src={logo} width={64} height={64} alt="" />
      <p className="bold" style={{ fontSize: 28 }}>
        TravelBuddy
      </p>
    </div>
  );
}

/* ---------- Page heading (eyebrow · title · lead) ---------- */
export function PageHeading({ eyebrow, title, lead, children }: { eyebrow?: string; title: string; lead?: ReactNode; children?: ReactNode }) {
  return (
    <header className="stack gap-10">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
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
