export interface CatalogTagItem {
  id: number;
  name: string;
  slug: string;
  category?: string;
  isActive?: boolean;
}

export interface CatalogMeaningItem {
  id: number;
  name: string;
  slug: string;
  description?: string;
  defaultQuote?: string;
  isActive?: boolean;
}

export interface GiftProduct {
  id: number;
  sku?: string;
  name: string;
  slug?: string;
  description?: string | null;
  price: number;
  originalPrice?: number | null;
  thumbnailUrl: string | null;
  images?: string[];
  affiliateUrl: string | null;
  merchantSource: string | null;
  customMeaningText?: string | null;
  rating?: number | null;
  reviewCount?: number | null;
  clickCount?: number | null;
  status?: string;
  tagSlugs?: string[];
  meaningSlugs?: string[];
  tags?: CatalogTagItem[];
  meanings?: CatalogMeaningItem[];
}
