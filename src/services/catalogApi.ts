import type {
  CatalogMeaningItem,
  CatalogTagItem,
  DiscoveryHomeRes,
  GiftProduct,
} from '@/types';
import { apiReq, buildQuery, type QueryParams } from './http';

export type ProductSort =
  | 'popular'
  | 'price_asc'
  | 'price_desc'
  | 'rating'
  | 'newest';

export interface ProductQuery extends QueryParams {
  q?: string;
  sort?: ProductSort;
  minPrice?: number;
  maxPrice?: number;
  tag?: string;
  recipient?: string;
  occasion?: string;
  meaning?: string;
  merchantSource?: string;
  limit?: number;
}

export interface ProductListRes {
  items: GiftProduct[];
  total?: number;
  page?: number;
  limit?: number;
}

export interface AffiliateClickRes {
  productId?: number;
  clickCount?: number;
  affiliateUrl?: string;
  redirectUrl?: string;
  url?: string;
}

export function unwrapProducts(
  raw: ProductListRes | GiftProduct[] | null | undefined,
): GiftProduct[] {
  if (Array.isArray(raw)) {
    return raw;
  }
  if (raw && Array.isArray(raw.items)) {
    return raw.items;
  }
  return [];
}

export function getDiscoveryHome(): Promise<DiscoveryHomeRes> {
  return apiReq<DiscoveryHomeRes>('/discovery/home', { auth: false });
}

export function getProducts(
  params?: ProductQuery,
): Promise<ProductListRes | GiftProduct[]> {
  return apiReq<ProductListRes | GiftProduct[]>(
    `/products${buildQuery(params)}`,
    { auth: false },
  );
}

export function getProductDetail(id: number | string): Promise<GiftProduct> {
  return apiReq<GiftProduct>(`/products/${id}`, { auth: false });
}

export function getProductTags(): Promise<CatalogTagItem[]> {
  return apiReq<CatalogTagItem[]>('/products/tags', { auth: false });
}

export function getProductMeanings(): Promise<CatalogMeaningItem[]> {
  return apiReq<CatalogMeaningItem[]>('/products/meanings', { auth: false });
}

export function trackAffiliateClick(
  id: number | string,
  payload?: Record<string, unknown>,
): Promise<AffiliateClickRes> {
  return apiReq<AffiliateClickRes>(`/products/${id}/affiliate-click`, {
    method: 'POST',
    body: payload ?? {},
    optionalAuth: true,
  });
}
