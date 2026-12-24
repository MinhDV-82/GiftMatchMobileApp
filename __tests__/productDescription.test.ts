import type { GiftProduct } from '@/types';
import {
  cleanProductSearchName,
  cleanRawText,
  formatMerchantName,
  getFitTagsText,
  getMeaningHeading,
  parseDescriptionBlocks,
} from '@/utils/productDescription';

describe('productDescription utils', () => {
  it('chuẩn hóa tên sàn thương mại và domain website', () => {
    expect(formatMerchantName('SHOPEE')).toBe('Shopee Mall');
    expect(formatMerchantName('tiktok')).toBe('TikTok Shop');
    expect(formatMerchantName('LAZADA')).toBe('Lazada Mall');
    expect(formatMerchantName('TIKI')).toBe('Tiki');
    expect(
      formatMerchantName('WEBSITE', 'https://www.gomsuminhlong.vn/sp/1'),
    ).toBe('Website gomsuminhlong.vn');
    expect(formatMerchantName(null)).toBe('Gian hàng đối tác');
  });

  it('làm sạch tên sản phẩm khi tạo truy vấn tìm kiếm', () => {
    expect(
      cleanProductSearchName('[Chính hãng] Set trà Ô Long | Tặng hộp quà'),
    ).toBe('Set trà Ô Long');
  });

  it('bảo toàn ký tự toán học như < 500k khi làm sạch HTML', () => {
    expect(cleanRawText('Quà tặng < 500k &amp; <b>tinh tế</b>')).toBe(
      'Quà tặng < 500k & tinh tế',
    );
  });

  it('tách meta, tiêu đề, gạch đầu dòng và gạch phụ từ mô tả', () => {
    const raw =
      'Thương hiệu: Trà Việt. Gian hàng: Trà Việt Mall. Khu vực: TP. Hồ Chí Minh. --- Đặc điểm nổi bật --- - Hộp quà sang trọng + Túi giấy đi kèm. - Thiết kế tinh tế';
    const blocks = parseDescriptionBlocks(raw);
    expect(blocks[0]).toEqual({
      kind: 'meta',
      text: 'Thương hiệu: Trà Việt · Gian hàng: Trà Việt Mall · Khu vực: TP. Hồ Chí Minh',
    });
    expect(
      blocks.some(b => b.kind === 'heading' && b.text === 'Đặc điểm nổi bật'),
    ).toBe(true);
    expect(
      blocks.some(b => b.kind === 'bullet' && b.text === 'Hộp quà sang trọng'),
    ).toBe(true);
    expect(
      blocks.some(b => b.kind === 'subbullet' && b.text === 'Túi giấy đi kèm.'),
    ).toBe(true);
    expect(
      blocks.some(b => b.kind === 'bullet' && b.text === 'Thiết kế tinh tế'),
    ).toBe(true);
  });

  it('tạo tiêu đề ý nghĩa và mô tả tags không giả định người nhận khi thiếu targetName', () => {
    const prod = {
      id: 1,
      name: 'Set trà',
      price: 350000,
      meanings: [{ slug: 'suc-khoe', name: 'Sức khỏe' }],
      tags: [{ slug: 'tra', name: 'Trà thảo mộc' }],
    } as GiftProduct;
    expect(getMeaningHeading(prod)).toBe('Sức khỏe');
    expect(getFitTagsText(prod)).toBe('Trà thảo mộc');
    expect(getFitTagsText(prod, 'Mẹ')).toBe('Hợp tặng Mẹ · Trà thảo mộc');
  });
});
