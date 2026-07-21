import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articleSchema = z.object({
  title: z.string(),
  description: z.string(),
  pubDate: z.coerce.date(),
  updatedDate: z.coerce.date().optional(),
  pillar: z.enum([
    'what-is-strategic-management',
    'strategic-planning',
    'strategy-execution',
    'competitive-advantage',
  ]),
  tags: z.array(z.string()).default([]),
  // Links the PL and EN versions of the same article together (used for the language switcher and hreflang tags).
  translationSlug: z.string(),
  draft: z.boolean().default(false),
});

const articlesPl = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles/pl' }),
  schema: articleSchema,
});

const articlesEn = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles/en' }),
  schema: articleSchema,
});

const caseStudySchema = articleSchema;

const caseStudiesPl = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/case-studies/pl' }),
  schema: caseStudySchema,
});

const caseStudiesEn = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/case-studies/en' }),
  schema: caseStudySchema,
});

export const collections = { articlesPl, articlesEn, caseStudiesPl, caseStudiesEn };
