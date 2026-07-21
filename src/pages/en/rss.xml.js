import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

export async function GET(context) {
  const articles = await getCollection('articlesEn', ({ data }) => !data.draft);
  const caseStudies = await getCollection('caseStudiesEn', ({ data }) => !data.draft);

  const items = [
    ...articles.map((article) => ({
      title: article.data.title,
      description: article.data.description,
      pubDate: article.data.pubDate,
      link: `/en/articles/${article.id}/`,
    })),
    ...caseStudies.map((caseStudy) => ({
      title: `Case study: ${caseStudy.data.title}`,
      description: caseStudy.data.description,
      pubDate: caseStudy.data.pubDate,
      link: `/en/case-studies/${caseStudy.id}/`,
    })),
  ].sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());

  return rss({
    title: 'Strategic Management',
    description: 'Articles and case studies on strategic management.',
    site: context.site,
    items,
    customData: `<language>en</language>`,
  });
}
