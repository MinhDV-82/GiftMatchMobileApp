export interface MatchingRec {
  id?: number;
  productId: number;
  productName: string;
  price: number;
  thumbnailUrl: string | null;
  affiliateUrl: string | null;
  matchScore: number;
  tierMatched?: string | null;
  scoreBreakdown?: Record<string, number> | null;
  matchReasons?: string[];
  meaningStatement?: string | null;
  isSavedToProfile?: boolean;
  rankOrder?: number;
  aiReason?: string | null;
}

export interface MatchingSession {
  id: string | number;
  status: string;
  recipientId?: number | null;
  occasionSlug?: string | null;
  relationship?: string | null;
  budgetMin?: number | null;
  budgetMax?: number | null;
  recommendations: MatchingRec[];
  createdAt: string;
}
