/**
 * Trip stories for Discover: students post the trip they went on, tag the place, and share
 * the itinerary and what it actually cost, so others can copy it or join the next one.
 */
import { tripPhoto, type Photo } from './trips';
const POST_PHOTOS: Record<string, Photo> = {
  'laurentians-lake': require('../../assets/posts/laurentians-lake.jpg'),
  'mont-saint-hilaire-winter': require('../../assets/posts/mont-saint-hilaire-winter.jpg'),
  'mont-tremblant-village': require('../../assets/posts/mont-tremblant-village.jpg'),
  'ottawa-river': require('../../assets/posts/ottawa-river.jpg'),
  'saint-sauveur-slopes': require('../../assets/posts/saint-sauveur-slopes.jpg'),
};
const postPhoto = (name: string) => POST_PHOTOS[name];
const photos = (...srcs: (Photo | undefined)[]) => srcs.filter((s): s is Photo => Boolean(s));

export type PostKind = 'Day trip' | 'Weekend';

export interface ItineraryStop {
  time: string;
  title: string;
  note?: string;
}
export interface CostLine {
  label: string;
  amount: number;
}
export interface PostComment {
  id: string;
  author: string; // person id, or 'sophia' for the signed-in user
  text: string;
  ago: string;
}
export interface Post {
  id: string;
  author: string;
  place: string;
  region: string;
  km: number;
  tripId?: string; // an open trip to the same place, if there is one
  /** What to type into Find trips for this place (defaults to `place`). */
  search?: string;
  when: string;
  ago: string;
  kind: PostKind;
  groupSize: number;
  photos: Photo[];
  caption: string;
  tags: string[];
  likes: number;
  saves: number;
  itinerary: ItineraryStop[];
  costs: CostLine[]; // per person, CAD
  tip?: string;
  comments: PostComment[];
}

export const perPersonCost = (p: Post) => p.costs.reduce((s, c) => s + c.amount, 0);

/** Photos people can pick from when sharing their own trip in the prototype. */
export const PHOTO_LIBRARY: { label: string; src: Photo }[] = [
  { label: 'Quebec City', src: tripPhoto('quebec-city')! },
  { label: 'Saint-Sauveur', src: tripPhoto('laurentians-day')! },
  { label: 'Mont-Saint-Hilaire', src: tripPhoto('mont-saint-hilaire')! },
  { label: 'Mont-Tremblant', src: tripPhoto('mont-tremblant')! },
  { label: 'Laurentians lake', src: tripPhoto('laurentians-cabin')! },
  { label: 'Ottawa', src: tripPhoto('ottawa')! },
].filter((p) => p.src);

export const POSTS: Post[] = [
  {
    id: 'p-tremblant',
    author: 'omar',
    place: 'Mont-Tremblant',
    region: 'Laurentides, QC',
    km: 130,
    tripId: 'mont-tremblant',
    when: 'Oct 18–19',
    ago: '2h',
    kind: 'Weekend',
    groupSize: 4,
    photos: photos(tripPhoto('mont-tremblant'), postPhoto('mont-tremblant-village')),
    caption: 'Peak colours on the gondola, poutine in the village, and a lake swim that was a terrible idea in October. 10/10 would freeze again.',
    tags: ['Outdoors', 'Adventure', 'Fall colours'],
    likes: 214,
    saves: 38,
    itinerary: [
      { time: 'Sat 7:30', title: 'Leave McGill by rental car', note: 'Split 4 ways, ~2h drive' },
      { time: 'Sat 10:00', title: 'Gondola to the summit', note: 'Student price with ID' },
      { time: 'Sat 13:00', title: 'Lunch in the pedestrian village' },
      { time: 'Sat 16:00', title: 'Lac-Tremblant beach', note: 'Very cold, very worth it' },
      { time: 'Sun 9:00', title: 'Trail hike in Parc national', note: '6 km loop, moderate' },
      { time: 'Sun 17:00', title: 'Back in Montreal' },
    ],
    costs: [
      { label: 'Car rental + gas', amount: 42 },
      { label: 'Shared Airbnb (1 night)', amount: 48 },
      { label: 'Gondola', amount: 21 },
      { label: 'Food', amount: 35 },
      { label: 'Park entry', amount: 10 },
    ],
    tip: 'Book the Airbnb outside the resort village. Same distance, half the price.',
    comments: [
      { id: 'c1', author: 'ravi', text: 'How cold was the lake actually 😅', ago: '1h' },
      { id: 'c2', author: 'omar', text: '@Ravi like 9°C. Do it anyway.', ago: '58m' },
      { id: 'c3', author: 'hana', text: 'Saving this for winter break!', ago: '20m' },
    ],
  },
  {
    id: 'p-quebec',
    search: 'Quebec City',
    author: 'mei',
    place: 'Old Quebec',
    region: 'Quebec City, QC',
    km: 255,
    tripId: 'quebec-city',
    when: 'Oct 25',
    ago: '5h',
    kind: 'Day trip',
    groupSize: 5,
    photos: photos(tripPhoto('quebec-city')),
    caption: 'Did Quebec City as a day trip from Montreal and honestly it works! Long day, but the Château at golden hour made up for the 5am alarm.',
    tags: ['Culture', 'Food', 'History'],
    likes: 342,
    saves: 91,
    itinerary: [
      { time: '6:30', title: 'Orléans Express from Montreal', note: 'Booked 2 weeks ahead' },
      { time: '10:00', title: 'Petit Champlain & funicular' },
      { time: '12:30', title: 'Lunch at a crêperie on Rue Saint-Jean' },
      { time: '14:00', title: 'Plains of Abraham walk' },
      { time: '17:30', title: 'Terrasse Dufferin at sunset' },
      { time: '19:00', title: 'Bus back to Montreal' },
    ],
    costs: [
      { label: 'Bus return', amount: 58 },
      { label: 'Food', amount: 30 },
      { label: 'Funicular', amount: 5 },
    ],
    tip: 'Buy bus tickets early. Prices nearly double the week of.',
    comments: [
      { id: 'c1', author: 'chloe', text: 'Next time try the cider place by the walls 🍏', ago: '4h' },
      { id: 'c2', author: 'amelie', text: 'I’m organizing one on Nov 14 if anyone wants to come!', ago: '3h' },
    ],
  },
  {
    id: 'p-hilaire',
    author: 'noah',
    place: 'Mont-Saint-Hilaire',
    region: 'Montérégie, QC',
    km: 32,
    tripId: 'mont-saint-hilaire',
    when: 'Nov 2',
    ago: '1d',
    kind: 'Day trip',
    groupSize: 3,
    photos: photos(tripPhoto('mont-saint-hilaire'), postPhoto('mont-saint-hilaire-winter')),
    caption: 'Cheapest good view near Montreal. Train out, Pain de Sucre summit, apple cider donuts on the way back. Under $50 all in.',
    tags: ['Outdoors', 'Nature', 'Budget'],
    likes: 187,
    saves: 64,
    itinerary: [
      { time: '8:15', title: 'exo train from Lucien-L’Allier', note: '35 min' },
      { time: '9:30', title: 'Gault Nature Reserve entrance' },
      { time: '10:00', title: 'Pain de Sucre summit trail', note: '2h return, some scrambling' },
      { time: '13:00', title: 'Orchard stop for cider & donuts' },
      { time: '16:00', title: 'Train home' },
    ],
    costs: [
      { label: 'Train return', amount: 13 },
      { label: 'Reserve entry (student)', amount: 8 },
      { label: 'Food & cider', amount: 22 },
    ],
    tip: 'Go on a weekday or arrive before 10. Parking and trail fill up fast.',
    comments: [{ id: 'c1', author: 'emma', text: 'Was the trail icy yet?', ago: '20h' }],
  },
  {
    id: 'p-cabin',
    search: 'Laurentians',
    author: 'chloe',
    place: 'Lac-Supérieur cabin',
    region: 'Laurentides, QC',
    km: 140,
    when: 'Sep 27–28',
    ago: '2d',
    kind: 'Weekend',
    groupSize: 6,
    photos: photos(tripPhoto('laurentians-cabin'), postPhoto('laurentians-lake')),
    caption: 'Six of us, one cabin, zero wifi. Canoe at sunrise, board games at night. Best way to meet people on exchange imo.',
    tags: ['Nature', 'Group', 'Chill'],
    likes: 263,
    saves: 72,
    itinerary: [
      { time: 'Sat 9:00', title: 'Carpool from Berri-UQAM' },
      { time: 'Sat 12:00', title: 'Groceries in Saint-Faustin' },
      { time: 'Sat 14:00', title: 'Canoe & swim at the dock' },
      { time: 'Sat 19:00', title: 'Group dinner + campfire' },
      { time: 'Sun 7:00', title: 'Sunrise paddle', note: 'Mist on the lake 🤍' },
      { time: 'Sun 15:00', title: 'Head home' },
    ],
    costs: [
      { label: 'Cabin (split 6 ways)', amount: 55 },
      { label: 'Gas', amount: 15 },
      { label: 'Groceries', amount: 25 },
    ],
    tip: 'Shared grocery list in the group chat saves so much money.',
    comments: [
      { id: 'c1', author: 'mei', text: 'This was my favourite weekend of the term!!', ago: '2d' },
      { id: 'c2', author: 'hana', text: 'Please do another one 🙏', ago: '1d' },
    ],
  },
  {
    id: 'p-sauveur',
    author: 'ravi',
    place: 'Saint-Sauveur',
    region: 'Laurentides, QC',
    km: 75,
    tripId: 'laurentians-day',
    when: 'Nov 8',
    ago: '3d',
    kind: 'Day trip',
    groupSize: 4,
    photos: photos(tripPhoto('laurentians-day'), postPhoto('saint-sauveur-slopes')),
    caption: 'First time seeing real mountains in Canada. Main street is cute, the slopes open soon. Coming back with skis.',
    tags: ['Nature', 'Food'],
    likes: 98,
    saves: 17,
    itinerary: [
      { time: '9:00', title: 'Bus from Montreal' },
      { time: '10:30', title: 'Coffee & pastries on Rue Principale' },
      { time: '12:00', title: 'Short hike above the village' },
      { time: '15:00', title: 'Outlet shopping' },
      { time: '18:00', title: 'Bus back' },
    ],
    costs: [
      { label: 'Bus return', amount: 36 },
      { label: 'Food', amount: 28 },
    ],
    comments: [],
  },
  {
    id: 'p-ottawa',
    search: 'Ottawa',
    author: 'hana',
    place: 'Parliament Hill',
    region: 'Ottawa, ON',
    km: 200,
    when: 'Oct 11–12',
    ago: '5d',
    kind: 'Weekend',
    groupSize: 3,
    photos: photos(tripPhoto('ottawa'), postPhoto('ottawa-river')),
    caption: 'Free museums, ByWard Market beavertails, and a walk along the river. Ottawa is very underrated for a cheap weekend.',
    tags: ['Culture', 'Food', 'Budget'],
    likes: 156,
    saves: 40,
    itinerary: [
      { time: 'Sat 8:00', title: 'Train from Montreal', note: 'Student fare' },
      { time: 'Sat 11:00', title: 'Parliament tour', note: 'Free, book online' },
      { time: 'Sat 14:00', title: 'National Gallery' },
      { time: 'Sat 18:00', title: 'ByWard Market dinner' },
      { time: 'Sun 10:00', title: 'Rideau Canal walk' },
      { time: 'Sun 16:00', title: 'Train home' },
    ],
    costs: [
      { label: 'Train return', amount: 46 },
      { label: 'Hostel (1 night)', amount: 38 },
      { label: 'Food', amount: 40 },
    ],
    tip: 'Thursday evenings the National Gallery is free.',
    comments: [{ id: 'c1', author: 'omar', text: 'Beavertails >>> everything', ago: '4d' }],
  },
];
