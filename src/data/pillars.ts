export type PillarId =
  | 'what-is-strategic-management'
  | 'strategic-planning'
  | 'strategy-execution'
  | 'competitive-advantage';

export interface Pillar {
  id: PillarId;
  slugPl: string;
  slugEn: string;
  titlePl: string;
  titleEn: string;
  descriptionPl: string;
  descriptionEn: string;
}

export const pillars: Pillar[] = [
  {
    id: 'what-is-strategic-management',
    slugPl: 'czym-jest-zarzadzanie-strategiczne',
    slugEn: 'what-is-strategic-management',
    titlePl: 'Czym jest zarządzanie strategiczne?',
    titleEn: 'What Is Strategic Management?',
    descriptionPl:
      'Definicja, geneza i poziomy strategii — punkt wyjścia dla wszystkich pozostałych tematów na tej stronie.',
    descriptionEn:
      'Definition, origins, and levels of strategy — the starting point for every other topic on this site.',
  },
  {
    id: 'strategic-planning',
    slugPl: 'planowanie-strategiczne',
    slugEn: 'strategic-planning',
    titlePl: 'Planowanie strategiczne',
    titleEn: 'Strategic Planning',
    descriptionPl:
      'Analiza strategiczna, budowanie strategii firmy, misja, wizja i cele strategiczne.',
    descriptionEn:
      'Strategic analysis, building a company strategy, mission, vision, and strategic goals.',
  },
  {
    id: 'strategy-execution',
    slugPl: 'wdrazanie-strategii',
    slugEn: 'strategy-execution',
    titlePl: 'Wdrażanie strategii',
    titleEn: 'Strategy Execution',
    descriptionPl:
      'OKR, KPI, zarządzanie zmianą i komunikacja strategii w organizacji.',
    descriptionEn:
      'OKRs, KPIs, change management, and communicating strategy across an organization.',
  },
  {
    id: 'competitive-advantage',
    slugPl: 'przewaga-konkurencyjna',
    slugEn: 'competitive-advantage',
    titlePl: 'Przewaga konkurencyjna i decyzje strategiczne',
    titleEn: 'Competitive Advantage & Strategic Decision-Making',
    descriptionPl:
      'Pozycjonowanie konkurencyjne, model biznesowy i podejmowanie decyzji w niepewności.',
    descriptionEn:
      'Competitive positioning, business models, and decision-making under uncertainty.',
  },
];

export function getPillar(id: PillarId): Pillar {
  const pillar = pillars.find((p) => p.id === id);
  if (!pillar) throw new Error(`Unknown pillar id: ${id}`);
  return pillar;
}

// The "what-is-strategic-management" pillar has a dedicated flagship article
// at the site root instead of the generic /tematy/[pillar]/ hub page.
export function pillarHref(pillar: Pillar, lang: 'pl' | 'en'): string {
  if (pillar.id === 'what-is-strategic-management') {
    return lang === 'pl' ? '/czym-jest-zarzadzanie-strategiczne/' : '/en/what-is-strategic-management/';
  }
  return lang === 'pl' ? `/tematy/${pillar.slugPl}/` : `/en/topics/${pillar.slugEn}/`;
}
