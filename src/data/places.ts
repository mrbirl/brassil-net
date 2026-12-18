// The places on the map. Photos join a place with `place: <id>` in their frontmatter
// (and `order:` for where they come along the road), so adding a photo needs no change here.
// Add a place: give it an id, its names, where the bike parks and which way the photos face.
//
//   at:   where the bike parks, [lat, lng]
//   look: compass bearing the photos stand in, in degrees
//   km:   distance to show on the road sign. Omit to measure it from Galway.
//
// New York, Sydney and New Zealand are islands out in the Atlantic on the model, so `at`
// for those is a spot on the model, not the real city.

export interface Place {
  id: string;
  en: string;
  ga: string;
  at: [number, number];
  look: number;
  km?: number;
}

export const PLACES: Place[] = [
  { id: 'galwaybay', en: 'Galway Bay', ga: 'Cuan na Gaillimhe', at: [53.2575, -9.085], look: 215 },
  { id: 'burren', en: 'The Burren', ga: 'Boirinn', at: [53.052, -9.245], look: 150 },
  { id: 'ballyconneely', en: 'Ballyconneely', ga: 'Baile Conaola', at: [53.43, -10.05], look: 48 },
  { id: 'clare', en: 'Clare Island', ga: 'Cliara', at: [53.8, -9.955], look: 185 },
  { id: 'carrowniskey', en: 'Croagh Patrick', ga: 'Cruach Phádraig', at: [53.722, -9.88], look: 72 },
  { id: 'keel', en: 'Achill Island', ga: 'Acaill', at: [53.972, -10.075], look: 285 },
  { id: 'skellig', en: 'Skellig Michael', ga: 'Sceilg Mhichíl', at: [51.8, -10.44], look: 230 },
  { id: 'dunluce', en: 'Dunluce', ga: 'Dún Libhse', at: [55.2, -6.59], look: 20 },
  { id: 'newyork', en: 'New York', ga: 'Nua-Eabhrac', at: [53.535, -13.135], look: 12, km: 4900 },
  { id: 'sydney', en: 'Sydney', ga: 'Sydney', at: [52.475, -12.665], look: 300, km: 17400 },
  { id: 'nz', en: 'New Zealand', ga: 'An Nua-Shéalainn', at: [51.895, -11.86], look: 262, km: 18800 },
];

export const PLACE_IDS = PLACES.map((p) => p.id) as [string, ...string[]];

/** Distance from Galway shown on the road sign, as text. */
export function placeKm(p: Place): string {
  if (p.km) return p.km.toLocaleString('en-IE');
  const D = Math.PI / 180;
  const [a, b] = [53.272, -9.045];
  const q = p.at;
  const h = Math.sin(((q[0] - a) * D) / 2) ** 2 + Math.cos(a * D) * Math.cos(q[0] * D) * Math.sin(((q[1] - b) * D) / 2) ** 2;
  return String(Math.max(1, Math.round(12742 * Math.asin(Math.sqrt(h)))));
}

// ---- Scene layout below: only the 3D map uses these. ----

/** Crossings by boat: from, to, points between. */
export const SEA: Array<[string, string, Array<[number, number]>]> = [
  ['ballyconneely', 'newyork', [[53.42, -10.35]]],
  ['newyork', 'sydney', [[53.2, -12.75]]],
  ['sydney', 'nz', [[52.2, -12.3]]],
  ['nz', 'skellig', [[51.72, -11.4], [51.7, -10.75]]],
  ['skellig', 'portmagee', [[51.855, -10.46], [51.885, -10.4]]],
  ['louisburgh', 'clare', [[53.785, -9.87]]],
];

/** Short spurs joining a parking spot to the nearest town. */
export const SPUR: Array<[string, string]> = [
  ['salthill', 'galwaybay'], ['lisdoon', 'burren'], ['ballyconneely!', 'ballyconneely'], ['carrowniskey!', 'carrowniskey'],
  ['keel!', 'keel'], ['dunluce!', 'dunluce'], ['oranmore', 'home'], ['kinvara', 'home'],
];

export const HOME: [number, number] = [53.2, -8.7];
export const PAD: [number, number] = [53.2, -8.765];

/**
 * The other two destinations. Apps: a workshop you can go inside (it leads to /apps/).
 * Contact: a postbox at home.
 * at: where the thing stands. look: compass bearing the bike faces it from. dist: how far away the
 * bike stops. eye: camera [back, up, look height].
 */
export const SPOTS = [
  { id: 'apps', en: 'Apps', ga: 'Aipeanna', at: [53.2902, -8.977], look: 120, dist: 4.6, eye: [4.2, 2.4, 1.2], href: '/apps/' },
  { id: 'contact', en: 'Contact', ga: 'Teagmháil', home: [-1.3, -4.3], look: 315, dist: 3.4, eye: [5.2, 2.6, 0.9], side: -0.55 },
] as Array<Record<string, any>>;
