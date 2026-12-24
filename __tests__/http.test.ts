import {
  apiClient,
  apiReq,
  bumpAuthEpoch,
  setUnauthorizedHandler,
} from '@/services/http';
import * as storage from '@/services/storage';

jest.mock('@/services/storage', () => ({
  getTokens: jest.fn(),
  saveTokens: jest.fn(() => Promise.resolve()),
  clearTokens: jest.fn(() => Promise.resolve()),
}));

const reqSpy = jest.spyOn(apiClient, 'request');
const postSpy = jest.spyOn(apiClient, 'post');
const getTokensMock = storage.getTokens as jest.Mock;
const saveTokensMock = storage.saveTokens as jest.Mock;
const clearTokensMock = storage.clearTokens as jest.Mock;

afterEach(() => {
  reqSpy.mockReset();
  postSpy.mockReset();
  getTokensMock.mockReset();
  saveTokensMock.mockClear();
  clearTokensMock.mockClear();
  setUnauthorizedHandler(null);
});

describe('http apiReq', () => {
  it('chuẩn hóa lỗi khi retry sau refresh token thất bại', async () => {
    getTokensMock.mockResolvedValue({
      token: 'old-access',
      refreshToken: 'valid-refresh',
    });
    reqSpy
      .mockRejectedValueOnce({
        isAxiosError: true,
        response: { status: 401, data: { message: 'Token expired' } },
      })
      .mockRejectedValueOnce({
        isAxiosError: true,
        response: {
          status: 500,
          data: {
            error: {
              errorCode: 'INTERNAL_ERR',
              message: 'Lỗi máy chủ',
            },
          },
        },
      });
    postSpy.mockResolvedValueOnce({
      data: {
        data: { token: 'new-access', refreshToken: 'new-refresh' },
      },
    });

    await expect(apiReq('/users/me')).rejects.toEqual({
      status: 500,
      errorCode: 'INTERNAL_ERR',
      message: 'Lỗi máy chủ',
    });
  });

  it('gọi unauthorized handler và xóa token khi refresh thất bại trên endpoint bắt buộc auth', async () => {
    const onUnauthorized = jest.fn(() => {
      bumpAuthEpoch();
    });
    setUnauthorizedHandler(onUnauthorized);
    getTokensMock.mockResolvedValue({
      token: 'expired',
      refreshToken: 'bad-refresh',
    });
    reqSpy.mockRejectedValueOnce({
      isAxiosError: true,
      response: { status: 401, data: { message: 'Unauthorized' } },
    });
    postSpy.mockRejectedValueOnce({
      isAxiosError: true,
      response: { status: 401, data: { message: 'Invalid refresh' } },
    });

    await expect(apiReq('/users/me')).rejects.toMatchObject({
      status: 401,
      message: 'Unauthorized',
    });
    expect(clearTokensMock).toHaveBeenCalled();
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('gộp nhiều request 401 đồng thời thành 1 lần refresh và chỉ gọi unauthorized 1 lần', async () => {
    const onUnauthorized = jest.fn(() => {
      bumpAuthEpoch();
    });
    setUnauthorizedHandler(onUnauthorized);
    getTokensMock.mockResolvedValue({
      token: 'expired',
      refreshToken: 'bad-refresh',
    });
    reqSpy.mockRejectedValue({
      isAxiosError: true,
      response: { status: 401, data: { message: 'Unauthorized' } },
    });
    postSpy.mockRejectedValueOnce({
      isAxiosError: true,
      response: { status: 401, data: { message: 'Invalid refresh' } },
    });

    const results = await Promise.allSettled([
      apiReq('/users/me'),
      apiReq('/events', { params: { userId: 1 } }),
      apiReq('/recipients'),
    ]);
    expect(results.every(r => r.status === 'rejected')).toBe(true);
    expect(postSpy).toHaveBeenCalledTimes(1);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('không gọi refresh khi skipRefresh=true và fallback ẩn danh khi optionalAuth=true', async () => {
    getTokensMock.mockResolvedValue({
      token: 'expired',
      refreshToken: 'refresh-tok',
    });
    reqSpy.mockRejectedValueOnce({
      isAxiosError: true,
      response: { status: 401, data: { message: 'Unauthorized' } },
    });

    await expect(
      apiReq('/auth/logout', { method: 'POST', skipRefresh: true }),
    ).rejects.toMatchObject({ status: 401 });
    expect(postSpy).not.toHaveBeenCalled();

    reqSpy
      .mockRejectedValueOnce({
        isAxiosError: true,
        response: { status: 401, data: { message: 'Expired' } },
      })
      .mockResolvedValueOnce({
        data: { data: { ownerName: 'Lan', items: [] } },
      });
    postSpy.mockRejectedValueOnce({
      isAxiosError: true,
      response: { status: 401, data: { message: 'Refresh fail' } },
    });

    await expect(
      apiReq('/wishlist/public/abc', { optionalAuth: true }),
    ).resolves.toEqual({ ownerName: 'Lan', items: [] });
  });

  it('không ghi đè token mới và không báo hết hạn nếu đăng xuất trong lúc refresh', async () => {
    const onUnauthorized = jest.fn();
    setUnauthorizedHandler(onUnauthorized);
    getTokensMock.mockResolvedValue({
      token: 'old',
      refreshToken: 'refresh',
    });
    reqSpy.mockRejectedValueOnce({
      isAxiosError: true,
      response: { status: 401, data: { message: 'Expired' } },
    });
    postSpy.mockImplementationOnce(async () => {
      bumpAuthEpoch();
      return { data: { data: { token: 'stale-new', refreshToken: 'r2' } } };
    });

    await expect(apiReq('/users/me')).rejects.toMatchObject({ status: 401 });
    expect(saveTokensMock).not.toHaveBeenCalled();
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('không xóa token phiên mới nếu authEpoch đổi trong lúc getTokens khi refresh', async () => {
    const onUnauthorized = jest.fn();
    setUnauthorizedHandler(onUnauthorized);
    getTokensMock
      .mockResolvedValueOnce({
        token: 'old',
        refreshToken: 'refresh',
      })
      .mockImplementationOnce(async () => {
        bumpAuthEpoch();
        return { token: 'new-session', refreshToken: 'new-refresh' };
      });
    reqSpy.mockRejectedValueOnce({
      isAxiosError: true,
      response: { status: 401, data: { message: 'Expired' } },
    });

    await expect(apiReq('/users/me')).rejects.toMatchObject({ status: 401 });
    expect(clearTokensMock).not.toHaveBeenCalled();
    expect(onUnauthorized).not.toHaveBeenCalled();
  });
});
