import type { Recipient, RecipientGift, SavedGiftStatusRes } from '@/types';
import { apiReq, buildQuery, type QueryParams } from './http';

interface RawRecipient extends Partial<Recipient> {
  ageGroup?: string | null;
  birthday?: string | null;
  isLunarBirthDate?: boolean;
  notes?: string | null;
  avoidNotes?: string | null;
  sizes?: Record<string, string> | string | null;
  interestSlugs?: string[];
  completenessScore?: number;
}

interface RawRecipientGift extends Partial<RecipientGift> {
  thumbnailUrl?: string | null;
  giftedDate?: string | null;
  notes?: string | null;
}

function fmtSizes(raw: RawRecipient['sizes'], fallback?: string | null): string | null {
  if (typeof raw === 'string') {
    const clean = raw.trim();
    return clean.length > 0 ? clean : null;
  }
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const parts = Object.entries(raw)
      .filter(([, val]) => val !== undefined && val !== null && String(val).trim() !== '')
      .map(([k, val]) => `${k}: ${String(val).trim()}`);
    return parts.length > 0 ? parts.join(', ') : null;
  }
  return fallback ?? null;
}

function normRecipient(raw: RawRecipient): Recipient {
  const tags = Array.isArray(raw.tags)
    ? raw.tags
    : Array.isArray(raw.interestSlugs)
    ? raw.interestSlugs
    : [];
  return {
    id: Number(raw.id ?? 0),
    name: String(raw.name ?? ''),
    relationship: String(raw.relationship ?? ''),
    gender: raw.gender ?? null,
    ageRange: raw.ageRange ?? raw.ageGroup ?? null,
    birthDate: raw.birthDate ?? raw.birthday ?? null,
    isLunarBirthday: Boolean(raw.isLunarBirthday ?? raw.isLunarBirthDate ?? false),
    budgetMin: raw.budgetMin ?? null,
    budgetMax: raw.budgetMax ?? null,
    preferences: raw.preferences ?? raw.notes ?? null,
    dislikes: raw.dislikes ?? raw.avoidNotes ?? null,
    sizeNotes: fmtSizes(raw.sizes, raw.sizeNotes),
    tags,
    completionPercent: Number(
      raw.completionPercent ?? raw.completenessScore ?? 0,
    ),
  };
}

function normGift(raw: RawRecipientGift): RecipientGift {
  return {
    id: Number(raw.id ?? 0),
    recipientId: Number(raw.recipientId ?? 0),
    productId: Number(raw.productId ?? 0),
    productName: String(raw.productName ?? ''),
    productThumbnail: raw.productThumbnail ?? raw.thumbnailUrl ?? null,
    price: Number(raw.price ?? 0),
    status: raw.status === 'GIFTED' ? 'GIFTED' : 'SAVED',
    occasion: raw.occasion ?? null,
    giftedAt: raw.giftedAt ?? raw.giftedDate ?? null,
    note: raw.note ?? raw.notes ?? null,
  };
}

export async function getRecipients(): Promise<Recipient[]> {
  const res = await apiReq<RawRecipient[]>('/recipients');
  return Array.isArray(res) ? res.map(normRecipient) : [];
}

export async function getRecipient(id: number | string): Promise<Recipient> {
  const res = await apiReq<RawRecipient>(`/recipients/${id}`);
  return normRecipient(res);
}

export async function createRecipient(
  payload: Record<string, unknown>,
): Promise<Recipient> {
  const res = await apiReq<RawRecipient>('/recipients', {
    method: 'POST',
    body: payload,
  });
  return normRecipient(res);
}

export async function updateRecipient(
  id: number | string,
  payload: Record<string, unknown>,
): Promise<Recipient> {
  const res = await apiReq<RawRecipient>(`/recipients/${id}`, {
    method: 'PUT',
    body: payload,
  });
  return normRecipient(res);
}

export function deleteRecipient(id: number | string): Promise<unknown> {
  return apiReq<unknown>(`/recipients/${id}`, {
    method: 'DELETE',
  });
}

export async function getRecipientGifts(
  recipientId: number | string,
  params?: QueryParams,
): Promise<RecipientGift[]> {
  const res = await apiReq<RawRecipientGift[]>(
    `/recipients/${recipientId}/gifts${buildQuery(params)}`,
  );
  return Array.isArray(res) ? res.map(normGift) : [];
}

export function getSavedGiftStatus(
  productId: number | string,
): Promise<SavedGiftStatusRes> {
  return apiReq<SavedGiftStatusRes>(
    `/recipients/gifts/saved-status${buildQuery({ productId })}`,
  );
}

export async function saveRecipientGift(
  recipientId: number | string,
  payload: Record<string, unknown>,
): Promise<RecipientGift> {
  const res = await apiReq<RawRecipientGift>(
    `/recipients/${recipientId}/gifts/saved`,
    {
      method: 'POST',
      body: payload,
    },
  );
  return normGift(res);
}

export async function markGiftGifted(
  recipientId: number | string,
  giftId: number | string,
  payload?: Record<string, unknown>,
): Promise<RecipientGift> {
  const res = await apiReq<RawRecipientGift>(
    `/recipients/${recipientId}/gifts/${giftId}/mark-gifted`,
    {
      method: 'PATCH',
      body: payload ?? {},
    },
  );
  return normGift(res);
}

export async function updateRecipientGift(
  recipientId: number | string,
  giftId: number | string,
  payload: Record<string, unknown>,
): Promise<RecipientGift> {
  const res = await apiReq<RawRecipientGift>(
    `/recipients/${recipientId}/gifts/${giftId}`,
    {
      method: 'PATCH',
      body: payload,
    },
  );
  return normGift(res);
}

export function removeRecipientGift(
  recipientId: number | string,
  giftId: number | string,
): Promise<unknown> {
  return apiReq<unknown>(`/recipients/${recipientId}/gifts/${giftId}`, {
    method: 'DELETE',
  });
}
