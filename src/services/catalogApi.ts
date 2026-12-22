import type {
  CatalogMeaningItem,
  CatalogTagItem,
  DiscoveryHomeRes,
  GiftProduct,
} from '@/types';
import { apiReq } from './http';

export type ProductSort =
  | 'popular'
  | 'price_asc'
  | 'price_desc'
  | 'rating'
  | 'newest';

export interface ProductQuery {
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

export function getDiscoveryHome() {
  return apiReq<DiscoveryHomeRes>('/discovery/home', { auth: false });
}

export function getProducts(params?: ProductQuery) {
  return apiReq<GiftProduct[]>('/products', {
    auth: false,
    params: params as Record<string, string | number | undefined>,
  });
}

export function getProductDetail(id: number | string) {
  return apiReq<GiftProduct>(`/products/${id}`, { auth: false });
}

export function getProductTags() {
  return apiReq<CatalogTagItem[]>('/products/tags', { auth: false });
}

export function getProductMeanings() {
  return apiReq<CatalogMeaningItem[]>('/products/meanings', { auth: false });
}

export function trackAffiliateClick(
  id: number | string,
  payload?: Record<string, unknown>,
) {
  return apiReq<{ redirectUrl?: string; clickCount?: number }>(
    `/products/${id}/affiliate-click`,
    { method: 'POST', body: payload ?? {} },
  );
}
