import type {
  CheckinStatus,
  CoinLedgerItem,
  LuckySpinConfig,
  LuckySpinResult,
  LuckySpinReward,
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

interface RawWalletInfo extends Partial<WalletInfo> {
  todayCheckedIn?: boolean;
  todaySpinsLeft?: number;
}

interface RawCheckinStatus extends Partial<CheckinStatus> {
  todayCheckedIn?: boolean;
  todayRewardCoins?: number;
  coinsEarned?: number;
  checkedInDates?: string[];
}

interface RawSpinSlot {
  id?: number;
  slotId?: number;
  label?: string;
  name?: string;
  rewardType?: string;
  coinAmount?: number;
  displayOrder?: number;
}

interface RawSpinConfig extends Partial<LuckySpinConfig> {
  freeSpinEnabled?: boolean;
  slots?: RawSpinSlot[];
}

interface RawSpinResult extends Partial<LuckySpinResult> {
  spinLogId?: string | number;
  rewardName?: string;
  coinsWon?: number;
  coinBalance?: number;
  availableCoin?: number;
}

interface RawSpinHistoryRes {
  items?: RawSpinResult[];
}

function normWallet(raw: RawWalletInfo | null | undefined): WalletInfo {
  const avail = Number(raw?.availableCoin ?? 0);
  const locked = Number(raw?.lockedCoin ?? 0);
  return {
    availableCoin: avail,
    lockedCoin: locked,
    totalCoin: Number(raw?.totalCoin ?? avail + locked),
    currentStreak: Number(raw?.currentStreak ?? 0),
    checkedInToday: Boolean(raw?.checkedInToday ?? raw?.todayCheckedIn ?? false),
    freeSpinsRemaining: Number(
      raw?.freeSpinsRemaining ?? raw?.todaySpinsLeft ?? 0,
    ),
  };
}

function normCheckin(
  raw: RawCheckinStatus | null | undefined,
  forceChecked = false,
): CheckinStatus {
  const checkedDates = Array.isArray(raw?.checkedDays)
    ? raw.checkedDays
    : Array.isArray(raw?.checkedInDates)
    ? raw.checkedInDates
    : undefined;
  return {
    checkedInToday:
      forceChecked || Boolean(raw?.checkedInToday ?? raw?.todayCheckedIn),
    currentStreak: Number(raw?.currentStreak ?? 0),
    todayRewardCoin: Number(
      raw?.todayRewardCoin ?? raw?.todayRewardCoins ?? raw?.coinsEarned ?? 0,
    ),
    ...(checkedDates ? { checkedDays: checkedDates } : {}),
    ...(typeof raw?.coinBalance === 'number'
      ? { coinBalance: raw.coinBalance }
      : {}),
    ...(typeof raw?.nextRewardCoins === 'number'
      ? { nextRewardCoins: raw.nextRewardCoins }
      : {}),
  };
}

function normSpinConfig(raw: RawSpinConfig | null | undefined): LuckySpinConfig {
  const rawList = Array.isArray(raw?.rewards)
    ? raw.rewards
    : Array.isArray(raw?.slots)
    ? raw.slots
    : [];
  const rewards: LuckySpinReward[] = rawList.map((item, idx) => {
    const slot = item as RawSpinSlot;
    return {
      id: Number(slot.id ?? slot.slotId ?? idx + 1),
      label: String(slot.label ?? slot.name ?? ''),
      rewardType: String(slot.rewardType ?? 'EMPTY'),
      ...(typeof slot.coinAmount === 'number'
        ? { coinAmount: slot.coinAmount }
        : {}),
      displayOrder: Number(slot.displayOrder ?? idx + 1),
    };
  });
  const freePerDay =
    typeof raw?.freeSpinsPerDay === 'number'
      ? raw.freeSpinsPerDay
      : raw?.freeSpinEnabled === false
      ? 0
      : 1;
  return {
    freeSpinsPerDay: freePerDay,
    rewards,
  };
}

function normSpinResult(raw: RawSpinResult): LuckySpinResult {
  return {
    spinId: raw.spinId ?? raw.spinLogId,
    rewardLabel: String(raw.rewardLabel ?? raw.rewardName ?? ''),
    rewardType: String(raw.rewardType ?? 'EMPTY'),
    coinAwarded: Number(raw.coinAwarded ?? raw.coinsWon ?? 0),
    ...(typeof raw.balanceAfter === 'number' ||
    typeof raw.coinBalance === 'number' ||
    typeof raw.availableCoin === 'number'
      ? {
          balanceAfter: Number(
            raw.balanceAfter ?? raw.coinBalance ?? raw.availableCoin,
          ),
        }
      : {}),
  };
}

export async function getWallet(params?: QueryParams): Promise<WalletInfo> {
  const res = await apiReq<RawWalletInfo>(`/wallet${buildQuery(params)}`);
  return normWallet(res);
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
  const res = await apiReq<RawCheckinStatus>(
    `/wallet/checkin/status${buildQuery(params)}`,
  );
  return normCheckin(res);
}

export async function dailyCheckin(userId?: number): Promise<CheckinStatus> {
  const body =
    typeof userId === 'number' && userId > 0 ? { userId } : {};
  const res = await apiReq<RawCheckinStatus>('/wallet/checkin', {
    method: 'POST',
    body,
  });
  return normCheckin(res, true);
}

export async function getLuckySpinConfig(): Promise<LuckySpinConfig> {
  const res = await apiReq<RawSpinConfig>('/wallet/lucky-spin/config', {
    auth: false,
  });
  return normSpinConfig(res);
}

export async function spinLuckyWheel(opts: {
  userId: number;
  mode?: 'FREE' | 'PAID';
  idempotencyKey?: string;
}): Promise<LuckySpinResult> {
  const res = await apiReq<RawSpinResult>('/wallet/lucky-spin', {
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
  return normSpinResult(res);
}

export async function getLuckySpinHistory(
  params: QueryParams & { userId: number },
): Promise<LuckySpinResult[]> {
  const res = await apiReq<RawSpinResult[] | RawSpinHistoryRes>(
    `/wallet/lucky-spin/history${buildQuery(params)}`,
  );
  if (Array.isArray(res)) {
    return res.map(normSpinResult);
  }
  return Array.isArray(res?.items) ? res.items.map(normSpinResult) : [];
}
