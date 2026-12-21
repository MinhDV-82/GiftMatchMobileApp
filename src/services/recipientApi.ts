import type { Recipient, RecipientGift, SavedGiftStatusRes } from '@/types';
import { apiReq, buildQuery } from './http';

export function getRecipients(): Promise<Recipient[]> {
  return apiReq<Recipient[]>('/recipients');
}

export function getRecipient(id: number | string): Promise<Recipient> {
  return apiReq<Recipient>(`/recipients/${id}`);
}

export function createRecipient(
  payload: Record<string, unknown>,
): Promise<Recipient> {
  return apiReq<Recipient>('/recipients', {
    method: 'POST',
    body: payload,
  });
}

export function updateRecipient(
  id: number | string,
  payload: Record<string, unknown>,
): Promise<Recipient> {
  return apiReq<Recipient>(`/recipients/${id}`, {
    method: 'PUT',
    body: payload,
  });
}

export function deleteRecipient(id: number | string): Promise<void> {
  return apiReq<void>(`/recipients/${id}`, {
    method: 'DELETE',
  });
}

export function getRecipientGifts(
  recipientId: number | string,
): Promise<RecipientGift[]> {
  return apiReq<RecipientGift[]>(`/recipients/${recipientId}/gifts`);
}

export function getSavedGiftStatus(
  productId: number | string,
): Promise<SavedGiftStatusRes> {
  return apiReq<SavedGiftStatusRes>(
    `/recipients/gifts/saved-status${buildQuery({ productId })}`,
  );
}

export function saveRecipientGift(
  recipientId: number | string,
  payload: Record<string, unknown>,
): Promise<RecipientGift> {
  return apiReq<RecipientGift>(`/recipients/${recipientId}/gifts/saved`, {
    method: 'POST',
    body: payload,
  });
}

export function markGiftGifted(
  recipientId: number | string,
  giftId: number | string,
  payload?: Record<string, unknown>,
): Promise<RecipientGift> {
  return apiReq<RecipientGift>(
    `/recipients/${recipientId}/gifts/${giftId}/mark-gifted`,
    {
      method: 'PATCH',
      body: payload ?? {},
    },
  );
}

export function updateRecipientGift(
  recipientId: number | string,
  giftId: number | string,
  payload: Record<string, unknown>,
): Promise<RecipientGift> {
  return apiReq<RecipientGift>(`/recipients/${recipientId}/gifts/${giftId}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function removeRecipientGift(
  recipientId: number | string,
  giftId: number | string,
): Promise<void> {
  return apiReq<void>(`/recipients/${recipientId}/gifts/${giftId}`, {
    method: 'DELETE',
  });
}
