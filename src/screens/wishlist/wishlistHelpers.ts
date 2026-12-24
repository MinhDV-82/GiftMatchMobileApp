import { APP_SCHEME, WEB_BASE_URL } from '@/config';
import type { WishlistItem, WishlistShare } from '@/types';
import { formatMerchantName } from '@/utils';

export function resolveShareUrl(share: WishlistShare | null): string {
  if (!share?.isActive) {
    return '';
  }
  const rawUrl = share.shareUrl?.trim() ?? '';
  if (/^https?:\/\//i.test(rawUrl)) {
    return rawUrl;
  }
  const token = share.shareToken?.trim() ?? '';
  if (!token) {
    return '';
  }
  const webBase = WEB_BASE_URL.replace(/\/+$/, '');
  if (/^https?:\/\//i.test(webBase)) {
    return `${webBase}/w/${token}`;
  }
  return `${APP_SCHEME}://w/${token}`;
}

export function formatMerchant(source?: string | null): string {
  const clean = source?.trim() ?? '';
  if (!clean) {
    return '';
  }
  return formatMerchantName(clean);
}

export function calcDropPct(savedPrice: number, currentPrice: number): number {
  if (savedPrice > currentPrice && savedPrice > 0) {
    return Math.round(((savedPrice - currentPrice) / savedPrice) * 100);
  }
  return 0;
}

export function calcTotalDrop(items: readonly WishlistItem[]): number {
  return items.reduce(
    (sum, item) => sum + (item.priceDrop > 0 ? item.priceDrop : 0),
    0,
  );
}
