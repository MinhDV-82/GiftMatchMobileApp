export interface ApiErr {
  status: number;
  errorCode: string;
  message: string;
  details?: Record<string, unknown>;
  errors?: Record<string, string>;
}

export interface User {
  id: number;
  email: string | null;
  fullName: string | null;
  firstName?: string | null;
  lastName?: string | null;
  phone?: string | null;
  birthDate?: string | null;
  gender?: string | null;
  avatarUrl?: string | null;
  provider: 'email' | 'google' | 'apple' | string;
  isOnboarded: boolean;
  subscriptionTier: string;
  maxRecipientsQuota: number;
}

export interface LoginRes {
  token: string;
  refreshToken: string;
  tokenExpires: number;
  user: User;
}

export interface RefreshRes {
  token: string;
  refreshToken: string;
  tokenExpires: number;
}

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
  discountPercent?: number | null;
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
  tags?: Array<string | CatalogTagItem>;
  meanings?: CatalogMeaningItem[];
  meaning?: string | null;
}

export interface TodaysMeaningSummary {
  slug: string;
  title: string;
  description: string;
  quote: string;
  featuredProducts: GiftProduct[];
}

export interface DiscoveryHomeRes {
  todaysMeaning?: TodaysMeaningSummary | null;
  featuredDeals?: GiftProduct[];
  dailyGiftIdeas?: GiftProduct[];
  trendingProducts?: GiftProduct[];
  under100kCollection?: GiftProduct[];
  under500kCollection?: GiftProduct[];
  heroProduct?: GiftProduct | null;
  collections?: Array<{
    id: number;
    sectionType?: string;
    title: string;
    subtitle?: string | null;
    slug?: string;
    meaningSlug?: string | null;
    maxPriceFilter?: number | null;
    items: GiftProduct[];
  }>;
  products?: GiftProduct[];
}

export interface SavedGiftStatusRes {
  productId: number;
  savedGiftIdByRecipient: Record<string, number>;
  lastGiftedDateByRecipient: Record<string, string>;
}

export interface Recipient {
  id: number;
  name: string;
  relationship: string;
  gender?: string | null;
  ageRange?: string | null;
  birthDate?: string | null;
  isLunarBirthday?: boolean;
  budgetMin?: number | null;
  budgetMax?: number | null;
  preferences?: string | null;
  dislikes?: string | null;
  sizeNotes?: string | null;
  tags?: string[];
  completionPercent?: number;
}

export interface RecipientGift {
  id: number;
  recipientId: number;
  productId: number;
  productName: string;
  productThumbnail: string | null;
  price: number;
  status: 'SAVED' | 'GIFTED';
  occasion?: string | null;
  giftedAt?: string | null;
  note?: string | null;
}

export interface MatchingRec {
  productId: number;
  productName: string;
  price: number;
  thumbnailUrl: string | null;
  affiliateUrl: string | null;
  merchantSource: string | null;
  totalScore: number;
  matchScore?: number;
  reasonSummary?: string | null;
  matchReasons?: string[];
  meaningStatement?: string | null;
  tierMatched?: string | null;
  rankOrder?: number;
  scoreBreakdown?: Array<{ label: string; score: number }>;
}

export interface MatchingSession {
  id: string | number;
  status: string;
  recipientId?: number | null;
  occasion?: string | null;
  occasionSlug?: string | null;
  budgetMin?: number | null;
  budgetMax?: number | null;
  prompt?: string | null;
  recommendations: MatchingRec[];
  createdAt: string;
}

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

export interface EventItem {
  id: number;
  userId?: number;
  recipientId?: number | null;
  recipientName?: string | null;
  title: string;
  eventType?: string;
  calendarType: 'SOLAR' | 'LUNAR';
  day: number;
  month: number;
  year?: number | null;
  nextSolarDate?: string;
  daysRemaining?: number;
  remindOffsets?: number[];
  isEnabled?: boolean;
}

export interface NotifItem {
  id: number;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
  type?: string;
}

export interface NotifSettings {
  pushEnabled: boolean;
  emailEnabled?: boolean;
  remindDaysBefore: number[];
}

export interface WalletInfo {
  availableCoin: number;
  lockedCoin: number;
  totalCoin: number;
  currentStreak: number;
  checkedInToday: boolean;
  freeSpinsRemaining?: number;
}

export interface CoinLedgerItem {
  id: number | string;
  type: 'CREDIT' | 'DEBIT';
  amount: number;
  balanceAfter?: number;
  source: string;
  description?: string;
  createdAt: string;
}

export interface CheckinStatus {
  checkedInToday: boolean;
  currentStreak: number;
  todayRewardCoin: number;
  checkedDays?: string[];
  coinBalance?: number;
  nextRewardCoins?: number;
}

export interface LuckySpinReward {
  id: number;
  label: string;
  rewardType: string;
  coinAmount?: number;
  displayOrder?: number;
}

export interface LuckySpinConfig {
  freeSpinsPerDay: number;
  rewards: LuckySpinReward[];
}

export interface LuckySpinResult {
  spinId?: string | number;
  rewardLabel: string;
  rewardType: string;
  coinAwarded: number;
  balanceAfter?: number;
}

export type ReportTargetType = 'WISHLIST' | 'GIGI_AI' | 'USER';

export type ReportReason =
  | 'INAPPROPRIATE'
  | 'SPAM_SCAM'
  | 'AI_MISLEADING'
  | 'HARASSMENT'
  | 'OTHER';

export interface ReportPayload {
  targetType: ReportTargetType;
  targetId: string;
  reason: ReportReason;
  description?: string;
}

export interface BlockedUser {
  id: number;
  blockedUserId: number;
  blockedUserName: string;
  reason?: string | null;
  createdAt: string;
}

export interface GuestSessionDraft {
  prompt: string;
  relationship?: string;
  occasion?: string;
  budgetMin?: number;
  budgetMax?: number;
  tags?: string[];
  previewItems: MatchingRec[];
  updatedAt: string;
}
