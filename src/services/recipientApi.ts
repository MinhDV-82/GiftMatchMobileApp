import type { Recipient, RecipientGift, SavedGiftStatusRes } from '@/types';
import { apiReq, buildQuery, type QueryParams } from './http';

type RawRecipient = Partial<Recipient> & {
  ageGroup?: string | null;
  birthday?: string | null;
  isLunarBirthDate?: boolean;
  notes?: string | null;
  avoidNotes?: string | null;
  sizes?: Record<string, string> | string | null;
  interestSlugs?: string[];
  completenessScore?: number;
};

type RawGift = Partial<RecipientGift> & {
  thumbnailUrl?: string | null;
  giftedDate?: string | null;
  notes?: string | null;
};

function mapRecipient(raw: RawRecipient): Recipient {
  let sizeNotes: string | null = raw.sizeNotes ?? null;
  if (typeof raw.sizes === 'string') {
    sizeNotes = raw.sizes.trim() || null;
  } else if (raw.sizes && typeof raw.sizes === 'object') {
    const parts = Object.entries(raw.sizes)
      .filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '')
      .map(([k, v]) => `${k}: ${String(v).trim()}`);
    sizeNotes = parts.length > 0 ? parts.join(', ') : null;
  }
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
    sizeNotes,
    tags: raw.tags ?? raw.interestSlugs ?? [],
    completionPercent: Number(
      raw.completionPercent ?? raw.completenessScore ?? 0,
    ),
  };
}

function mapGift(raw: RawGift): RecipientGift {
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
  return Array.isArray(res) ? res.map(mapRecipient) : [];
}

export async function getRecipient(id: number | string): Promise<Recipient> {
  const res = await apiReq<RawRecipient>(`/recipients/${id}`);
  return mapRecipient(res);
}

export async function createRecipient(
  payload: Record<string, unknown>,
): Promise<Recipient> {
  const res = await apiReq<RawRecipient>('/recipients', {
    method: 'POST',
    body: payload,
  });
  return mapRecipient(res);
}

export async function updateRecipient(
  id: number | string,
  payload: Record<string, unknown>,
): Promise<Recipient> {
  const res = await apiReq<RawRecipient>(`/recipients/${id}`, {
    method: 'PUT',
    body: payload,
  });
  return mapRecipient(res);
}

export function deleteRecipient(id: number | string): Promise<unknown> {
  return apiReq<unknown>(`/recipients/${id}`, { method: 'DELETE' });
}

export async function getRecipientGifts(
  recipientId: number | string,
  params?: QueryParams,
): Promise<RecipientGift[]> {
  const res = await apiReq<RawGift[]>(
    `/recipients/${recipientId}/gifts${buildQuery(params)}`,
  );
  return Array.isArray(res) ? res.map(mapGift) : [];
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
  const res = await apiReq<RawGift>(
    `/recipients/${recipientId}/gifts/saved`,
    { method: 'POST', body: payload },
  );
  return mapGift(res);
}

export async function markGiftGifted(
  recipientId: number | string,
  giftId: number | string,
  payload?: Record<string, unknown>,
): Promise<RecipientGift> {
  const res = await apiReq<RawGift>(
    `/recipients/${recipientId}/gifts/${giftId}/mark-gifted`,
    { method: 'PATCH', body: payload ?? {} },
  );
  return mapGift(res);
}

export async function updateRecipientGift(
  recipientId: number | string,
  giftId: number | string,
  payload: Record<string, unknown>,
): Promise<RecipientGift> {
  const res = await apiReq<RawGift>(
    `/recipients/${recipientId}/gifts/${giftId}`,
    { method: 'PATCH', body: payload },
  );
  return mapGift(res);
}

export function removeRecipientGift(
  recipientId: number | string,
  giftId: number | string,
): Promise<unknown> {
  return apiReq<unknown>(`/recipients/${recipientId}/gifts/${giftId}`, {
    method: 'DELETE',
  });
}
