export function readingTime(text: string, lang: 'pl' | 'en' = 'pl'): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return lang === 'pl' ? `${minutes} min czytania` : `${minutes} min read`;
}

export function formatDate(date: Date, lang: 'pl' | 'en' = 'pl'): string {
  return new Intl.DateTimeFormat(lang === 'pl' ? 'pl-PL' : 'en-GB', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

export function formatShortDate(date: Date, lang: 'pl' | 'en' = 'pl'): string {
  return new Intl.DateTimeFormat(lang === 'pl' ? 'pl-PL' : 'en-GB', {
    day: '2-digit',
    month: 'short',
  }).format(date);
}
