import type {
  Recipient,
  RecipientGift,
  SavedGiftStatusRes,
} from '@/types';
import { apiReq } from './http';

export function getRecipients() {
  return apiReq<Recipient[]>('/recipients');
}

export function getRecipient(id: number | string) {
  return apiReq<Recipient>(`/recipients/${id}`);
}

export function createRecipient(payload: Record<string, unknown>) {
  return apiReq<Recipient>('/recipients', { method: 'POST', body: payload });
}

export function updateRecipient(
  id: number | string,
  payload: Record<string, unknown>,
) {
  return apiReq<Recipient>(`/recipients/${id}`, {
    method: 'PUT',
    body: payload,
  });
}

export function deleteRecipient(id: number | string) {
  return apiReq<unknown>(`/recipients/${id}`, { method: 'DELETE' });
}

export function getRecipientGifts(recipientId: number | string) {
  return apiReq<RecipientGift[]>(`/recipients/${recipientId}/gifts`);
}

export function getSavedGiftStatus(productId: number | string) {
  return apiReq<SavedGiftStatusRes>('/recipients/gifts/saved-status', {
    params: { productId },
  });
}

export function saveRecipientGift(
  recipientId: number | string,
  payload: Record<string, unknown>,
) {
  return apiReq<RecipientGift>(`/recipients/${recipientId}/gifts/saved`, {
    method: 'POST',
    body: payload,
  });
}

export function markGiftGifted(
  recipientId: number | string,
  giftId: number | string,
  payload?: Record<string, unknown>,
) {
  return apiReq<RecipientGift>(
    `/recipients/${recipientId}/gifts/${giftId}/mark-gifted`,
    { method: 'PATCH', body: payload ?? {} },
  );
}

export function updateRecipientGift(
  recipientId: number | string,
  giftId: number | string,
  payload: Record<string, unknown>,
) {
  return apiReq<RecipientGift>(`/recipients/${recipientId}/gifts/${giftId}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function removeRecipientGift(
  recipientId: number | string,
  giftId: number | string,
) {
  return apiReq<unknown>(`/recipients/${recipientId}/gifts/${giftId}`, {
    method: 'DELETE',
  });
}
