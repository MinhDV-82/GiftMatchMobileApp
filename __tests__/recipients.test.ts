import {
  createRecipient,
  deleteRecipient,
  getRecipients,
  markGiftGifted,
} from '@/services/recipientApi';
import { apiClient } from '@/services/http';
import {
  budgetText,
  dateText,
  fullName,
  readBudget,
  readDate,
  readPrice,
  readRelation,
  relationName,
  slug,
  upcoming,
} from '@/screens/recipients/recipientFormat';
import { calcCrmPct, parseApiErr } from '@/utils/format';

jest.mock('@/services/storage', () => ({ getTokens: jest.fn() }));

const item = { id: 8, name: 'Lan', relationship: 'MOTHER' };
const request = jest.spyOn(apiClient, 'request');

afterEach(() => {
  request.mockReset();
});

it('đọc danh sách hồ sơ theo envelope của gateway', async () => {
  request.mockResolvedValueOnce({
    data: { success: true, statusCode: 200, message: 'OK', data: [item] },
  });
  await expect(getRecipients()).resolves.toEqual([item]);
  expect(request).toHaveBeenCalledWith(
    expect.objectContaining({ url: '/recipients', method: 'GET' }),
  );
});

it('tạo hồ sơ người thân mới và giữ nguyên lỗi từ gateway khi thất bại', async () => {
  const fourth = { id: 11, name: 'Minh', relationship: 'FRIEND' };
  request.mockResolvedValueOnce({
    data: { success: true, statusCode: 201, message: 'Created', data: fourth },
  });
  await expect(
    createRecipient({ name: 'Minh', relationship: 'FRIEND' }),
  ).resolves.toEqual(fourth);
  expect(request).toHaveBeenCalledWith(
    expect.objectContaining({
      url: '/recipients',
      method: 'POST',
      data: { name: 'Minh', relationship: 'FRIEND' },
    }),
  );

  const data = {
    success: false,
    statusCode: 422,
    error: {
      errorCode: 'VALIDATION_ERROR',
      message: 'Dữ liệu hồ sơ không hợp lệ',
    },
  };
  request.mockRejectedValueOnce({
    isAxiosError: true,
    response: { status: 422, data },
  });
  await expect(
    createRecipient({ name: '', relationship: 'MOTHER' }),
  ).rejects.toEqual({ ...data.error, status: 422 });
  expect(parseApiErr(data)).toEqual({ ...data.error, status: 422 });
});

it('xóa hồ sơ người thân qua DELETE /recipients/:id và giữ nguyên lỗi khi thất bại', async () => {
  request.mockResolvedValueOnce({
    data: {
      success: true,
      statusCode: 200,
      message: 'OK',
      data: { deleted: true },
    },
  });
  await expect(deleteRecipient(8)).resolves.toEqual({ deleted: true });
  expect(request).toHaveBeenCalledWith(
    expect.objectContaining({ url: '/recipients/8', method: 'DELETE' }),
  );

  const errData = {
    success: false,
    statusCode: 404,
    error: {
      errorCode: 'RECIPIENT_NOT_FOUND',
      message: 'Không tìm thấy hồ sơ người thân',
    },
  };
  request.mockRejectedValueOnce({
    isAxiosError: true,
    response: { status: 404, data: errData },
  });
  await expect(deleteRecipient(999)).rejects.toEqual({
    ...errData.error,
    status: 404,
  });
});

it('lưu ngày, giá đã trả và cảm nhận cho đúng món quà của hồ sơ', async () => {
  const body = {
    giftedDate: readDate('20/10/2025'),
    price: readPrice('460.000₫'),
    notes: 'Mẹ rất thích',
  };
  const gift = {
    ...body,
    id: 12,
    recipientId: 8,
    productId: 11,
    productName: 'Trà',
    thumbnailUrl: null,
    status: 'GIFTED',
  };
  request.mockResolvedValueOnce({
    data: { success: true, statusCode: 200, message: 'OK', data: gift },
  });
  await expect(markGiftGifted(8, 12, body)).resolves.toEqual(gift);
  expect(request).toHaveBeenCalledWith(
    expect.objectContaining({
      url: '/recipients/8/gifts/12/mark-gifted',
      method: 'PATCH',
      data: { giftedDate: '2025-10-20', price: 460000, notes: 'Mẹ rất thích' },
    }),
  );
});

it('tính điểm theo các trường được backend sử dụng', () => {
  expect(calcCrmPct({})).toBe(0);
  expect(calcCrmPct(item)).toBe(40);
  const profile = { ...item, ageGroup: '46_60', interestSlugs: ['tra'] };
  expect(calcCrmPct(profile)).toBe(85);
  expect(calcCrmPct({ ...profile, budgetMax: 500000 })).toBe(100);
});

it('giữ nguyên tiền Việt khi mở lại hồ sơ và từ chối khoảng đảo ngược', () => {
  const budget = { budgetMin: 300000, budgetMax: 1000000 };
  expect(readBudget('300k – 1.000k')).toEqual(budget);
  expect(readBudget(budgetText({ ...item, ...budget }))).toEqual(budget);
  expect(readBudget('800k - 500k')).toBeNull();
  expect(readBudget('')).toEqual({ budgetMin: null, budgetMax: null });
  expect(readPrice('0')).toBe(0);
  expect(readPrice('-5')).toBeNull();
  expect(readPrice('1.5')).toBeNull();
});

it('giữ nguyên ngày khi đổi định dạng và loại ngày không tồn tại hoặc trong tương lai', () => {
  expect(readDate(dateText('2024-02-29'))).toBe('2024-02-29');
  expect(readDate('29/02/2025')).toBeNull();
  expect(readDate('31/04/2025')).toBeNull();
  expect(readDate('01/01/9999')).toBeNull();
});

it('tìm theo tên và sở thích có dấu, không lặp cách xưng hô', () => {
  expect(slug(' Đồ quá ngọt ')).toBe('do-qua-ngot');
  expect(relationName('nguoi-yeu')).toBe(relationName('PARTNER'));
  expect(fullName({ ...item, name: 'Mẹ · Lan' })).toBe('Mẹ · Lan');
  expect(fullName({ ...item, relationship: 'me' })).toBe('Mẹ · Lan');
});

it('chuẩn hóa mối quan hệ nhập thêm và giữ nhãn tiếng Việt cho mục tùy chỉnh', () => {
  expect(readRelation('   ')).toBe('');
  expect(readRelation('---')).toBe('');
  expect(readRelation('  mẹ ')).toBe('MOTHER');
  expect(readRelation('Người yêu')).toBe('PARTNER');
  expect(readRelation('vợ   chồng')).toBe('Vợ chồng');
  expect(readRelation('  Em   gái ')).toBe('Em gái');
  expect(relationName(readRelation('Đồng nghiệp'))).toBe('Đồng nghiệp');
});

it('chỉ hiển thị lịch của đúng người thân', () => {
  const event = {
    id: 1,
    title: 'Sinh nhật',
    eventType: 'BIRTHDAY',
    eventDay: 15,
    eventMonth: 8,
    calendarType: 'LUNAR' as const,
    daysLeft: 12,
  };
  expect(upcoming(item, [{ ...event, recipientId: 9 }])).toBe('');
  expect(upcoming(item, [{ ...event, recipientId: 8 }])).toBe(
    '15/08 Âm lịch · Còn 12 ngày',
  );
});
