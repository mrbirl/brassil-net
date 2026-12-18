import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { PLACE_IDS } from './data/places';

const photos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/photos' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    slug: z.string(),
    description: z.string(),
    longDescription: z.string().optional(),
    image: image().optional(),
    // TODO: remove imageUrl/imageWidth/imageHeight once all photos are local files
    imageUrl: z.string().optional(),
    imageWidth: z.number().optional(),
    imageHeight: z.number().optional(),
    /** Where it stands on the map: an id from src/data/places.ts. Photos without one show on /photos only. */
    place: z.enum(PLACE_IDS).optional(),
    location: z.string().optional(),
    dateTaken: z.date().optional(),
    featured: z.boolean().optional(),
    heroCandidate: z.boolean().default(false),
    gridSize: z.enum(['feature', 'standard']).default('standard'),
    /** Position along the road (map strip and /photos order). */
    order: z.number().optional(),
    printOptions: z.array(
      z.object({
        size: z.string(),
        paper: z.string(),
        priceEUR: z.number(),
      })
    ),
    available: z.boolean(),
    tags: z.array(z.string()).optional(),
  }),
});

const apps = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/apps' }),
  schema: z.object({
    name: z.string(),
    slug: z.string(),
    url: z.string().url(),
    description: z.string(),
    status: z.enum(['live', 'wip', 'archived']),
    launchedAt: z.date().optional(),
  }),
});

export const collections = { photos, apps };
