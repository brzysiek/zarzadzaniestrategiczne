import { excerpt } from './excerpt';
import type { PillarId } from '../data/pillars';

export type EntryKind = 'article' | 'case-study';

export interface ListEntry {
  id: string;
  title: string;
  excerpt: string;
  pubDate: Date;
  href: string;
  tags: string[];
  pillar: PillarId;
  kind: EntryKind;
}

interface CollectionItem {
  id: string;
  body?: string;
  data: {
    title: string;
    pubDate: Date;
    tags: string[];
    pillar: PillarId;
  };
}

export function toListEntries(items: CollectionItem[], kind: EntryKind, hrefPrefix: string): ListEntry[] {
  return items.map((item) => ({
    id: item.id,
    title: item.data.title,
    excerpt: excerpt(item.body ?? ''),
    pubDate: item.data.pubDate,
    href: `${hrefPrefix}${item.id}/`,
    tags: item.data.tags,
    pillar: item.data.pillar,
    kind,
  }));
}

export function byDateDesc(a: ListEntry, b: ListEntry): number {
  return b.pubDate.valueOf() - a.pubDate.valueOf();
}
