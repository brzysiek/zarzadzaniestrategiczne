import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { pillars } from '../data/pillars';

// Wschodzący standard (nieoficjalny) dla agentów/modeli językowych — zwięzły
// spis najważniejszych stron. Generowany przy buildzie, żeby nie starzał się
// ręcznie utrzymywaną listą. Patrz sekcja 6a konceptu strony.
export const GET: APIRoute = async ({ site }) => {
  const base = site?.toString().replace(/\/$/, '') ?? '';

  const articlesPl = (await getCollection('articlesPl', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );
  const caseStudiesPl = (await getCollection('caseStudiesPl', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );

  const lines: string[] = [];
  lines.push('# Zarządzanie Strategiczne');
  lines.push('');
  lines.push(
    '> Popularyzacja zarządzania strategicznego przez case studies oraz artykuły (planowanie, wdrażanie, przewaga konkurencyjna), publikowana po polsku i angielsku. Newsletter: ' +
      base +
      '/newsletter/',
  );
  lines.push('');
  lines.push('## Tematy (pillar pages)');
  for (const pillar of pillars) {
    lines.push(`- [${pillar.titlePl}](${base}/tematy/${pillar.slugPl}/): ${pillar.descriptionPl}`);
  }
  lines.push('');
  lines.push('## Case studies');
  for (const caseStudy of caseStudiesPl) {
    lines.push(
      `- [${caseStudy.data.title}](${base}/case-studies/${caseStudy.id}/): ${caseStudy.data.description}`,
    );
  }
  lines.push('');
  lines.push('## Artykuły');
  for (const article of articlesPl) {
    lines.push(`- [${article.data.title}](${base}/artykuly/${article.id}/): ${article.data.description}`);
  }
  lines.push('');
  lines.push('## English version');
  lines.push(`- [English homepage](${base}/en/)`);

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
