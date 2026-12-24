import {
  EMPTY_FILTER,
  filterLocalList,
  getBudgetLabel,
  getDiscountPct,
  getMeaningLabel,
  getTagLabel,
  normalizePriceRange,
  resolveOccasionInput,
  resolveRecipientInput,
} from '@/screens/catalog/catalogHelpers';
import type { GiftProduct } from '@/types';

const sampleItems: GiftProduct[] = [
  {
    id: 1,
    name: 'Hộp trà thảo mộc cao cấp',
    price: 450000,
    originalPrice: 600000,
    thumbnailUrl: null,
    affiliateUrl: null,
    merchantSource: 'SHOPEE',
    tagSlugs: ['mother', 'sinh-nhat', 'tra-thao-moc'],
    meaningSlugs: ['suc-khoe', 'biet-on'],
  },
  {
    id: 2,
    name: 'Nến thơm thư giãn',
    price: 250000,
    thumbnailUrl: null,
    affiliateUrl: null,
    merchantSource: 'TIKTOK',
    tagSlugs: ['partner', 'ky-niem'],
    meaningSlugs: ['yeu-thuong'],
  },
  {
    id: 3,
    name: 'Sổ tay da trơn',
    price: 320000,
    thumbnailUrl: null,
    affiliateUrl: null,
    merchantSource: 'LAZADA',
    tagSlugs: [],
    meaningSlugs: [],
  },
];

describe('catalogHelpers', () => {
  it('nhận diện người nhận và dịp tặng chính xác không khớp nhầm chuỗi con', () => {
    expect(resolveRecipientInput('Thầy giáo cũ')).toEqual({
      slug: 'thay-co',
      label: 'Thầy giáo cũ',
    });
    expect(resolveRecipientInput('Cô gái bè bạn')).toEqual({
      slug: 'custom',
      label: 'Cô gái bè bạn',
    });
    expect(resolveOccasionInput('Ngày 8/3')).toEqual({
      key: '8-3',
      label: 'Ngày 8/3',
    });
    expect(resolveOccasionInput('Sinh nhật ngày 18/3')).toEqual({
      key: 'sinh-nhat',
      label: 'Sinh nhật ngày 18/3',
    });
    expect(resolveOccasionInput('Kỷ niệm 18/3')).toEqual({
      key: 'ky-niem',
      label: 'Kỷ niệm 18/3',
    });
    expect(resolveOccasionInput('Ngày 18/3')).toEqual({
      key: 'custom',
      label: 'Ngày 18/3',
    });
  });

  it('lọc sản phẩm không bỏ sót sản phẩm thiếu tag và tự chuẩn hóa khoảng giá đảo ngược', () => {
    expect(normalizePriceRange(800000, 300000)).toEqual({
      minPrice: 300000,
      maxPrice: 800000,
    });
    const byMother = filterLocalList(sampleItems, {
      ...EMPTY_FILTER,
      recipient: 'mother',
    });
    expect(byMother.map(i => i.id)).toEqual([1]);

    const byReversedRange = filterLocalList(sampleItems, {
      ...EMPTY_FILTER,
      minPrice: 400000,
      maxPrice: 200000,
    });
    expect(byReversedRange.map(i => i.id)).toEqual([2, 3]);
  });

  it('tính nhãn ngân sách, phần trăm giảm giá và tên nhãn tiếng Việt', () => {
    expect(getBudgetLabel({ ...EMPTY_FILTER, minPrice: 300000, maxPrice: 800000 })).toBe(
      '300k–800k',
    );
    expect(getBudgetLabel({ ...EMPTY_FILTER, maxPrice: 500 })).toBe('Dưới 500₫');
    expect(getDiscountPct(450000, 600000)).toBe(25);
    expect(getMeaningLabel('suc-khoe')).toBe('Sức khỏe');
    expect(getTagLabel('tra-thao-moc')).toBe('Trà & Thảo mộc');
  });
});
