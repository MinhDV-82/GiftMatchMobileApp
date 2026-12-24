import type {
  MyWishlistRes,
  PublicWishlistRes,
  WishlistItem,
  WishlistShare,
} from '@/types';
import { apiReq } from './http';

export function getMyWishlist() {
  return apiReq<MyWishlistRes>('/wishlists/me');
}

export function addWishlistItem(productId: number) {
  return apiReq<WishlistItem>('/wishlists/items', {
    method: 'POST',
    body: { productId },
  });
}

export function removeWishlistItem(productId: number) {
  return apiReq<void>(`/wishlists/items/${productId}`, { method: 'DELETE' });
}

export function getShareStatus() {
  return apiReq<WishlistShare>('/wishlists/share');
}

export function enableShare(publicTitle?: string) {
  return apiReq<WishlistShare>('/wishlists/share', {
    method: 'POST',
    body: publicTitle !== undefined ? { publicTitle } : {},
  });
}

export function disableShare() {
  return apiReq<WishlistShare>('/wishlists/share', { method: 'DELETE' });
}

export function getPublicWishlist(token: string) {
  return apiReq<PublicWishlistRes>(
    `/wishlists/public/${encodeURIComponent(token)}`,
    { optionalAuth: true },
  );
}
