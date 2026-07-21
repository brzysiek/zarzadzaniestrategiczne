import type { ListEntry } from './entries';

export interface MonthGroup {
  label: string;
  entries: ListEntry[];
}

export interface YearGroup {
  year: number;
  months: MonthGroup[];
}

export function groupByYearMonth(entries: ListEntry[], lang: 'pl' | 'en'): YearGroup[] {
  const sorted = [...entries].sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());
  const monthFormatter = new Intl.DateTimeFormat(lang === 'pl' ? 'pl-PL' : 'en-GB', { month: 'long' });
  const years = new Map<number, Map<string, ListEntry[]>>();

  for (const entry of sorted) {
    const year = entry.pubDate.getFullYear();
    const rawLabel = monthFormatter.format(entry.pubDate);
    const label = rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1);

    if (!years.has(year)) years.set(year, new Map());
    const months = years.get(year)!;
    if (!months.has(label)) months.set(label, []);
    months.get(label)!.push(entry);
  }

  return [...years.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([year, months]) => ({
      year,
      months: [...months.entries()].map(([label, monthEntries]) => ({ label, entries: monthEntries })),
    }));
}
