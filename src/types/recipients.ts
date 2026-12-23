export interface Recipient {
  id: number;
  userId?: number;
  name: string;
  relationship: string;
  gender?: string | null;
  ageGroup?: string | null;
  birthday?: string | null;
  isLunarBirthDate?: boolean;
  budgetMin?: number | null;
  budgetMax?: number | null;
  notes?: string | null;
  avoidNotes?: string | null;
  sizes?: Record<string, string> | string | null;
  interestSlugs?: string[];
  avoidSlugs?: string[];
  favoriteBrands?: string[];
  completenessScore?: number;
  giftedProductIds?: number[];
}

export interface RecipientGift {
  id: number;
  recipientId: number;
  productId: number;
  productName: string;
  thumbnailUrl: string | null;
  affiliateUrl?: string | null;
  merchantSource?: string | null;
  price: number;
  status: 'SAVED' | 'GIFTED';
  matchScore?: number | null;
  occasion?: string | null;
  giftedDate?: string | null;
  notes?: string | null;
}

export interface SavedGiftStatusRes {
  productId: number;
  savedGiftIdByRecipient: Record<string, number>;
  lastGiftedDateByRecipient: Record<string, string>;
}
