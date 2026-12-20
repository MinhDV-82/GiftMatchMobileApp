import type {
  CheckinStatus,
  CoinLedgerItem,
  LuckySpinConfig,
  LuckySpinResult,
  WalletInfo,
} from '@/types';
import { apiReq, buildQuery, type QueryParams } from './http';

export interface CoinLedgerRes {
  items: CoinLedgerItem[];
  total?: number;
}

export function getWallet(): Promise<WalletInfo> {
  return apiReq<WalletInfo>('/wallet');
}

export function getLedger(
  params?: QueryParams,
): Promise<CoinLedgerRes | CoinLedgerItem[]> {
  return apiReq<CoinLedgerRes | CoinLedgerItem[]>(
    `/wallet/ledger${buildQuery(params)}`,
  );
}

export function getCheckinStatus(): Promise<CheckinStatus> {
  return apiReq<CheckinStatus>('/wallet/checkin/status');
}

export function dailyCheckin(): Promise<CheckinStatus> {
  return apiReq<CheckinStatus>('/wallet/checkin', {
    method: 'POST',
    body: {},
  });
}

export function getLuckySpinConfig(): Promise<LuckySpinConfig> {
  return apiReq<LuckySpinConfig>('/wallet/lucky-spin/config', {
    auth: false,
  });
}

export function spinLuckyWheel(
  idempotencyKey?: string,
): Promise<LuckySpinResult> {
  return apiReq<LuckySpinResult>('/wallet/lucky-spin', {
    method: 'POST',
    body: {},
    headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
  });
}

export function getLuckySpinHistory(): Promise<LuckySpinResult[]> {
  return apiReq<LuckySpinResult[]>('/wallet/lucky-spin/history');
}
