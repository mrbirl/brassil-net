import { getCollection, type CollectionEntry } from 'astro:content';
import { PLACES, type Place } from '../data/places';

export type Photo = CollectionEntry<'photos'>;
export type PlaceGroup = { place?: Place; photos: Photo[] };

/** Width / height of a photo. */
export const aspect = (p: Photo) => (p.data.image ? p.data.image.width / p.data.image.height : 4 / 3);

export const placeOf = (p: Photo) => PLACES.find((q) => q.id === p.data.place);

/**
 * Available photos grouped by place, in the order of the road (PLACES order, then `order`).
 * Photos with no `place` come last, in a group with no place.
 */
export async function photosByPlace(): Promise<PlaceGroup[]> {
  const all = await getCollection('photos', ({ data }) => data.available && !!data.image);
  const sorted = all.sort(
    (a, b) => (a.data.order ?? Infinity) - (b.data.order ?? Infinity) || a.data.title.localeCompare(b.data.title),
  );
  const groups: PlaceGroup[] = PLACES.map((place) => ({ place, photos: sorted.filter((p) => p.data.place === place.id) }));
  groups.push({ photos: sorted.filter((p) => !p.data.place) });
  return groups.filter((g) => g.photos.length);
}

/** All available photos, flat, in road order. */
export async function photosInOrder(): Promise<Photo[]> {
  return (await photosByPlace()).flatMap((g) => g.photos);
}
