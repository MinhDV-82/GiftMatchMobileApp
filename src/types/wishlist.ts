export interface WishlistItem {
  id: number;
  productId: number;
  productName: string;
  thumbnailUrl: string | null;
  affiliateUrl: string | null;
  merchantSource: string | null;
  savedPrice: number;
  currentPrice: number;
  priceDrop: number;
  priceSource: 'LIVE_CATALOG' | 'SNAPSHOT_FALLBACK';
  createdAt: string;
}

export interface WishlistShare {
  isActive: boolean;
  shareToken: string | null;
  shareUrl: string | null;
  publicTitle: string | null;
  viewCount: number;
}

export interface MyWishlistRes {
  items: WishlistItem[];
  share: WishlistShare;
}

export interface PublicWishlistRes {
  ownerId?: number;
  ownerName: string;
  publicTitle: string | null;
  items: Array<
    Pick<
      WishlistItem,
      | 'productId'
      | 'productName'
      | 'thumbnailUrl'
      | 'affiliateUrl'
      | 'merchantSource'
      | 'currentPrice'
      | 'priceSource'
    >
  >;
}
