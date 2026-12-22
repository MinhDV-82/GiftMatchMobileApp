import type { GiftProduct } from './catalog';

export interface DiscoveryHomeRes {
  todaysMeaning?: {
    slug: string;
    title: string;
    description: string;
    quote: string;
    featuredProducts: GiftProduct[];
  } | null;
  featuredDeals?: GiftProduct[];
  dailyGiftIdeas?: GiftProduct[];
  trendingProducts?: GiftProduct[];
  under100kCollection?: GiftProduct[];
  under500kCollection?: GiftProduct[];
  collections?: Array<{
    id: number;
    sectionType?: string;
    title: string;
    subtitle?: string | null;
    meaningSlug?: string | null;
    maxPriceFilter?: number | null;
    items: GiftProduct[];
  }>;
}
