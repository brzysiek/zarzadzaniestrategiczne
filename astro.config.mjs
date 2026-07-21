// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://zarzadzaniestrategiczne.pl',
  integrations: [sitemap()],
  redirects: {
    '/tematy/czym-jest-zarzadzanie-strategiczne': '/czym-jest-zarzadzanie-strategiczne',
    '/en/topics/what-is-strategic-management': '/en/what-is-strategic-management',
    '/o-mnie': '/o-autorze',
  },
});
