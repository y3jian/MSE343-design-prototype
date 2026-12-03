/**
 * Sample data for the prototype. Every screen reads trips and people from here so that
 * search results, Discover, trip details, My trips and Messages always agree (M2 walkthrough
 * step 7: "It opens a Quebec City trip … she can't tell if she opened the right trip").
 */

/** A bundled image: what require('…jpg') returns. */
export type Photo = number;

/** Destination photos, keyed by trip id (same files as the web prototype). */
const PHOTOS: Record<string, Photo> = {
  'quebec-city': require('../../assets/trips/quebec-city.jpg'),
  'laurentians-day': require('../../assets/trips/laurentians-day.jpg'),
  'laurentians-cabin': require('../../assets/trips/laurentians-cabin.jpg'),
  'mont-saint-hilaire': require('../../assets/trips/mont-saint-hilaire.jpg'),
  'mont-tremblant': require('../../assets/trips/mont-tremblant.jpg'),
  ottawa: require('../../assets/trips/ottawa.jpg'),
};
export function tripPhoto(id: string): Photo | undefined {
  return PHOTOS[id];
}

export type Experience = 'Culture' | 'Outdoors' | 'Food' | 'Adventure' | 'Nature';
export type Duration = 'Day trip' | 'Weekend' | '1 week+';

export interface Person {
  id: string;
  name: string;
  initial: string;
  university: string;
  program: string;
  exchange: boolean;
  term: string;
  bio: string;
  interests: string[];
  style: string;
  tripsJoined: number;
  tripsOrganized: number;
  memberSince: string;
  from: string;
  languages: string;
}

/** One line of the shared group budget. Everyone going splits the total evenly (M2 conceptual model). */
export interface CostLine {
  label: string;
  total: number; // CAD for the whole group
}

/** Where and when the group meets — one source for the hero, itinerary, join dialog and chat pin. */
export interface MeetPoint {
  place: string; // "Roddick Gates, McGill"
  time: string; // "7:50 a.m."
  leave: string; // "8:00 a.m."
  back: string; // "Back in Montreal by 9:00 p.m."
}

export interface Trip {
  id: string;
  title: string;
  destination: string;
  city: string;
  date: string; // ISO
  dateLabel: string; // "Saturday, November 14"
  shortDate: string; // "Nov 14"
  meet: MeetPoint;
  duration: Duration;
  km: number;
  experiences: Experience[];
  tags: string[];
  organizerId: string;
  memberIds: string[]; // confirmed, organizer included
  interestedCount: number;
  waitlistAhead: number;
  min: number;
  max: number;
  joinBy: string;
  costs: CostLine[];
  excluded: string;
  itinerary: { time: string; what: string; note?: string }[];
  transport: { title: string; detail: string };
  /** Practical notes for students new to Québec (F21). */
  goodToKnow: string[];
  image?: Photo;
  tone: string; // hero gradient when there is no photo
}

export const ME = { id: 'sophia', name: 'Sophia Laurent', initial: 'S', budgetMax: 120 };

export const PEOPLE: Record<string, Person> = {
  amelie: {
    id: 'amelie',
    name: 'Amélie Roy',
    initial: 'A',
    university: 'McGill University',
    program: 'MA History',
    exchange: false,
    term: 'Fall 2026',
    bio: 'I’m always up for historic streets, a good café and a day outside Montreal. I like clear plans, shared costs and a little room to explore.',
    interests: ['Culture', 'Food', 'Day trips'],
    style: 'Budget-conscious · Small groups · Thoughtful planning',
    tripsJoined: 6,
    tripsOrganized: 3,
    memberSince: '2025',
    from: 'Montreal, QC',
    languages: 'French, English',
  },
  noah: {
    id: 'noah',
    name: 'Noah Patel',
    initial: 'N',
    university: 'McGill University',
    program: 'BEng Mechanical · Year 3',
    exchange: false,
    term: 'Fall 2026',
    bio: 'Weekend hiker and amateur photographer. Happy to bring snacks and keep the group on schedule.',
    interests: ['Outdoors', 'Nature', 'Photography'],
    style: 'Early starts · Active days · Shared driving',
    tripsJoined: 4,
    tripsOrganized: 1,
    memberSince: '2025',
    from: 'Toronto, ON',
    languages: 'English, Gujarati',
  },
  mei: {
    id: 'mei',
    name: 'Mei Lin',
    initial: 'M',
    university: 'McGill University',
    program: 'BCom · Exchange from NUS',
    exchange: true,
    term: 'Fall 2026',
    bio: 'On exchange for one term and trying to see as much of Québec as I can before December.',
    interests: ['Culture', 'Food', 'Nature'],
    style: 'Flexible · Loves local food · Small groups',
    tripsJoined: 3,
    tripsOrganized: 1,
    memberSince: '2026',
    from: 'Singapore',
    languages: 'English, Mandarin',
  },
  emma: {
    id: 'emma',
    name: 'Emma Chen',
    initial: 'E',
    university: 'McGill University',
    program: 'BSc Biology · Year 2',
    exchange: false,
    term: 'Fall 2026',
    bio: 'Looking for low-key day trips with good views.',
    interests: ['Nature', 'Outdoors'],
    style: 'Relaxed pace',
    tripsJoined: 1,
    tripsOrganized: 0,
    memberSince: '2026',
    from: 'Vancouver, BC',
    languages: 'English, Cantonese',
  },
  omar: {
    id: 'omar',
    name: 'Omar Haddad',
    initial: 'O',
    university: 'McGill University',
    program: 'BA Economics · Exchange',
    exchange: true,
    term: 'Fall 2026',
    bio: 'Skier, coffee person, always checks the weather twice.',
    interests: ['Adventure', 'Outdoors'],
    style: 'Active · Organised',
    tripsJoined: 5,
    tripsOrganized: 0,
    memberSince: '2026',
    from: 'Beirut, Lebanon',
    languages: 'Arabic, French, English',
  },
  chloe: {
    id: 'chloe',
    name: 'Chloé Gagnon',
    initial: 'C',
    university: 'McGill University',
    program: 'BSc Psychology · Year 4',
    exchange: false,
    term: 'Fall 2026',
    bio: 'Local Montrealer who likes showing exchange students around.',
    interests: ['Culture', 'Nature'],
    style: 'Social · Planner',
    tripsJoined: 7,
    tripsOrganized: 2,
    memberSince: '2024',
    from: 'Montreal, QC',
    languages: 'French, English',
  },
  ravi: {
    id: 'ravi',
    name: 'Ravi Sharma',
    initial: 'R',
    university: 'McGill University',
    program: 'MEng Software',
    exchange: false,
    term: 'Fall 2026',
    bio: 'First winter in Canada, so I want to see the mountains.',
    interests: ['Adventure', 'Nature'],
    style: 'Curious · Budget-aware',
    tripsJoined: 2,
    tripsOrganized: 0,
    memberSince: '2026',
    from: 'Bangalore, India',
    languages: 'English, Kannada, Hindi',
  },
  hana: {
    id: 'hana',
    name: 'Hana Kim',
    initial: 'H',
    university: 'McGill University',
    program: 'BA Linguistics · Exchange from Korea Univ.',
    exchange: true,
    term: 'Fall 2026',
    bio: 'Practising my French one road trip at a time.',
    interests: ['Culture', 'Food'],
    style: 'Easygoing',
    tripsJoined: 3,
    tripsOrganized: 0,
    memberSince: '2026',
    from: 'Seoul, South Korea',
    languages: 'Korean, English, French (learning)',
  },
};

export const TRIPS: Trip[] = [
  {
    id: 'quebec-city',
    title: 'A day in Old Quebec',
    destination: 'Quebec City, QC',
    city: 'Quebec City',
    date: '2026-11-14',
    dateLabel: 'Saturday, November 14',
    shortDate: 'Nov 14',
    meet: { place: 'Roddick Gates, McGill', time: '7:50 a.m.', leave: '8:00 a.m.', back: 'Back in Montreal by 9:00 p.m.' },
    duration: 'Day trip',
    km: 255,
    experiences: ['Culture', 'Food'],
    tags: ['Popular', 'Culture'],
    organizerId: 'amelie',
    memberIds: ['amelie', 'noah', 'mei'],
    interestedCount: 1,
    waitlistAhead: 0,
    min: 3,
    max: 5,
    joinBy: 'Nov 10',
    costs: [
      { label: 'Transport · fuel & parking', total: 160 },
      { label: 'Food allowance', total: 120 },
      { label: 'Activities / admission', total: 80 },
      { label: 'Accommodation · day trip', total: 0 },
    ],
    excluded: 'Shopping and extra snacks',
    itinerary: [
      { time: '8:00 a.m.', what: 'Leave Montreal together' },
      { time: '11:00 a.m.', what: 'Old Quebec & viewpoints' },
      { time: '1:00 p.m.', what: 'Lunch & free time' },
      { time: '6:00 p.m.', what: 'Return to Montreal · Arrive 9 p.m.' },
    ],
    transport: { title: 'Agreed carpool', detail: 'Amélie drives · $160 fuel & parking, split by everyone going' },
    goodToKnow: [
      'Mid-November is around 0–5 °C: bring a warm layer and comfortable walking shoes.',
      'Bring your student ID. Several museums in Old Quebec give student discounts.',
      'Lunch for $30 is realistic at a bistro; the market is cheaper.',
    ],
    tone: 'linear-gradient(135deg, #1e3a5f, #3b6b8f)',
  },
  {
    id: 'laurentians-day',
    title: 'A day in the Laurentians',
    destination: 'Saint-Sauveur, QC',
    city: 'the Laurentians',
    date: '2026-11-14',
    dateLabel: 'Saturday, November 14',
    shortDate: 'Nov 14',
    meet: { place: 'Roddick Gates, McGill', time: '7:50 a.m.', leave: '8:00 a.m.', back: 'Back in Montreal by 7:00 p.m.' },
    duration: 'Day trip',
    km: 75,
    experiences: ['Nature', 'Outdoors'],
    tags: ['Nature', 'Scenic'],
    organizerId: 'chloe',
    memberIds: ['chloe', 'emma', 'hana'],
    interestedCount: 2,
    waitlistAhead: 0,
    min: 3,
    max: 5,
    joinBy: 'Nov 11',
    costs: [
      { label: 'Transport · car rental share', total: 220 },
      { label: 'Food allowance', total: 120 },
      { label: 'Activities / admission', total: 80 },
      { label: 'Accommodation · day trip', total: 0 },
    ],
    excluded: 'Ski or spa passes',
    itinerary: [
      { time: '8:00 a.m.', what: 'Leave Montreal together' },
      { time: '10:00 a.m.', what: 'Village walk and scenic stops' },
      { time: '1:00 p.m.', what: 'Lunch together' },
      { time: '6:00 p.m.', what: 'Return to Montreal' },
    ],
    transport: { title: 'Rental car', detail: 'Chloé drives · $220 rental & fuel, split by everyone going' },
    goodToKnow: [
      'The village is hilly, so wear shoes you can walk in all day.',
      'Most shops take cards, but bring a little cash for the market.',
      "It's noticeably colder than Montreal: pack a hat and gloves.",
    ],
    tone: 'linear-gradient(135deg, #1f4d3a, #4c8a5e)',
  },
  {
    id: 'mont-saint-hilaire',
    title: 'Mont-Saint-Hilaire hike',
    destination: 'Mont-Saint-Hilaire, QC',
    city: 'Mont-Saint-Hilaire',
    date: '2026-11-14',
    dateLabel: 'Saturday, November 14',
    shortDate: 'Nov 14',
    meet: { place: 'McGill metro, De Maisonneuve exit', time: '7:45 a.m.', leave: '8:00 a.m.', back: 'Back in Montreal by 5:00 p.m.' },
    duration: 'Day trip',
    km: 32,
    experiences: ['Outdoors', 'Nature'],
    tags: ['Full trip', 'Outdoors'],
    organizerId: 'noah',
    memberIds: ['noah', 'ravi', 'omar', 'amelie', 'emma'],
    interestedCount: 2,
    waitlistAhead: 1,
    min: 3,
    max: 5,
    joinBy: 'Nov 12',
    costs: [
      { label: 'Transport · train & bus', total: 100 },
      { label: 'Food · picnic', total: 100 },
      { label: 'Activities · park entry', total: 60 },
      { label: 'Accommodation · day trip', total: 0 },
    ],
    excluded: 'Hiking gear rental',
    itinerary: [
      { time: '8:00 a.m.', what: 'Train from Montreal' },
      { time: '9:00 a.m.', what: 'Trailhead and safety briefing' },
      { time: '12:00 p.m.', what: 'Picnic and summit views' },
      { time: '5:00 p.m.', what: 'Return to Montreal' },
    ],
    transport: { title: 'Public transit', detail: 'exo train + local bus · about $25 return each' },
    goodToKnow: [
      'The trail is about 3 hours return with some steep, icy sections in November.',
      "Pack water and the picnic. There's no café at the summit.",
      'Bring your student card for the reduced park entry.',
    ],
    tone: 'linear-gradient(135deg, #5b3a1e, #a0703b)',
  },
  {
    id: 'mont-tremblant',
    title: 'Mont-Tremblant escape',
    destination: 'Mont-Tremblant, QC',
    city: 'Mont-Tremblant',
    date: '2026-11-28',
    dateLabel: 'Saturday, November 28',
    shortDate: 'Nov 28',
    meet: { place: 'Roddick Gates, McGill', time: '7:20 a.m.', leave: '7:30 a.m.', back: 'Back in Montreal by 8:00 p.m.' },
    duration: 'Day trip',
    km: 110,
    experiences: ['Nature', 'Adventure'],
    tags: ['Full trip', 'Nature'],
    organizerId: 'mei',
    memberIds: ['mei', 'omar', 'chloe', 'ravi', 'hana', 'emma'],
    interestedCount: 1,
    waitlistAhead: 1,
    min: 4,
    max: 6,
    joinBy: 'Nov 23',
    costs: [
      { label: 'Transport · minivan share', total: 270 },
      { label: 'Food allowance', total: 210 },
      { label: 'Activities · gondola', total: 180 },
      { label: 'Accommodation · day trip', total: 0 },
    ],
    excluded: 'Ski lift tickets',
    itinerary: [
      { time: '7:30 a.m.', what: 'Leave Montreal together' },
      { time: '10:00 a.m.', what: 'Village & gondola ride' },
      { time: '1:00 p.m.', what: 'Lunch in the pedestrian village' },
      { time: '5:30 p.m.', what: 'Return to Montreal' },
    ],
    transport: { title: 'Rented minivan', detail: 'Mei drives · $270 van rental & fuel, split by everyone going' },
    goodToKnow: [
      'The gondola is included; ski lift tickets are not.',
      'Late November can be −5 °C at the summit, so dress in layers.',
      'Prices in the village are resort prices; the food allowance covers one meal.',
    ],
    tone: 'linear-gradient(135deg, #23315c, #5a6fb0)',
  },
];

for (const t of TRIPS) t.image = tripPhoto(t.id);

export function getTrip(id: string | undefined) {
  return TRIPS.find((t) => t.id === id);
}

export function groupTotal(trip: Trip) {
  return trip.costs.reduce((s, c) => s + c.total, 0);
}

export const EMAIL = 'sophia.laurent@mail.mcgill.ca';

/** The rule behind every share shown in the app (F2/F3). Shown wherever a price is committed to. */
export const SHARE_RULE = 'If the group total ever goes up, nothing changes for you until you accept the new share. You can also leave.';
