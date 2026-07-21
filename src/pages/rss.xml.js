import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

export async function GET(context) {
  const articles = await getCollection('articlesPl', ({ data }) => !data.draft);
  const caseStudies = await getCollection('caseStudiesPl', ({ data }) => !data.draft);

  const items = [
    ...articles.map((article) => ({
      title: article.data.title,
      description: article.data.description,
      pubDate: article.data.pubDate,
      link: `/artykuly/${article.id}/`,
    })),
    ...caseStudies.map((caseStudy) => ({
      title: `Case study: ${caseStudy.data.title}`,
      description: caseStudy.data.description,
      pubDate: caseStudy.data.pubDate,
      link: `/case-studies/${caseStudy.id}/`,
    })),
  ].sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());

  return rss({
    title: 'Zarządzanie Strategiczne',
    description: 'Artykuły i case studies o zarządzaniu strategicznym.',
    site: context.site,
    items,
    customData: `<language>pl</language>`,
  });
}
