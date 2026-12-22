import type {
  MyWishlistRes,
  PublicWishlistRes,
  WishlistItem,
  WishlistShare,
} from '@/types';
import { apiReq } from './http';

export function getMyWishlist(): Promise<MyWishlistRes> {
  return apiReq<MyWishlistRes>('/wishlists/me');
}

export function addWishlistItem(productId: number): Promise<WishlistItem> {
  return apiReq<WishlistItem>('/wishlists/items', {
    method: 'POST',
    body: { productId },
  });
}

export function removeWishlistItem(productId: number): Promise<void> {
  return apiReq<void>(`/wishlists/items/${productId}`, {
    method: 'DELETE',
  });
}

export function getShareStatus(): Promise<WishlistShare> {
  return apiReq<WishlistShare>('/wishlists/share');
}

export function enableShare(publicTitle?: string): Promise<WishlistShare> {
  return apiReq<WishlistShare>('/wishlists/share', {
    method: 'POST',
    body: publicTitle !== undefined ? { publicTitle } : {},
  });
}

export function disableShare(): Promise<WishlistShare> {
  return apiReq<WishlistShare>('/wishlists/share', {
    method: 'DELETE',
  });
}

export function getPublicWishlist(token: string): Promise<PublicWishlistRes> {
  return apiReq<PublicWishlistRes>(
    `/wishlists/public/${encodeURIComponent(token)}`,
    { optionalAuth: true },
  );
}
