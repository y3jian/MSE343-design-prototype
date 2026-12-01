import { Link, useLocation } from 'react-router-dom';
import { useDerived } from '../state/store';
import { Avatar, Brand } from './ui';

/** Figma: "Application navigation" — brand, five pill links, account context. */
const LINKS = [
  { label: 'Find trips', to: '/home', match: ['/home', '/search', '/create', '/people'] },
  { label: 'Discover', to: '/discover', match: ['/discover'] },
  { label: 'My trips', to: '/my-trips', match: ['/my-trips', '/organizer', '/reviews'] },
  { label: 'Messages', to: '/messages', match: ['/messages', '/polls'] },
  { label: 'Notifications', to: '/notifications', match: ['/notifications'] },
];

export function AppNav({ active }: { active?: string }) {
  const { pathname } = useLocation();
  const { unreadCount } = useDerived();
  const current = active ?? LINKS.find((l) => l.match.some((m) => pathname.startsWith(m)))?.label;

  return (
    <nav className="app-nav" aria-label="Primary">
      <Link to="/home" style={{ textDecoration: 'none' }} aria-label="TravelBuddy home">
        <Brand />
      </Link>
      <div className="app-nav-links">
        {LINKS.map((l) => (
          <Link key={l.label} to={l.to} className={`app-nav-link${current === l.label ? ' active' : ''}`} aria-current={current === l.label ? 'page' : undefined}>
            {l.label}
            {l.label === 'Notifications' && unreadCount > 0 && (
              <span className="nav-badge" aria-label={`${unreadCount} unread`}>
                {unreadCount}
              </span>
            )}
          </Link>
        ))}
      </div>
      <Link to="/profile-setup" className="row gap-12 account-link" title="Edit your profile">
        <div className="stack" style={{ gap: 2, alignItems: 'flex-end' }}>
          <p className="bold" style={{ fontSize: 17 }}>
            Sophia Laurent
          </p>
          <p className="muted" style={{ fontSize: 14 }}>
            McGill University · Verified
          </p>
        </div>
        <Avatar initials="S" />
      </Link>
    </nav>
  );
}
