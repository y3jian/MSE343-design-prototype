import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { AppNav } from '../components/AppNav';
import { Button, PageHeading, TextLink } from '../components/ui';
import { PEOPLE, getTrip } from '../data/trips';
import { money, useDerived, useStore, useTrip, useTrips, type Notice } from '../state/store';
import './Messages.css';

interface Msg {
  who: string;
  text: string;
  mine?: boolean;
}

interface Thread {
  id: string;
  title: string;
  people: number;
  preview: string;
  alert?: string;
  pinned: { title: string; when: string; meta: string; detailsTo: string };
  messages: Msg[];
}

/** Trip chats Sophia can open: every confirmed trip + the trip she organizes. */
function useThreads(): Thread[] {
  const trips = useTrips();
  const { cabinConfirmed, cabinPerPerson } = useDerived();
  const { state } = useStore();
  const joined: Thread[] = trips
    .filter((v) => v.status === 'confirmed')
    .map((v) => {
      const org = PEOPLE[v.trip.organizerId];
      const orgFirst = org.name.split(' ')[0];
      const isQuebec = v.trip.id === 'quebec-city';
      return {
        id: v.trip.id,
        title: v.trip.title,
        people: v.confirmed,
        preview: `${orgFirst}: Meet at Roddick Gates!`,
        pinned: {
          title: `PINNED · ${v.trip.title}`,
          when: `${v.trip.shortDate} · ${v.trip.schedule}`,
          meta: `CAD $${v.perPerson} each · ${v.confirmed} / ${v.trip.max} confirmed · ${orgFirst} organizing`,
          detailsTo: `/trips/${v.trip.id}`,
        },
        messages: isQuebec
          ? [
              { who: `${orgFirst} · Organizer · 9:10`, text: 'Hi everyone! Let’s meet at Roddick Gates at 7:50 a.m. so we can leave at 8.' },
              { who: 'Noah · 9:12', text: 'Sounds great. I’ll bring a reusable water bottle and some snacks.' },
              { who: 'Mei · 9:16', text: 'Perfect. Looking forward to exploring Old Quebec together.' },
              { who: `${orgFirst} · Organizer · just now`, text: 'Welcome Sophia! 🎉 Pickup details are pinned above.' },
            ]
          : [
              { who: `${orgFirst} · Organizer · 9:10`, text: `Hi all! Meet at Roddick Gates by ${v.trip.itinerary[0].time}. Bring layers — it gets cold.` },
              { who: `${orgFirst} · Organizer · just now`, text: 'Welcome Sophia! Glad you could join us.' },
            ],
      };
    });
  const cabin: Thread = {
    id: 'laurentians-cabin',
    title: 'Laurentians cabin weekend',
    people: cabinConfirmed,
    preview: state.julesOffered ? 'Jules joined · back to $90 each' : 'Cost updated · $112.50 each',
    alert: state.julesOffered ? undefined : 'Cost updated · Action needed',
    pinned: {
      title: 'PINNED · Laurentians cabin weekend',
      when: 'Dec 5–6 · McGill pickup · Weekend cabin stay',
      meta: `CAD ${money(cabinPerPerson)} each · ${cabinConfirmed} / 5 confirmed · You’re organizing`,
      detailsTo: '/organizer/laurentians',
    },
    messages: [
      { who: 'Sophia · You · Organizer · 9:10', text: 'Lucas has left the trip. Our total remains $450, now split between 4 travelers: $112.50 each.', mine: true },
      { who: 'Noah · 9:12', text: 'Thanks for the update. I’m reviewing the new estimate.' },
      { who: 'Amélie · 9:14', text: 'I can still make it. The cabin weekend sounds wonderful.' },
      { who: 'Mei · 9:16', text: 'Same here. Let’s keep all pickup details pinned in this chat.' },
      ...(state.julesOffered ? [{ who: 'Jules · just now', text: 'Thanks for the spot! Happy to join — see you all on the 5th.' }] : []),
    ],
  };
  return [...joined, cabin];
}

function Threads({ threads, active }: { threads: Thread[]; active?: string }) {
  return (
    <aside className="card msg-threads" aria-label="Your trip chats">
      <p className="bold" style={{ fontSize: 22, lineHeight: 1.4 }}>
        Your trip chats
      </p>
      <nav className="stack gap-8">
        {threads.map((t) => (
          <Link key={t.id} to={`/messages/${t.id}`} className={`msg-thread${active === t.id ? ' active' : ''}`} aria-current={active === t.id ? 'page' : undefined}>
            <span className="bold" style={{ fontSize: 17 }}>
              {t.title} · {t.people}
            </span>
            <span className={t.alert ? 'bold' : 'muted'} style={{ fontSize: 14, color: t.alert ? 'var(--warn-text)' : undefined }}>
              {t.alert ?? t.preview}
            </span>
          </Link>
        ))}
      </nav>
      <p className="caption">One conversation per trip. Students join the chat when they confirm their place.</p>
      <div className="divider" />
      <p className="bold" style={{ fontSize: 17 }}>
        Planning together
      </p>
      <div className="stack gap-8 items-start">
        <TextLink to="/polls">Trip polls · Coming soon</TextLink>
        <TextLink to="/reviews">Trip reviews · Coming soon</TextLink>
      </div>
    </aside>
  );
}

function Chat({ thread }: { thread: Thread }) {
  const { state, set } = useStore();
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const sent = state.sent[thread.id] ?? [];

  useEffect(() => {
    if (sent.length) endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [sent.length]);

  const send = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const now = new Date();
    const time = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
    set((s) => ({ sent: { ...s.sent, [thread.id]: [...(s.sent[thread.id] ?? []), { text, time }] } }));
    setDraft('');
  };

  return (
    <section className="card msg-chat" aria-label={`${thread.title} chat`}>
      <div className="msg-pinned">
        <p className="bold" style={{ fontSize: 14, color: 'var(--muted)' }}>
          📌 {thread.pinned.title}
        </p>
        <p className="bold" style={{ fontSize: 19 }}>
          {thread.pinned.when}
        </p>
        <p className="muted" style={{ fontSize: 16 }}>
          {thread.pinned.meta}
        </p>
        <TextLink to={thread.pinned.detailsTo}>View trip details →</TextLink>
      </div>
      <p className="caption">Today · Only confirmed trip members can see this chat</p>
      <div className="stack gap-12" aria-live="polite">
        {[...thread.messages, ...sent.map((m) => ({ who: `Sophia · You · ${m.time}`, text: m.text, mine: true }))].map((m, i) => (
          <div key={i} className={`msg-bubble${m.mine ? ' mine' : ''}`}>
            <p className="bold" style={{ fontSize: 13 }}>
              {m.who}
            </p>
            <p style={{ fontSize: 17 }}>{m.text}</p>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <form className="msg-composer" onSubmit={send}>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Message your group…" aria-label="Message" />
        <button type="submit" className="btn btn-primary msg-send" disabled={!draft.trim()}>
          Send
        </button>
      </form>
    </section>
  );
}

/* ---------------- 12 / 12b Messages ---------------- */
export function Messages() {
  const { id } = useParams();
  const threads = useThreads();
  const lockedTrip = useTrip(id);

  if (!id) return <Navigate to={`/messages/${threads[0].id}`} replace />;
  const thread = threads.find((t) => t.id === id);

  let body: ReactNode;
  if (thread) body = <Chat thread={thread} />;
  else if (lockedTrip)
    body = (
      <section className="card grow msg-locked" style={{ padding: 28 }}>
        <p className="bold" style={{ fontSize: 24, lineHeight: 1.45 }}>
          🔒 Join the trip to chat
        </p>
        <p style={{ fontSize: 17, lineHeight: 1.45 }}>Only confirmed members can open the {lockedTrip.trip.title} chat. Saving a trip as interested doesn’t unlock it.</p>
        <div>
          <Button to={`/trips/${lockedTrip.trip.id}`}>Review {lockedTrip.trip.city} trip</Button>
        </div>
      </section>
    );
  else return <Navigate to="/messages" replace />;

  return (
    <div className="page">
      <AppNav active="Messages" />
      <PageHeading eyebrow="Messages" title={thread ? thread.title : 'Messages'} lead="One trip. One thread. Everything your group needs, together." />
      <div className="row items-start gap-20 responsive-row">
        <Threads threads={threads} active={id} />
        {body}
      </div>
    </div>
  );
}

/* ---------------- 13 Notifications ---------------- */
function describe(n: Notice): { title: string; body?: string; action?: { label: string; to: string }; tone?: 'warn' | 'success' } {
  const trip = getTrip(n.tripId);
  switch (n.kind) {
    case 'cost-change':
      return {
        title: 'Lucas left · Your cost changed',
        body: 'Laurentians cabin weekend · The $450 total is now split 4 ways instead of 5: CAD $90 → $112.50 per person. Review the change or offer the place to the waitlist.',
        action: { label: 'Review change', to: '/organizer/laurentians' },
        tone: 'warn',
      };
    case 'verified':
      return { title: 'Your university email is verified', body: 'Welcome to the McGill travel community.' };
    case 'joined':
      return { title: `You’re confirmed for ${trip?.title}`, body: 'The organizer has been notified and the trip chat is open.', action: { label: 'Open trip chat', to: `/messages/${trip?.id}` }, tone: 'success' };
    case 'left':
      return { title: `You left ${trip?.title}`, body: 'The organizer was notified and your place was released. It’s listed under My trips · Declined.', action: { label: 'View trip', to: `/trips/${trip?.id}` } };
    case 'waitlisted':
      return { title: `You’re on the waitlist for ${trip?.title}`, body: 'We’ll let you know as soon as a place opens. No place is held yet.', action: { label: 'View trip', to: `/trips/${trip?.id}` } };
    case 'published':
      return { title: 'Your trip is published', body: 'Verified students can now find and join it.', action: { label: 'View in Organizing', to: '/my-trips/organizing' }, tone: 'success' };
    case 'organizer-confirmed':
      return { title: 'You confirmed Laurentians cabin weekend', body: 'Everyone in the group has been notified.', action: { label: 'Manage trip', to: '/organizer/laurentians' }, tone: 'success' };
    case 'organizer-closed':
      return { title: 'Laurentians cabin weekend is closed to new joins', action: { label: 'Manage trip', to: '/organizer/laurentians' } };
    case 'spot-accepted':
      return { title: 'Jules accepted the open place', body: 'Laurentians cabin weekend is back to 5 travelers · CAD $90 each.', action: { label: 'Open trip chat', to: '/messages/laurentians-cabin' }, tone: 'success' };
    default:
      return { title: 'Update' };
  }
}

export function Notifications() {
  const { state, set } = useStore();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const unread = state.notifications.filter((n) => !n.read).length;
  const list = state.notifications.filter((n) => filter === 'all' || !n.read);
  const markRead = (id: string) => set((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) }));

  return (
    <div className="page">
      <AppNav active="Notifications" />
      <PageHeading eyebrow="Notifications" title="Stay in the loop" lead="Cost changes, confirmations and waitlist updates for every trip you’re part of." />
      <section className="card" style={{ padding: 28 }}>
        <div className="row between gap-16 wrap">
          <div className="mt-filters" role="tablist" aria-label="Notification filter">
            <button type="button" role="tab" aria-selected={filter === 'all'} className={`mt-filter${filter === 'all' ? ' active' : ''}`} onClick={() => setFilter('all')}>
              All updates
            </button>
            <button type="button" role="tab" aria-selected={filter === 'unread'} className={`mt-filter${filter === 'unread' ? ' active' : ''}`} onClick={() => setFilter('unread')}>
              Unread · {unread}
            </button>
          </div>
          {unread > 0 && <TextLink onClick={() => set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) }))}>Mark all as read</TextLink>}
        </div>

        {list.length === 0 && <p className="lead">You’re all caught up.</p>}
        <ul className="notif-list">
          {list.map((n) => {
            const d = describe(n);
            return (
              <li key={n.id} className={`notif${n.read ? '' : ' unread'}${d.tone ? ' ' + d.tone : ''}`}>
                {!n.read && <span className="notif-dot" aria-label="Unread" />}
                <div className="stack gap-4 grow">
                  <p className="bold" style={{ fontSize: 19 }}>
                    {d.title}
                  </p>
                  {d.body && <p style={{ fontSize: 16, lineHeight: 1.4 }}>{d.body}</p>}
                  <p className="caption">{n.time}</p>
                </div>
                {d.action && (
                  <Button
                    variant={n.read ? 'secondary' : 'primary'}
                    className="btn-sm"
                    onClick={() => {
                      markRead(n.id);
                      navigate(d.action!.to);
                    }}
                  >
                    {d.action.label}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
