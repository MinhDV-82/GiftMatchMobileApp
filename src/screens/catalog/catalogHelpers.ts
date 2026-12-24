import type { ImageSourcePropType } from 'react-native';
import { appImages } from '@/assets/images';
import type { ProductSort } from '@/services';
import type { GiftProduct } from '@/types';
import { fmtVnd, formatMerchantName } from '@/utils';

export interface FilterVal {
  budgetKey: string;
  minPrice?: number;
  maxPrice?: number;
  recipient: string;
  recipientLabel: string;
  occasion: string;
  occasionLabel: string;
  meaning: string;
  merchantSource: string;
  tag: string;
}

export const EMPTY_FILTER: FilterVal = {
  budgetKey: '',
  minPrice: undefined,
  maxPrice: undefined,
  recipient: '',
  recipientLabel: '',
  occasion: '',
  occasionLabel: '',
  meaning: '',
  merchantSource: '',
  tag: '',
};

export const SORT_LIST: Array<{
  val: ProductSort;
  label: string;
  shortLabel: string;
}> = [
  { val: 'popular', label: 'Phổ biến nhất', shortLabel: 'Phổ biến nhất' },
  { val: 'price_asc', label: 'Giá thấp đến cao', shortLabel: 'Giá thấp → cao' },
  { val: 'price_desc', label: 'Giá cao đến thấp', shortLabel: 'Giá cao → thấp' },
  { val: 'rating', label: 'Đánh giá cao nhất', shortLabel: 'Đánh giá cao' },
  { val: 'newest', label: 'Mới cập nhật', shortLabel: 'Mới cập nhật' },
];

export const BUDGET_OPTS = [
  { key: 'u300', label: 'Dưới 300k', maxPrice: 300000 },
  { key: '300_800', label: '300k–800k', minPrice: 300000, maxPrice: 800000 },
  { key: '800_2m', label: '800k–2 triệu', minPrice: 800000, maxPrice: 2000000 },
  { key: 'gt2m', label: 'Trên 2 triệu', minPrice: 2000000 },
];

export const RECIPIENT_OPTS = [
  { slug: 'mother', label: 'Mẹ' },
  { slug: 'partner', label: 'Người yêu' },
  { slug: 'father', label: 'Bố' },
  { slug: 'boss', label: 'Sếp' },
  { slug: 'friend', label: 'Bạn bè' },
];

export const OCCASION_OPTS = [
  { key: 'sinh-nhat', label: 'Sinh nhật' },
  { key: 'ky-niem', label: 'Kỷ niệm' },
  { key: '20-10', label: '20/10' },
  { key: 'cam-on', label: 'Cảm ơn' },
  { key: 'le-tet', label: 'Lễ Tết' },
];

export const EXTRA_OPTS: Array<{
  key: string;
  label: string;
  kind: 'meaning' | 'merchant';
  val: string;
}> = [
  { key: 'suc-khoe', label: 'Sức khỏe', kind: 'meaning', val: 'suc-khoe' },
  { key: 'SHOPEE', label: 'Shopee Mall', kind: 'merchant', val: 'SHOPEE' },
  { key: 'TIKTOK', label: 'TikTok Shop', kind: 'merchant', val: 'TIKTOK' },
  { key: 'LAZADA', label: 'Lazada', kind: 'merchant', val: 'LAZADA' },
  { key: 'TIKI', label: 'Tiki', kind: 'merchant', val: 'TIKI' },
];

const MEANING_LABELS: Record<string, string> = {
  'suc-khoe': 'Sức khỏe',
  'biet-on': 'Biết ơn',
  'yeu-thuong': 'Yêu thương',
  'binh-an': 'Bình an',
  'thang-tien': 'Thăng tiến',
  'chuc-mung': 'Chúc mừng',
};

const TAG_LABELS: Record<string, string> = {
  'tra-thao-moc': 'Trà & Thảo mộc',
  'cham-soc-suc-khoe': 'Chăm sóc sức khỏe',
  'khan-lua': 'Khăn lụa',
  'nen-thom': 'Nến thơm',
  'my-pham': 'Mỹ phẩm',
  'thoi-trang': 'Thời trang',
  'but-ky': 'Bút ký',
  'do-cong-so': 'Đồ công sở',
  'do-gia-dung': 'Đồ gia dụng',
  'thu-cong': 'Thủ công mỹ nghệ',
  'cong-nghe': 'Công nghệ',
  'nuoc-hoa': 'Nước hoa',
};

export function getMeaningLabel(slug: string): string {
  return MEANING_LABELS[slug] ?? slug;
}

export function getTagLabel(slug: string): string {
  return TAG_LABELS[slug] ?? slug;
}

export function getMerchantName(
  src?: string | null,
  affiliateUrl?: string | null,
): string {
  return formatMerchantName(src, affiliateUrl);
}

export function getDiscountPct(
  price: number,
  originalPrice?: number | null,
  discountPercent?: number | null,
): number {
  if (typeof discountPercent === 'number' && discountPercent > 0) {
    return Math.round(discountPercent);
  }
  if (
    typeof originalPrice === 'number' &&
    originalPrice > price &&
    originalPrice > 0
  ) {
    return Math.round(((originalPrice - price) / originalPrice) * 100);
  }
  return 0;
}

export function pickFallbackImg(
  item?: Partial<GiftProduct> | null,
): ImageSourcePropType {
  const txt = `${item?.name ?? ''} ${item?.sku ?? ''}`.toLowerCase();
  if (txt.includes('trà') || txt.includes('tra') || txt.includes('tea')) {
    return appImages.prodHerbalTea;
  }
  if (txt.includes('khăn') || txt.includes('lụa') || txt.includes('silk')) {
    return appImages.prodSilkScarf;
  }
  if (txt.includes('nến') || txt.includes('nen') || txt.includes('candle')) {
    return appImages.prodCeramicCandle;
  }
  if (txt.includes('bút') || txt.includes('sổ') || txt.includes('pen')) {
    return appImages.prodLeatherJournal;
  }
  if (
    txt.includes('tinh dầu') ||
    txt.includes('túi thơm') ||
    txt.includes('gỗ')
  ) {
    return appImages.prodCedarDiffuser;
  }
  const pool = [
    appImages.prodHerbalTea,
    appImages.prodSilkScarf,
    appImages.prodCeramicCandle,
    appImages.prodLeatherJournal,
    appImages.prodCedarDiffuser,
  ];
  return pool[Math.abs(item?.id ?? 0) % pool.length];
}

export function getTagSlugList(item: GiftProduct): string[] {
  const out: string[] = [];
  if (Array.isArray(item.tagSlugs)) {
    item.tagSlugs.forEach(s => out.push(s.toLowerCase()));
  }
  if (Array.isArray(item.tags)) {
    item.tags.forEach(t => {
      if (t?.slug) {
        out.push(t.slug.toLowerCase());
      }
    });
  }
  return out;
}

export function getMeaningSlugList(item: GiftProduct): string[] {
  const out: string[] = [];
  if (Array.isArray(item.meaningSlugs)) {
    item.meaningSlugs.forEach(s => out.push(s.toLowerCase()));
  }
  if (Array.isArray(item.meanings)) {
    item.meanings.forEach(m => {
      if (m?.slug) {
        out.push(m.slug.toLowerCase());
      }
    });
  }
  return out;
}

const REC_ALIASES: Record<string, string[]> = {
  mother: ['mother', 'me'],
  me: ['me', 'mother'],
  father: ['father', 'bo'],
  bo: ['bo', 'father'],
  partner: ['partner', 'nguoi-yeu', 'vo-chong'],
  'nguoi-yeu': ['nguoi-yeu', 'partner', 'vo-chong'],
  'vo-chong': ['vo-chong', 'nguoi-yeu', 'partner'],
  boss: ['boss', 'sep', 'cap-tren'],
  sep: ['sep', 'boss', 'cap-tren'],
  friend: ['friend', 'ban-be', 'dong-nghiep'],
  'ban-be': ['ban-be', 'friend', 'dong-nghiep'],
  'dong-nghiep': ['dong-nghiep', 'ban-be'],
  'doi-tac': ['doi-tac', 'sep'],
  'tre-em': ['tre-em'],
  'thay-co': ['thay-co'],
};

const OCC_ALIASES: Record<string, string[]> = {
  'le-tet': ['tet', 'le-tet', 'giang-sinh'],
  tet: ['tet', 'le-tet'],
};

export function resolveRecipientInput(raw: string): {
  slug: string;
  label: string;
} {
  const label = raw.trim();
  const low = label.toLowerCase();
  if (/thầy|thay|cô giáo|co giao|giáo viên|giao vien/.test(low)) {
    return { slug: 'thay-co', label };
  }
  if (/đối tác|doi tac|khách hàng|khach hang/.test(low)) {
    return { slug: 'doi-tac', label };
  }
  if (/đồng nghiệp|dong nghiep/.test(low)) {
    return { slug: 'dong-nghiep', label };
  }
  if (/(?:^|\s)(?:trẻ em|tre em|em bé|thiếu nhi|con nhỏ|bé)(?=\s|$)/.test(low)) {
    return { slug: 'tre-em', label };
  }
  if (/người yêu|nguoi yeu|vợ|chồng|bạn gái|bạn trai/.test(low)) {
    return { slug: 'partner', label };
  }
  if (/sếp|sep|cấp trên|cap tren|quản lý/.test(low)) {
    return { slug: 'boss', label };
  }
  if (/(?:^|\s)(?:mẹ|má)(?=\s|$)/.test(low)) {
    return { slug: 'mother', label };
  }
  if (/(?:^|\s)(?:bố|cha)(?=\s|$)/.test(low)) {
    return { slug: 'father', label };
  }
  if (/bạn bè|ban be|bạn thân/.test(low)) {
    return { slug: 'friend', label };
  }
  return { slug: 'custom', label };
}

export function resolveOccasionInput(raw: string): {
  key: string;
  label: string;
} {
  const label = raw.trim();
  const low = label.toLowerCase();
  if (/sinh nhật|sinh nhat/.test(low)) {
    return { key: 'sinh-nhat', label };
  }
  if (/tân gia|tan gia/.test(low)) {
    return { key: 'tan-gia', label };
  }
  if (/giáng sinh|giang sinh|noel/.test(low)) {
    return { key: 'giang-sinh', label };
  }
  if (/(?:^|[^\d])8[/-]3(?=$|[^\d])|quốc tế phụ nữ/.test(low)) {
    return { key: '8-3', label };
  }
  if (/(?:^|[^\d])20[/-]10(?=$|[^\d])|phụ nữ/.test(low)) {
    return { key: '20-10', label };
  }
  if (/(?:^|[^\d])20[/-]11(?=$|[^\d])|nhà giáo|nha giao/.test(low)) {
    return { key: '20-11', label };
  }
  if (/valentine|(?:^|[^\d])14[/-]2(?=$|[^\d])|tình nhân/.test(low)) {
    return { key: 'valentine', label };
  }
  if (/tốt nghiệp|tot nghiep/.test(low)) {
    return { key: 'tot-nghiep', label };
  }
  if (/đám cưới|dam cuoi|cưới|kết hôn/.test(low)) {
    return { key: 'dam-cuoi', label };
  }
  if (/trung thu/.test(low)) {
    return { key: 'trung-thu', label };
  }
  if (/thăm ốm|tham om|thăm bệnh/.test(low)) {
    return { key: 'tham-om', label };
  }
  if (/thăng chức|thang chuc/.test(low)) {
    return { key: 'thang-chuc', label };
  }
  if (/hợp đồng|hop dong/.test(low)) {
    return { key: 'ky-hop-dong', label };
  }
  if (/kỷ niệm|ky niem/.test(low)) {
    return { key: 'ky-niem', label };
  }
  if (/cảm ơn|cam on|tri ân/.test(low)) {
    return { key: 'cam-on', label };
  }
  if (/tết|tet/.test(low)) {
    return { key: 'le-tet', label };
  }
  return { key: 'custom', label };
}

export function parsePriceInput(raw: string): number | undefined {
  const digits = raw.replace(/[^\d]/g, '');
  if (!digits) {
    return undefined;
  }
  const n = Number(digits);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

export function normalizePriceRange(
  minVal?: number,
  maxVal?: number,
): { minPrice?: number; maxPrice?: number } {
  if (minVal != null && maxVal != null && minVal > maxVal) {
    return { minPrice: maxVal, maxPrice: minVal };
  }
  return { minPrice: minVal, maxPrice: maxVal };
}

function matchesAny(
  list: string[],
  key: string,
  map: Record<string, string[]>,
): boolean {
  const candidates = map[key] ?? [key];
  return candidates.some(slug => list.includes(slug));
}

export function filterLocalList(
  items: GiftProduct[],
  f: FilterVal,
  kw = '',
): GiftProduct[] {
  const q = kw.trim().toLowerCase();
  const customRecKw =
    f.recipient === 'custom' ? f.recipientLabel.trim().toLowerCase() : '';
  const customOccKw =
    f.occasion === 'custom' ? f.occasionLabel.trim().toLowerCase() : '';
  const { minPrice, maxPrice } = normalizePriceRange(f.minPrice, f.maxPrice);

  return items.filter(item => {
    if (minPrice != null && item.price < minPrice) {
      return false;
    }
    if (maxPrice != null && item.price > maxPrice) {
      return false;
    }
    if (
      f.merchantSource &&
      (item.merchantSource ?? '').toUpperCase() !==
        f.merchantSource.toUpperCase()
    ) {
      return false;
    }
    const tags = getTagSlugList(item);
    const meanings = getMeaningSlugList(item);
    if (
      f.recipient &&
      f.recipient !== 'custom' &&
      !matchesAny(tags, f.recipient, REC_ALIASES)
    ) {
      return false;
    }
    if (f.tag && !tags.includes(f.tag)) {
      return false;
    }
    if (f.meaning && !meanings.includes(f.meaning)) {
      return false;
    }
    if (f.occasion === 'cam-on') {
      if (!meanings.includes('biet-on')) {
        return false;
      }
    } else if (
      f.occasion &&
      f.occasion !== 'custom' &&
      !matchesAny(tags, f.occasion, OCC_ALIASES)
    ) {
      return false;
    }
    const hay =
      `${item.name} ${item.sku ?? ''} ${item.customMeaningText ?? ''} ${item.description ?? ''} ${tags.join(' ')}`.toLowerCase();
    if (q && !hay.includes(q)) {
      return false;
    }
    if (customRecKw && !hay.includes(customRecKw)) {
      return false;
    }
    if (customOccKw && !hay.includes(customOccKw)) {
      return false;
    }
    return true;
  });
}

function fmtCompactPrice(val: number): string {
  if (val < 1000) {
    return fmtVnd(val);
  }
  return `${Math.round(val / 1000)}k`;
}

export function getBudgetLabel(f: FilterVal): string {
  const found = BUDGET_OPTS.find(b => b.key === f.budgetKey);
  if (found) {
    return found.label;
  }
  const { minPrice, maxPrice } = normalizePriceRange(f.minPrice, f.maxPrice);
  if (minPrice != null && maxPrice != null) {
    return `${fmtCompactPrice(minPrice)}–${fmtCompactPrice(maxPrice)}`;
  }
  if (maxPrice != null) {
    return `Dưới ${fmtCompactPrice(maxPrice)}`;
  }
  if (minPrice != null) {
    return `Từ ${fmtCompactPrice(minPrice)}`;
  }
  return '';
}
