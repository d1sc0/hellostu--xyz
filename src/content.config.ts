import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({
    base: './src/content/posts',
    pattern: ['**/*.{md,mdx}', '!**/README.md'],
  }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    pubDate: z.date(),
    description: z.string(),
    featureImage: z.string().optional(),
    draft: z.boolean().optional(),
    tags: z
      .array(
        z
          .string()
          .regex(
            /^[a-z0-9]+(-[a-z0-9]+)*$/,
            'Tags must be lowercase kebab-case (e.g. "learning-design")',
          ),
      )
      .optional(),
    category: z.enum(['Work', 'Rest', 'Play']),
    blueskyUrl: z.string().url().optional(),
    linkedinUrl: z.string().url().optional(),
  }),
});

const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    pubDate: z.date().optional(),
    description: z.string().optional(),
    featureImage: z.string().optional(),
    noindex: z.boolean().optional(),
    body: z.string().optional(),
  }),
});

export const collections = { posts, pages };
