export type MatchingSortBy = 'SCORE_DESC' | 'PRICE_ASC' | 'PRICE_DESC';

export interface MatchingOptionItem {
  value: string;
  label: string;
  needsGender?: boolean;
}

export interface MatchingBudgetPreset {
  label: string;
  min: number;
  max: number;
}

export interface MatchingOptionsRes {
  relationships: MatchingOptionItem[];
  occasions: MatchingOptionItem[];
  interests: MatchingOptionItem[];
  meanings: MatchingOptionItem[];
  genders: MatchingOptionItem[];
  budgetPresets: MatchingBudgetPreset[];
  starterPrompts: string[];
}

export interface GigiQuickReply {
  label: string;
  message: string;
  action?: 'send' | 'recommend';
  budgetMin?: number;
  budgetMax?: number;
  gender?: 'male' | 'female';
}

export interface MatchingRec {
  id?: number;
  productId: number;
  productName: string;
  price: number;
  originalPrice?: number | null;
  thumbnailUrl: string | null;
  affiliateUrl: string | null;
  merchantSource?: string | null;
  matchScore: number;
  tierMatched?: string | number | null;
  scoreBreakdown?: Record<string, number> | null;
  matchReasons?: string[];
  meaningStatement?: string | null;
  isSavedToProfile?: boolean;
  rankOrder?: number;
  aiReason?: string | null;
  reasonSummary?: string | null;
}

export interface MatchingSession {
  id: string | number;
  userId?: number;
  status: string;
  recipientId?: number | null;
  recipientName?: string | null;
  occasion?: string | null;
  occasionSlug?: string | null;
  occasionLabel?: string | null;
  relationship?: string | null;
  relationshipLabel?: string | null;
  meaningSlugs?: string[];
  interestSlugs?: string[];
  avoidSlugs?: string[];
  avoidNotes?: string | null;
  notes?: string | null;
  errorReason?: string | null;
  budgetMin?: number | null;
  budgetMax?: number | null;
  prompt?: string | null;
  recommendations: MatchingRec[];
  createdAt: string;
}

export interface RecommendationListRes {
  items: MatchingRec[];
  total: number;
}

export interface CreateSessionPayload {
  userId: number;
  recipientId?: number;
  recipientName?: string;
  relationship: string;
  occasionSlug?: string;
  meaningSlugs?: string[];
  interestSlugs?: string[];
  avoidSlugs?: string[];
  avoidNotes?: string;
  notes?: string;
  gender?: string;
  tone?: string;
  closeness?: string;
  giftStyle?: string;
  relationshipStage?: string;
  conversationSummary?: string;
  budgetMin: number;
  budgetMax: number;
  useCoinBoost: boolean;
}

export interface ParseIntentHistoryItem {
  sender: 'user' | 'gigi';
  text: string;
}

export interface ParseIntentCriteriaCtx {
  recipientId?: number;
  recipientName?: string;
  relationship?: string;
  gender?: 'male' | 'female';
  occasion?: string;
  budgetMin?: number;
  budgetMax?: number;
  interests?: string[];
  meanings?: string[];
  avoidNotes?: string;
}

export interface ParseIntentPayload {
  userId?: number;
  autoCreateRecipient?: boolean;
  history?: ParseIntentHistoryItem[];
  currentStep?: string;
  currentCriteria?: ParseIntentCriteriaCtx;
}

export interface SaveProductPayload {
  userId: number;
  recipientId: number;
  productId: number;
  sessionId?: string;
  recommendationId?: number;
  productName: string;
  price: number;
  matchScore: number;
}

export interface ParsedIntentCriteria {
  recipientId?: number | null;
  recipientName?: string | null;
  relationship?: string | null;
  relationshipLabel?: string | null;
  occasion?: string | null;
  occasionSlug?: string | null;
  occasionLabel?: string | null;
  meaningSlugs?: string[];
  budgetMin?: number | null;
  budgetMax?: number | null;
  interestSlugs?: string[];
  removeInterestSlugs?: string[];
  avoidSlugs?: string[];
  avoidNotes?: string | null;
  notes?: string | null;
  gender?: string | null;
  tone?: string | null;
  closeness?: string | null;
  giftStyle?: string | null;
  relationshipStage?: string | null;
  contextSummary?: string | null;
}

export interface ParsedIntentRes {
  isGiftRelated: boolean;
  refusalMessage?: string | null;
  replyMessage?: string | null;
  nextStep?: string | null;
  readyToRecommend?: boolean;
  guideHint?: string | null;
  placeholder?: string | null;
  quickReplies?: GigiQuickReply[];
  extractedCriteria?: ParsedIntentCriteria | null;
  source?: string;
}
