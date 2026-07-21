import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { pillars, pillarHref } from '../data/pillars';
import { author } from '../data/author';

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
    '> Popularyzacja zarządzania strategicznego przez case studies oraz artykuły (planowanie, wdrażanie, przewaga konkurencyjna), publikowana po polsku [pl] i angielsku [en]. Newsletter: ' +
      base +
      '/newsletter/',
  );
  lines.push('');
  lines.push('## Autor');
  lines.push(
    `- ${author.name} — ${author.jobTitlePl} w ${author.orgName} (${author.website}). Kontakt: ${author.email}. Strona: ${base}/o-autorze/`,
  );
  lines.push('');
  lines.push('## Artykuł flagowy (obie wersje językowe)');
  lines.push(
    `- [pl] [Czym jest zarządzanie strategiczne? Definicja i praktyka](${base}${pillarHref(pillars[0], 'pl')}): pełna definicja zarządzania strategicznego, proces w 5 krokach, narzędzia i najczęstsze błędy.`,
  );
  lines.push(
    `- [en] [What Is Strategic Management? A Plain-English Definition](${base}${pillarHref(pillars[0], 'en')}): English translation — definition, the five-step process, tools, and common mistakes.`,
  );
  lines.push('');
  lines.push('## Tematy (pillar pages)');
  for (const pillar of pillars) {
    lines.push(`- [pl] [${pillar.titlePl}](${base}${pillarHref(pillar, 'pl')}): ${pillar.descriptionPl}`);
    lines.push(`- [en] [${pillar.titleEn}](${base}${pillarHref(pillar, 'en')}): ${pillar.descriptionEn}`);
  }
  lines.push('');
  lines.push('## Case studies [pl]');
  for (const caseStudy of caseStudiesPl) {
    lines.push(
      `- [${caseStudy.data.title}](${base}/case-studies/${caseStudy.id}/): ${caseStudy.data.description}`,
    );
  }
  lines.push('');
  lines.push('## Artykuły [pl]');
  for (const article of articlesPl) {
    lines.push(`- [${article.data.title}](${base}/artykuly/${article.id}/): ${article.data.description}`);
  }
  lines.push('');
  lines.push('## English version');
  lines.push(`- [en] [English homepage](${base}/en/)`);
  lines.push(`- [en] [Case studies](${base}/en/case-studies/)`);
  lines.push(`- [en] [Articles](${base}/en/articles/)`);
  lines.push(`- [en] [About the author](${base}/en/about/)`);

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
