import type {
  CheckinStatus,
  CoinLedgerItem,
  LuckySpinConfig,
  LuckySpinResult,
  WalletInfo,
} from '@/types';
import { apiReq, apiReqWithMeta, buildQuery, type QueryParams } from './http';

export interface CoinLedgerRes {
  items: CoinLedgerItem[];
  total?: number;
  page?: number;
  pageSize?: number;
  totalPages?: number;
  hasNextPage?: boolean;
}

type RawSpin = Partial<LuckySpinResult> & {
  spinLogId?: string | number;
  rewardName?: string;
  coinsWon?: number;
  coinBalance?: number;
  availableCoin?: number;
};

type RawCheckin = Partial<CheckinStatus> & {
  todayCheckedIn?: boolean;
  todayRewardCoins?: number;
  coinsEarned?: number;
  checkedInDates?: string[];
};

function mapSpin(raw: RawSpin): LuckySpinResult {
  const balance = raw.balanceAfter ?? raw.coinBalance ?? raw.availableCoin;
  return {
    spinId: raw.spinId ?? raw.spinLogId,
    rewardLabel: String(raw.rewardLabel ?? raw.rewardName ?? ''),
    rewardType: String(raw.rewardType ?? 'EMPTY'),
    coinAwarded: Number(raw.coinAwarded ?? raw.coinsWon ?? 0),
    ...(typeof balance === 'number' ? { balanceAfter: balance } : {}),
  };
}

export async function getWallet(params?: QueryParams): Promise<WalletInfo> {
  const res = await apiReq<
    Partial<WalletInfo> & { todayCheckedIn?: boolean; todaySpinsLeft?: number }
  >(`/wallet${buildQuery(params)}`);
  const avail = Number(res?.availableCoin ?? 0);
  const locked = Number(res?.lockedCoin ?? 0);
  return {
    availableCoin: avail,
    lockedCoin: locked,
    totalCoin: Number(res?.totalCoin ?? avail + locked),
    currentStreak: Number(res?.currentStreak ?? 0),
    checkedInToday: Boolean(res?.checkedInToday ?? res?.todayCheckedIn ?? false),
    freeSpinsRemaining: Number(
      res?.freeSpinsRemaining ?? res?.todaySpinsLeft ?? 0,
    ),
  };
}

export async function getLedger(params?: QueryParams): Promise<CoinLedgerRes> {
  const { data, meta } = await apiReqWithMeta<CoinLedgerItem[] | CoinLedgerRes>(
    `/wallet/ledger${buildQuery(params)}`,
  );
  if (Array.isArray(data)) {
    return {
      items: data,
      ...(typeof meta?.total === 'number' ? { total: meta.total } : {}),
      ...(typeof meta?.page === 'number' ? { page: meta.page } : {}),
      ...(typeof meta?.pageSize === 'number' ? { pageSize: meta.pageSize } : {}),
      ...(typeof meta?.totalPages === 'number'
        ? { totalPages: meta.totalPages }
        : {}),
      ...(typeof meta?.hasNextPage === 'boolean'
        ? { hasNextPage: meta.hasNextPage }
        : {}),
    };
  }
  return {
    items: Array.isArray(data?.items) ? data.items : [],
    ...(typeof data?.total === 'number' ? { total: data.total } : {}),
  };
}

export async function getCheckinStatus(
  params?: QueryParams,
): Promise<CheckinStatus> {
  const res = await apiReq<RawCheckin>(
    `/wallet/checkin/status${buildQuery(params)}`,
  );
  const days = res?.checkedDays ?? res?.checkedInDates;
  return {
    checkedInToday: Boolean(res?.checkedInToday ?? res?.todayCheckedIn),
    currentStreak: Number(res?.currentStreak ?? 0),
    todayRewardCoin: Number(
      res?.todayRewardCoin ?? res?.todayRewardCoins ?? res?.coinsEarned ?? 0,
    ),
    ...(Array.isArray(days) ? { checkedDays: days } : {}),
    ...(typeof res?.coinBalance === 'number'
      ? { coinBalance: res.coinBalance }
      : {}),
    ...(typeof res?.nextRewardCoins === 'number'
      ? { nextRewardCoins: res.nextRewardCoins }
      : {}),
  };
}

export async function dailyCheckin(userId?: number): Promise<CheckinStatus> {
  const body = userId && userId > 0 ? { userId } : {};
  const res = await apiReq<RawCheckin>('/wallet/checkin', {
    method: 'POST',
    body,
  });
  const days = res?.checkedDays ?? res?.checkedInDates;
  return {
    checkedInToday: true,
    currentStreak: Number(res?.currentStreak ?? 0),
    todayRewardCoin: Number(
      res?.todayRewardCoin ?? res?.todayRewardCoins ?? res?.coinsEarned ?? 0,
    ),
    ...(Array.isArray(days) ? { checkedDays: days } : {}),
    ...(typeof res?.coinBalance === 'number'
      ? { coinBalance: res.coinBalance }
      : {}),
    ...(typeof res?.nextRewardCoins === 'number'
      ? { nextRewardCoins: res.nextRewardCoins }
      : {}),
  };
}

export async function getLuckySpinConfig(): Promise<LuckySpinConfig> {
  const res = await apiReq<{
    freeSpinsPerDay?: number;
    freeSpinEnabled?: boolean;
    rewards?: Array<Record<string, unknown>>;
    slots?: Array<Record<string, unknown>>;
  }>('/wallet/lucky-spin/config', { auth: false });
  const list = res?.rewards ?? res?.slots ?? [];
  return {
    freeSpinsPerDay:
      typeof res?.freeSpinsPerDay === 'number'
        ? res.freeSpinsPerDay
        : res?.freeSpinEnabled === false
        ? 0
        : 1,
    rewards: list.map((slot, idx) => ({
      id: Number(slot.id ?? slot.slotId ?? idx + 1),
      label: String(slot.label ?? slot.name ?? ''),
      rewardType: String(slot.rewardType ?? 'EMPTY'),
      ...(typeof slot.coinAmount === 'number'
        ? { coinAmount: slot.coinAmount }
        : {}),
      displayOrder: Number(slot.displayOrder ?? idx + 1),
    })),
  };
}

export async function spinLuckyWheel(opts: {
  userId: number;
  mode?: 'FREE' | 'PAID';
  idempotencyKey?: string;
}): Promise<LuckySpinResult> {
  const res = await apiReq<RawSpin>('/wallet/lucky-spin', {
    method: 'POST',
    body: {
      userId: opts.userId,
      mode: opts.mode ?? 'FREE',
      ...(opts.idempotencyKey ? { idempotencyKey: opts.idempotencyKey } : {}),
    },
    headers: opts.idempotencyKey
      ? { 'Idempotency-Key': opts.idempotencyKey }
      : undefined,
  });
  return mapSpin(res);
}

export async function getLuckySpinHistory(
  params: QueryParams & { userId: number },
): Promise<LuckySpinResult[]> {
  const res = await apiReq<RawSpin[] | { items?: RawSpin[] }>(
    `/wallet/lucky-spin/history${buildQuery(params)}`,
  );
  const list = Array.isArray(res) ? res : res?.items ?? [];
  return list.map(mapSpin);
}
