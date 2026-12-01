import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AppNav } from '../components/AppNav';
import { Button, PageHeading, Status, TextLink } from '../components/ui';
import { useRoutes, useStore } from '../state/store';
import './Messages.css';

type ThreadId = 'quebec' | 'laurentians';

interface Msg {
  who: string;
  text: string;
  mine?: boolean;
}

const THREADS: Record<ThreadId, { pinnedTitle: string; pinnedWhen: string; pinnedMeta: string; dayLabel: string; placeholder: string; messages: Msg[] }> = {
  quebec: {
    pinnedTitle: 'PINNED · A day in Old Quebec',
    pinnedWhen: 'Nov 14 · 8:00 a.m. at McGill · Return 9:00 p.m.',
    pinnedMeta: 'CAD $90 each · 4 / 5 confirmed · Amélie organizing',
    dayLabel: 'Today · Members only',
    placeholder: 'Message your group…',
    messages: [
      { who: 'Amélie · Organizer · 9:10', text: 'Hi everyone! Let’s meet at Roddick Gates at 7:50 a.m. so we can leave at 8.' },
      { who: 'Noah · 9:12', text: 'Sounds great. I’ll bring a reusable water bottle and some snacks.' },
      { who: 'Sophia · You · 9:14', text: 'Excited to join! I’ve checked the plan and the $90 estimate.', mine: true },
      { who: 'Mei · 9:16', text: 'Perfect. Looking forward to exploring Old Quebec together.' },
    ],
  },
  laurentians: {
    pinnedTitle: 'PINNED · Laurentians cabin weekend',
    pinnedWhen: 'Dec 5–6 · McGill pickup · Weekend cabin stay',
    pinnedMeta: 'CAD $112.50 each · 4 / 5 confirmed · Sophia organizing',
    dayLabel: 'Today · Only confirmed trip members can view this chat',
    placeholder: 'Write a message to your trip…',
    messages: [
      { who: 'Sophia · You · Organizer · 9:10', text: 'Lucas has left the trip. Our total remains $450, now split between 4 travelers: $112.50 each.', mine: true },
      { who: 'Noah · 9:12', text: 'Thanks for the update. I’m reviewing the new estimate.' },
      { who: 'Amélie · 9:14', text: 'I can still make it. The cabin weekend sounds wonderful.' },
      { who: 'Mei · 9:16', text: 'Same here. Let’s keep all pickup details pinned in this chat.' },
    ],
  },
};

function Threads({ active }: { active: ThreadId }) {
  const { state } = useStore();
  const joined = state.quebecConfirmed;
  return (
    <aside className="card msg-threads">
      <p className="bold" style={{ fontSize: 24, lineHeight: 1.4 }}>
        Your trip chats
      </p>
      {joined && (
        <Link to="/messages" className={`msg-thread${active === 'quebec' ? ' active' : ''}`}>
          <span className="bold" style={{ fontSize: 19 }}>
            A day in Old Quebec · 4
          </span>
          <span className="muted" style={{ fontSize: 15 }}>
            Amélie: Meet at Roddick Gates!
          </span>
        </Link>
      )}
      <Link to="/messages/laurentians" className={`msg-thread${active === 'laurentians' ? ' active' : ''}`}>
        <span className="bold" style={{ fontSize: 19 }}>
          Laurentians cabin weekend · 4
        </span>
        <span className="bold" style={{ fontSize: 15, color: 'var(--warn-text)' }}>
          Cost updated · Action needed
        </span>
      </Link>
      <p className="body muted">One conversation for each trip. Your group joins after confirming.</p>
      <p className="bold" style={{ fontSize: 22, lineHeight: 1.4 }}>
        Planning together
      </p>
      <div className="stack gap-12 items-start">
        <Button to="/polls">Trip polls</Button>
        <Button to="/reviews">Trip reviews</Button>
      </div>
    </aside>
  );
}

function Chat({ id, detailsTo }: { id: ThreadId; detailsTo: string }) {
  const t = THREADS[id];
  const { state, set } = useStore();
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const sent = state.sent[id] ?? [];

  useEffect(() => {
    if (sent.length) endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [sent.length]);

  const send = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const now = new Date();
    const time = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
    set((s) => ({ sent: { ...s.sent, [id]: [...(s.sent[id] ?? []), { text, time }] } }));
    setDraft('');
  };

  return (
    <section className="card msg-chat" aria-label="Trip chat">
      <div className="msg-pinned">
        <p className="bold" style={{ fontSize: 16 }}>
          {t.pinnedTitle}
        </p>
        <p className="bold" style={{ fontSize: 20 }}>
          {t.pinnedWhen}
        </p>
        <p className="muted" style={{ fontSize: 17 }}>
          {t.pinnedMeta}
        </p>
        <TextLink to={detailsTo}>View trip details</TextLink>
      </div>
      <p className="caption">{t.dayLabel}</p>
      <div className="stack gap-12" aria-live="polite">
        {[...t.messages, ...sent.map((m) => ({ who: `Sophia · You · ${m.time}`, text: m.text, mine: true }))].map((m, i) => (
          <div key={i} className={`msg-bubble${m.mine ? ' mine' : ''}`}>
            <p className="bold" style={{ fontSize: 14 }}>
              {m.who}
            </p>
            <p style={{ fontSize: 18 }}>{m.text}</p>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <form className="msg-composer" onSubmit={send}>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t.placeholder} aria-label="Message" />
        <Link to="/polls" className="link" style={{ fontSize: 15 }}>
          Polls · Coming soon
        </Link>
        <button type="submit" className="btn btn-primary msg-send" disabled={!draft.trim()}>
          Send
        </button>
      </form>
    </section>
  );
}

/* ---------------- 12 Messages · Trip chat (4002:450) ---------------- */
export function Messages() {
  const { state } = useStore();
  const routes = useRoutes();
  return (
    <div className="page">
      <AppNav active="Messages" />
      <h1 className="h1">Messages</h1>
      <div className="row items-start gap-20 responsive-row">
        <Threads active="quebec" />
        {state.quebecConfirmed ? (
          <Chat id="quebec" detailsTo={routes.quebecDetails} />
        ) : (
          <section className="card grow" style={{ padding: 28 }}>
            <p className="bold" style={{ fontSize: 24, lineHeight: 1.45 }}>
              Join the trip to chat
            </p>
            <p style={{ fontSize: 17, lineHeight: 1.45 }}>Only confirmed members can access the Quebec City chat.</p>
            <Button className="btn-plan" to="/trips/quebec-city">
              Review Quebec City trip
            </Button>
          </section>
        )}
      </div>
    </div>
  );
}

/* ---------------- 12b Messages · Laurentians trip chat (4002:1887) ---------------- */
export function LaurentiansChat() {
  return (
    <div className="page">
      <AppNav active="Messages" />
      <PageHeading eyebrow="12 Messages · Trip chat" title="Good plans start with a conversation" lead="One trip. One thread. Everything your group needs, together." />
      <div className="row items-start gap-20 responsive-row">
        <Threads active="laurentians" />
        <Chat id="laurentians" detailsTo="/organizer/laurentians" />
      </div>
    </div>
  );
}

/* ---------------- 13 Notifications (4002:474) ---------------- */
export function Notifications() {
  const { state, set } = useStore();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const unread = state.notificationsRead ? 0 : state.quebecConfirmed ? 2 : 1;
  const showRead = filter === 'all';

  return (
    <div className="page">
      <AppNav active="Notifications" />
      <PageHeading eyebrow="13 Notifications" title="Stay in the loop" />
      <section className="card" style={{ padding: 28 }}>
        <div className="row gap-20" role="tablist" aria-label="Notification filter">
          <button type="button" role="tab" aria-selected={filter === 'all'} className={`notif-filter${filter === 'all' ? ' active' : ''}`} onClick={() => setFilter('all')}>
            All updates
          </button>
          <button type="button" role="tab" aria-selected={filter === 'unread'} className={`notif-filter${filter === 'unread' ? ' active' : ''}`} onClick={() => setFilter('unread')}>
            Unread · {unread}
          </button>
        </div>
        <div className="row between">
          <p className="bold" style={{ fontSize: 24, lineHeight: 1.4 }}>
            Today
          </p>
          {unread > 0 && <TextLink onClick={() => set({ notificationsRead: true })}>Mark all as read</TextLink>}
        </div>

        {(showRead || !state.notificationsRead) && (
          <div className="notif-alert">
            <p className="bold" style={{ fontSize: 25 }}>
              Lucas left · Your cost changed
            </p>
            <p style={{ fontSize: 18 }}>Laurentians cabin weekend · December 5–6</p>
            <p className="bold" style={{ fontSize: 32 }}>
              CAD $90 → CAD $112.50 per person
            </p>
            <p style={{ fontSize: 18 }}>The total is still $450. There are now 4 confirmed travelers instead of 5: $450 ÷ 4 = $112.50 each.</p>
            <p className="body muted">Review the new estimate before reconfirming. No payment has been collected.</p>
            <div>
              <Button to="/organizer/laurentians" onClick={() => set({ notificationsRead: true })}>
                Review change
              </Button>
            </div>
          </div>
        )}

        {state.quebecConfirmed && (showRead || !state.notificationsRead) && (
          <div className="stack gap-12">
            <p className="bold" style={{ fontSize: 22, lineHeight: 1.4 }}>
              You’re confirmed for Old Quebec
            </p>
            <div>
              <Button to="/messages">Open trip chat</Button>
            </div>
          </div>
        )}

        {showRead && (
          <div className="stack gap-4" style={{ lineHeight: 1.4 }}>
            <p className="bold" style={{ fontSize: 22 }}>
              Your university email is verified
            </p>
            <p className="muted" style={{ fontSize: 17 }}>
              Welcome to the McGill travel community. · 1 hour ago
            </p>
          </div>
        )}

        {filter === 'unread' && unread === 0 && <Status tone="neutral">You’re all caught up.</Status>}
      </section>
    </div>
  );
}
