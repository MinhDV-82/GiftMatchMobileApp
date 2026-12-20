import type { DiscoveryHomeRes, GiftProduct } from '@/types';
import { apiReq, buildQuery, type QueryParams } from './http';

export interface ProductListRes {
  items: GiftProduct[];
  total?: number;
  page?: number;
  limit?: number;
}

export interface AffiliateClickRes {
  affiliateUrl?: string;
  redirectUrl?: string;
  url?: string;
}

export function getDiscoveryHome(): Promise<DiscoveryHomeRes> {
  return apiReq<DiscoveryHomeRes>('/discovery/home', { auth: false });
}

export function getProducts(
  params?: QueryParams,
): Promise<ProductListRes | GiftProduct[]> {
  return apiReq<ProductListRes | GiftProduct[]>(
    `/products${buildQuery(params)}`,
    { auth: false },
  );
}

export function getProductDetail(id: number | string): Promise<GiftProduct> {
  return apiReq<GiftProduct>(`/products/${id}`, { auth: false });
}

export function trackAffiliateClick(
  id: number | string,
  payload?: Record<string, unknown>,
): Promise<AffiliateClickRes> {
  return apiReq<AffiliateClickRes>(`/products/${id}/affiliate-click`, {
    method: 'POST',
    body: payload ?? {},
    auth: false,
  });
}
