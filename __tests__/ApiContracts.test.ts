import AsyncStorage from '@react-native-async-storage/async-storage';
import { filterLocalList, EMPTY_FILTER } from '@/screens/catalog/CatalogSheets';
import {
  clearTokens,
  dailyCheckin,
  enableShare,
  getBlockedUsers,
  getCheckinStatus,
  getEvents,
  getHolidays,
  getLedger,
  getLuckySpinConfig,
  getLuckySpinHistory,
  getNotifSettings,
  getPublicWishlist,
  getRecipientGifts,
  getRecipients,
  getSessionDetail,
  getSessions,
  getWallet,
  saveTokens,
  spinLuckyWheel,
  submitReport,
  trackAffiliateClick,
  updateNotifSettings,
} from '@/services';
import type { GiftProduct } from '@/types';
import { calcCrmPct, parseApiErr } from '@/utils';

function mockFetchOnce(body: unknown, status = 200) {
  const fn = jest.fn(async (_url: string, _init?: RequestInit) => ({
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(body),
  }));
  (globalThis as unknown as { fetch: typeof fetch }).fetch =
    fn as unknown as typeof fetch;
  return fn;
}

function mockFetchSeq(
  replies: Array<{ body: unknown; status?: number }>,
) {
  let idx = 0;
  const fn = jest.fn(async (_url: string, _init?: RequestInit) => {
    const cur = replies[Math.min(idx, replies.length - 1)];
    idx += 1;
    const status = cur.status ?? 200;
    return {
      ok: status >= 200 && status < 300,
      status,
      text: async () => JSON.stringify(cur.body),
    };
  });
  (globalThis as unknown as { fetch: typeof fetch }).fetch =
    fn as unknown as typeof fetch;
  return fn;
}

beforeEach(async () => {
  await AsyncStorage.clear();
  await clearTokens();
});

test('parseApiErr unwraps NestJS nested error envelopes and stays idempotent', () => {
  const dup = parseApiErr({
    success: false,
    statusCode: 409,
    error: {
      errorCode: 'WISHLIST_ITEM_ALREADY_EXISTS',
      message: 'Already saved',
    },
    path: '/api/v1/wishlists/items',
  });
  expect(dup.status).toBe(409);
  expect(dup.errorCode).toBe('WISHLIST_ITEM_ALREADY_EXISTS');
  expect(dup.message).toBe('Already saved');
  expect(parseApiErr(dup)).toEqual(dup);

  const pwErr = parseApiErr({
    success: false,
    statusCode: 422,
    error: {
      errorCode: 'UNPROCESSABLE_ENTITY',
      message: 'Invalid old password',
      details: { oldPassword: 'incorrectOldPassword' },
    },
  });
  expect(pwErr.errors?.oldPassword).toBe('incorrectOldPassword');
  expect(pwErr.details?.oldPassword).toBe('incorrectOldPassword');

  const valErr = parseApiErr({
    success: false,
    statusCode: 400,
    error: {
      errorCode: 'VALIDATION_ERROR',
      message: 'Validation failed',
      details: ['email must be email', 'password too short'],
    },
  });
  expect(valErr.message).toBe('email must be email, password too short');

  const legacy = parseApiErr({ statusCode: 400, error: 'Bad Request' });
  expect(legacy.errorCode).toBe('Bad Request');
});

test('http optionalAuth retries anonymously on stale JWT and avoids double-send for guests', async () => {
  const guestFetch = mockFetchOnce(
    {
      success: false,
      statusCode: 401,
      error: { errorCode: 'UNAUTHORIZED', message: 'Unauthorized' },
    },
    401,
  );
  await expect(
    submitReport({
      targetType: 'GIGI_AI',
      targetId: 'msg-1',
      reason: 'AI_MISLEADING',
    }),
  ).rejects.toMatchObject({ status: 401, errorCode: 'UNAUTHORIZED' });
  expect(guestFetch).toHaveBeenCalledTimes(1);

  await saveTokens('expired_tok', 'bad_ref');
  const staleFetch = mockFetchSeq([
    { body: { statusCode: 401, error: { errorCode: 'UNAUTHORIZED', message: 'Expired' } }, status: 401 },
    { body: { statusCode: 401, error: { errorCode: 'UNAUTHORIZED', message: 'Bad refresh' } }, status: 401 },
    {
      body: {
        success: true,
        statusCode: 201,
        message: 'Created',
        data: { id: 9, targetType: 'GIGI_AI', targetId: 'msg-1', reason: 'AI_MISLEADING', status: 'PENDING', slaHours: 24, createdAt: '2026-12-21' },
      },
      status: 201,
    },
  ]);

  const res = await submitReport({
    targetType: 'GIGI_AI',
    targetId: 'msg-1',
    reason: 'AI_MISLEADING',
  });
  expect(res.slaHours).toBe(24);
  expect(staleFetch).toHaveBeenCalledTimes(3);
  const retryInit = staleFetch.mock.calls[2][1] as unknown as RequestInit;
  const retryHeaders = retryInit.headers as Record<string, string>;
  expect(retryHeaders.Authorization).toBeUndefined();
});

test('http optionalAuth refreshes token on 401 and forwards Bearer on public wishlist & affiliate click', async () => {
  await saveTokens('old_tok', 'good_ref');
  const fn = mockFetchSeq([
    { body: { statusCode: 401 }, status: 401 },
    { body: { success: true, data: { token: 'new_tok', refreshToken: 'new_ref', tokenExpires: 999 } }, status: 200 },
    { body: { success: true, data: { ownerName: 'Lan', publicTitle: null, items: [] } }, status: 200 },
    { body: { success: true, data: { productId: 5, clickCount: 3, redirectUrl: 'https://shopee.vn/p' } }, status: 200 },
  ]);

  const wl = await getPublicWishlist('tok_1234567890123456');
  expect(wl.ownerName).toBe('Lan');
  const wlRetryHeaders = (fn.mock.calls[2][1] as unknown as RequestInit)
    .headers as Record<string, string>;
  expect(wlRetryHeaders.Authorization).toBe('Bearer new_tok');

  const click = await trackAffiliateClick(5, { sourceScreen: 'PRODUCT_DETAIL' });
  expect(click.redirectUrl).toBe('https://shopee.vn/p');
  const clickHeaders = (fn.mock.calls[3][1] as unknown as RequestInit)
    .headers as Record<string, string>;
  expect(clickHeaders.Authorization).toBe('Bearer new_tok');

  mockFetchOnce({ success: true, data: { isActive: true, shareToken: 'abc', shareUrl: null, publicTitle: null, viewCount: 0 } });
  await enableShare('');
  const shareBody = JSON.parse(
    String(((globalThis as unknown as { fetch: jest.Mock }).fetch.mock.calls[0][1] as RequestInit).body),
  );
  expect(shareBody).toEqual({ publicTitle: '' });
});

test('safetyApi, matchingApi, recipientApi normalize real backend shapes', async () => {
  mockFetchOnce({
    success: true,
    data: {
      items: [{ id: 1, blockedUserId: 9, blockedUserName: 'Spam', createdAt: '2026-12-20' }],
      total: 1,
    },
  });
  const blocks = await getBlockedUsers();
  expect(blocks).toHaveLength(1);
  expect(blocks[0].blockedUserId).toBe(9);

  const matchFetch = mockFetchSeq([
    {
      body: {
        success: true,
        data: {
          items: [
            {
              id: '550e8400-e29b-41d4-a716-446655440000',
              status: 'COMPLETED',
              occasionSlug: 'sinh-nhat',
              recommendations: [
                {
                  productId: 12,
                  productName: 'Trà hoa',
                  price: 300000,
                  thumbnailUrl: null,
                  affiliateUrl: null,
                  matchScore: 95,
                  matchReasons: ['Hợp sở thích'],
                  scoreBreakdown: { hobby: 96, budget: 94 },
                },
              ],
              createdAt: '2026-12-20',
            },
          ],
          total: 1,
          page: 1,
          limit: 20,
        },
      },
    },
    {
      body: {
        success: true,
        data: {
          id: '550e8400-e29b-41d4-a716-446655440000',
          status: 'COMPLETED',
          occasionSlug: 'ky-niem',
          recommendations: [],
          createdAt: '2026-12-20',
        },
      },
    },
  ]);

  const sessions = await getSessions({ userId: 7 });
  expect(String(matchFetch.mock.calls[0][0])).toContain('userId=7');
  expect(sessions[0].id).toBe('550e8400-e29b-41d4-a716-446655440000');
  expect(sessions[0].occasion).toBe('sinh-nhat');
  expect(sessions[0].recommendations[0].totalScore).toBe(95);
  expect(sessions[0].recommendations[0].scoreBreakdown).toEqual([
    { label: 'hobby', score: 96 },
    { label: 'budget', score: 94 },
  ]);

  const detail = await getSessionDetail('550e8400-e29b-41d4-a716-446655440000');
  expect(detail.occasion).toBe('ky-niem');

  mockFetchSeq([
    {
      body: {
        success: true,
        data: [
          {
            id: 3,
            name: 'Mẹ Lan',
            relationship: 'Mẹ',
            ageGroup: '50-60',
            birthday: '1970-08-15',
            isLunarBirthDate: true,
            notes: 'Thích trà',
            avoidNotes: 'Không ngọt',
            sizes: { shirt: 'L', shoe: '37' },
            interestSlugs: ['tra-thao-moc'],
            completenessScore: 80,
          },
          {
            id: 4,
            name: 'Bạn An',
            relationship: 'Bạn bè',
            sizes: {},
            completenessScore: 20,
          },
        ],
      },
    },
    {
      body: {
        success: true,
        data: [
          {
            id: 8,
            recipientId: 3,
            productId: 12,
            productName: 'Trà hoa',
            thumbnailUrl: 'https://img/a.png',
            price: 300000,
            status: 'GIFTED',
            giftedDate: '2026-10-20',
            notes: 'Rất thích',
          },
        ],
      },
    },
  ]);

  const recs = await getRecipients();
  expect(recs[0].ageRange).toBe('50-60');
  expect(recs[0].birthDate).toBe('1970-08-15');
  expect(recs[0].isLunarBirthday).toBe(true);
  expect(recs[0].preferences).toBe('Thích trà');
  expect(recs[0].dislikes).toBe('Không ngọt');
  expect(recs[0].sizeNotes).toBe('shirt: L, shoe: 37');
  expect(recs[0].completionPercent).toBe(80);
  expect(recs[1].sizeNotes).toBeNull();
  expect(calcCrmPct(recs[0])).toBeGreaterThan(0);

  const gifts = await getRecipientGifts(3);
  expect(gifts[0].productThumbnail).toBe('https://img/a.png');
  expect(gifts[0].giftedAt).toBe('2026-10-20');
  expect(gifts[0].note).toBe('Rất thích');
});

test('walletApi and eventApi normalize backend DTOs and preserve ledger meta', async () => {
  const walletFetch = mockFetchSeq([
    {
      body: {
        success: true,
        data: { availableCoin: 120, lockedCoin: 0, totalCoin: 120, currentStreak: 4, todayCheckedIn: true, todaySpinsLeft: 2 },
      },
    },
    {
      body: {
        success: true,
        data: [{ id: '1001', type: 'CREDIT', amount: 10, source: 'CHECKIN', createdAt: '2026-12-20' }],
        meta: { page: 1, pageSize: 20, total: 25, totalPages: 2, hasNextPage: true },
      },
    },
    {
      body: {
        success: true,
        data: { todayCheckedIn: false, currentStreak: 2, todayRewardCoins: 10, checkedInDates: ['2026-12-19'] },
      },
    },
    {
      body: {
        success: true,
        data: { coinsEarned: 10, currentStreak: 3, nextRewardCoins: 15, coinBalance: 130 },
      },
    },
    {
      body: {
        success: true,
        data: { freeSpinEnabled: true, slots: [{ slotId: 1, name: '+10 Xu', rewardType: 'COIN', coinAmount: 10 }] },
      },
    },
    {
      body: {
        success: true,
        data: { spinLogId: 'sp-1', rewardName: '+10 Xu', rewardType: 'COIN', coinsWon: 10, coinBalance: 140 },
      },
    },
    {
      body: {
        success: true,
        data: { items: [{ spinLogId: 'sp-1', rewardName: '+10 Xu', rewardType: 'COIN', coinsWon: 10 }] },
      },
    },
  ]);

  const w = await getWallet();
  expect(w.checkedInToday).toBe(true);
  expect(w.freeSpinsRemaining).toBe(2);

  const ledger = await getLedger({ userId: 7, page: 1, pageSize: 20 });
  expect(ledger.items[0].id).toBe('1001');
  expect(ledger.hasNextPage).toBe(true);
  expect(ledger.total).toBe(25);

  const st = await getCheckinStatus({ userId: 7 });
  expect(st.todayRewardCoin).toBe(10);
  expect(st.checkedDays).toEqual(['2026-12-19']);

  const done = await dailyCheckin(7);
  expect(done.checkedInToday).toBe(true);
  expect(done.todayRewardCoin).toBe(10);
  expect(done.coinBalance).toBe(130);

  const cfg = await getLuckySpinConfig();
  expect(cfg.freeSpinsPerDay).toBe(1);
  expect(cfg.rewards[0].label).toBe('+10 Xu');

  const spin = await spinLuckyWheel({ userId: 7, idempotencyKey: 'key-1' });
  expect(spin.spinId).toBe('sp-1');
  expect(spin.coinAwarded).toBe(10);
  expect(spin.balanceAfter).toBe(140);
  const spinBody = JSON.parse(
    String((walletFetch.mock.calls[5][1] as unknown as RequestInit).body),
  );
  expect(spinBody).toEqual({ userId: 7, mode: 'FREE', idempotencyKey: 'key-1' });

  const hist = await getLuckySpinHistory({ userId: 7 });
  expect(String(walletFetch.mock.calls[6][0])).toContain('userId=7');
  expect(hist[0].rewardLabel).toBe('+10 Xu');

  const evFetch = mockFetchSeq([
    {
      body: {
        success: true,
        data: [{ id: 15, title: 'Sinh nhật Mẹ', calendarType: 'LUNAR', eventDay: 15, eventMonth: 8, nextOccurrenceSolar: '2026-09-25', daysLeft: 3, remindDaysBefore: [7, 3, 1], isActive: false, recipientNameSnapshot: 'Mẹ Lan' }],
      },
    },
    {
      body: {
        success: true,
        data: { userId: 7, items: [{ key: 'tet', name: 'Tết Nguyên Đán', day: 1, month: 1, calendarType: 'LUNAR', daysLeft: 30 }] },
      },
    },
    {
      body: {
        success: true,
        data: { channelWebPush: true, channelEmail: false, remindEvent7Days: true, remindEvent1Day: true },
      },
    },
    {
      body: {
        success: true,
        data: { channelWebPush: false, channelEmail: true, remindEvent7Days: true },
      },
    },
  ]);

  const evs = await getEvents({ userId: 7 });
  expect(evs[0].day).toBe(15);
  expect(evs[0].daysRemaining).toBe(3);
  expect(evs[0].isEnabled).toBe(false);
  expect(evs[0].recipientName).toBe('Mẹ Lan');

  const hols = await getHolidays({ userId: 7 });
  expect(String(evFetch.mock.calls[1][0])).toContain('userId=7');
  expect(hols[0].key).toBe('tet');

  const ns = await getNotifSettings({ userId: 7 });
  expect(ns.pushEnabled).toBe(true);
  expect(ns.remindDaysBefore).toEqual([7, 1]);

  const updated = await updateNotifSettings({ pushEnabled: false, emailEnabled: true, remindDaysBefore: [7] }, { userId: 7 });
  expect(updated.pushEnabled).toBe(false);
  const putBody = JSON.parse(String((evFetch.mock.calls[3][1] as unknown as RequestInit).body));
  expect(putBody.channelWebPush).toBe(false);
  expect(putBody.channelEmail).toBe(true);
  expect(putBody.remindEvent7Days).toBe(true);
  expect(putBody.remindEvent3Days).toBe(false);
});

test('filterLocalList handles canonical Vietnamese slugs and tet alias', () => {
  const sample: GiftProduct[] = [
    {
      id: 1,
      name: 'Nến thơm',
      price: 250000,
      thumbnailUrl: null,
      affiliateUrl: null,
      merchantSource: 'SHOPEE',
      tagSlugs: ['nguoi-yeu', 'ky-niem'],
    },
    {
      id: 2,
      name: 'Hộp trà Tết',
      price: 450000,
      thumbnailUrl: null,
      affiliateUrl: null,
      merchantSource: 'SHOPEE',
      tagSlugs: ['me', 'tet'],
    },
  ];

  expect(filterLocalList(sample, { ...EMPTY_FILTER, recipient: 'partner' }).map(i => i.id)).toEqual([1]);
  expect(filterLocalList(sample, { ...EMPTY_FILTER, recipient: 'mother' }).map(i => i.id)).toEqual([2]);
  expect(filterLocalList(sample, { ...EMPTY_FILTER, occasion: 'le-tet' }).map(i => i.id)).toEqual([2]);
  expect(filterLocalList(sample, { ...EMPTY_FILTER, occasion: 'ky-niem' }).map(i => i.id)).toEqual([1]);
});
