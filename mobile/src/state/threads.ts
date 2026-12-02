import { PEOPLE } from '../data/trips';
import { money, useDerived, useStore, useTrips } from './store';

export interface Msg {
  who: string;
  text: string;
  mine?: boolean;
}

export interface Thread {
  id: string;
  title: string;
  people: number;
  preview: string;
  alert?: string;
  pinned: { when: string; meta: string; detailsTo: string };
  messages: Msg[];
}

/** Trip chats Sophia can open: every confirmed trip + the trip she organizes. */
export function useThreads(): Thread[] {
  const trips = useTrips();
  const { cabinConfirmed, cabinPerPerson, cabinAcceptances, cabinIncreaseResolved } = useDerived();
  const waitingOn = cabinAcceptances.filter((a) => !a.accepted).length;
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
        preview: `${orgFirst}: Welcome Sophia! Glad you could join us.`,
        pinned: {
          when: `Meet ${v.trip.meet.place} · ${v.trip.meet.time} (leaves ${v.trip.meet.leave})`,
          meta: `${v.trip.dateLabel} · CAD ${money(v.perPerson)} each · ${v.confirmed} of ${v.trip.max} going · ${orgFirst} organizing`,
          detailsTo: `/trip/${v.trip.id}`,
        },
        messages: isQuebec
          ? [
              { who: `${orgFirst} · Organizer · 9:10`, text: `Hi everyone! Let’s meet at ${v.trip.meet.place} at ${v.trip.meet.time} so we can leave at ${v.trip.meet.leave}.` },
              { who: 'Noah · 9:12', text: 'Sounds great. I’ll bring a reusable water bottle and some snacks.' },
              { who: 'Mei · 9:16', text: 'Perfect. Looking forward to exploring Old Quebec together.' },
              { who: `${orgFirst} · Organizer · just now`, text: 'Welcome Sophia! The meeting point is pinned above.' },
            ]
          : [
              { who: `${orgFirst} · Organizer · 9:10`, text: `Hi all! Meet at ${v.trip.meet.place} at ${v.trip.meet.time}. Bring layers — it gets cold.` },
              { who: `${orgFirst} · Organizer · just now`, text: 'Welcome Sophia! Glad you could join us.' },
            ],
      };
    });
  const cabin: Thread = {
    id: 'laurentians-cabin',
    title: 'Laurentians cabin weekend',
    people: cabinConfirmed,
    preview: state.julesOffered ? 'Jules: Thanks for the spot! See you all on the 5th.' : 'Mei: Accepted too. The meeting point is pinned above.',
    alert: cabinIncreaseResolved ? undefined : `New $112.50 share · ${waitingOn} still to accept`,
    pinned: {
      when: 'Meet Roddick Gates, McGill · Fri Dec 5, 4:00 p.m. (leaves 4:15 p.m.)',
      meta: `CAD ${money(cabinPerPerson)} each · ${cabinConfirmed} / 5 confirmed · You’re organizing`,
      detailsTo: '/organizer',
    },
    messages: [
      {
        who: 'Sophia · You · Organizer · 9:10',
        text: 'Lucas has left the trip. Our total stays $450, which would be $112.50 each for the 4 of us. Please accept or decline the new share in the app — nothing changes until everyone has answered.',
        mine: true,
      },
      { who: 'Noah · 9:12', text: 'Accepted — still in!' },
      { who: 'Amélie · 9:14', text: 'I need to check my budget for December — I’ll answer by tomorrow.' },
      { who: 'Mei · 9:16', text: 'Accepted too. The meeting point is pinned above.' },
      ...(state.julesOffered ? [{ who: 'Jules · just now', text: 'Thanks for the spot! Happy to join — see you all on the 5th.' }] : []),
    ],
  };
  return [...joined, cabin];
}
