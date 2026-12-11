import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import type { Lang, OwnershipStage } from './i18n/types';

const langs = ['en', 'es'] as const satisfies readonly Lang[];

const ownershipStages = [
  'problem',
  'product',
  'architecture',
  'backend',
  'client',
  'security',
  'release',
] as const satisfies readonly OwnershipStage[];

export const workSchema = z.object({
  slug: z.enum(['eight', 'sebox']),
  lang: z.enum(langs),
  title: z.string().min(1),
  tagline: z.string().min(1),
  summary: z.string().min(1).max(220),
  status: z.enum(['closed-beta', 'available-on-request']),
  statusLabel: z.string().min(1),
  order: z.number().int(),
  ownership: z.array(z.enum(ownershipStages)).min(1),
  glance: z.array(z.object({ label: z.string().min(1), value: z.string().min(1) })).min(1),
  /** Three plain-language achievements, each one readable phrase. */
  facts: z.array(z.string().min(1)).length(3),
  /** Product website, linked as a secondary link that opens in a new tab. */
  website: z.url(),
  /** Optional call to action (SeBox: mailto to request a trial or Pro version). */
  cta: z.object({ label: z.string().min(1), href: z.string().min(1) }).optional(),
  disclaimer: z.string().min(1).optional(),
  seoDescription: z.string().min(1),
});

export type WorkFrontmatter = z.infer<typeof workSchema>;

const work = defineCollection({
  loader: glob({
    pattern: '**/*.mdx',
    base: './src/content/work',
    // Ids follow the file path (`en/eight`, `es/sebox`). Without this the loader
    // would use the frontmatter `slug`, which is shared by both languages.
    generateId: ({ entry }) => entry.replace(/\.mdx$/, ''),
  }),
  schema: workSchema,
});

export const collections = { work };
