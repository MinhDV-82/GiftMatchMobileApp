import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { appImages } from '@/assets/images';
import {
  AppText,
  BottomSheet,
  Button,
  Chip,
  IconButton,
  SelectionTile,
  TextLink,
} from '@/components';
import type { ProductSort } from '@/services';
import { spacing } from '@/theme';
import type { GiftProduct } from '@/types';

export interface FilterVal {
  budgetKey: string;
  minPrice?: number;
  maxPrice?: number;
  recipient: string;
  recipientLabel: string;
  occasion: string;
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

export function getMerchantName(src?: string | null): string {
  const up = (src ?? '').trim().toUpperCase();
  if (up === 'SHOPEE') {
    return 'Shopee Mall';
  }
  if (up === 'TIKTOK') {
    return 'TikTok Shop';
  }
  if (up === 'LAZADA') {
    return 'Lazada Mall';
  }
  if (up === 'TIKI') {
    return 'Tiki';
  }
  return 'Gian hàng đối tác';
}

export function getDiscountPct(
  price: number,
  originalPrice?: number | null,
  discountPercent?: number | null,
): number {
  if (typeof discountPercent === 'number' && discountPercent > 0) {
    return Math.round(discountPercent);
  }
  if (typeof originalPrice === 'number' && originalPrice > price && originalPrice > 0) {
    return Math.round(((originalPrice - price) / originalPrice) * 100);
  }
  return 0;
}

export function pickFallbackImg(item?: Partial<GiftProduct> | null): ImageSourcePropType {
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
  if (txt.includes('tinh dầu') || txt.includes('túi thơm') || txt.includes('gỗ')) {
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
      if (typeof t === 'string') {
        out.push(t.toLowerCase());
      } else if (t?.slug) {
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
};

const OCC_ALIASES: Record<string, string[]> = {
  'le-tet': ['tet', 'le-tet', 'giang-sinh'],
  tet: ['tet', 'le-tet'],
};

function matchesAny(list: string[], key: string, map: Record<string, string[]>): boolean {
  const candidates = map[key] ?? [key];
  return candidates.some(slug => list.includes(slug));
}

export function filterLocalList(
  items: GiftProduct[],
  f: FilterVal,
  kw = '',
): GiftProduct[] {
  const q = kw.trim().toLowerCase();
  return items.filter(item => {
    if (f.minPrice != null && item.price < f.minPrice) {
      return false;
    }
    if (f.maxPrice != null && item.price > f.maxPrice) {
      return false;
    }
    if (
      f.merchantSource &&
      (item.merchantSource ?? '').toUpperCase() !== f.merchantSource.toUpperCase()
    ) {
      return false;
    }
    const tags = getTagSlugList(item);
    const meanings = getMeaningSlugList(item);
    if (f.recipient && tags.length > 0 && !matchesAny(tags, f.recipient, REC_ALIASES)) {
      return false;
    }
    if (f.tag && tags.length > 0 && !tags.includes(f.tag)) {
      return false;
    }
    if (f.meaning && meanings.length > 0 && !meanings.includes(f.meaning)) {
      return false;
    }
    if (f.occasion === 'cam-on') {
      if (meanings.length > 0 && !meanings.includes('biet-on')) {
        return false;
      }
    } else if (f.occasion && tags.length > 0 && !matchesAny(tags, f.occasion, OCC_ALIASES)) {
      return false;
    }
    if (q) {
      const hay = `${item.name} ${item.sku ?? ''} ${item.customMeaningText ?? ''} ${tags.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) {
        return false;
      }
    }
    return true;
  });
}

export function getBudgetLabel(f: FilterVal): string {
  const found = BUDGET_OPTS.find(b => b.key === f.budgetKey);
  if (found) {
    return found.label;
  }
  if (f.minPrice != null && f.maxPrice != null) {
    return `${Math.round(f.minPrice / 1000)}k–${Math.round(f.maxPrice / 1000)}k`;
  }
  if (f.maxPrice != null) {
    return `Dưới ${Math.round(f.maxPrice / 1000)}k`;
  }
  if (f.minPrice != null) {
    return `Từ ${Math.round(f.minPrice / 1000)}k`;
  }
  return '';
}

export interface SortSheetProps {
  visible: boolean;
  value: ProductSort;
  onSelect: (next: ProductSort) => void;
  onClose: () => void;
}

export function SortSheet({ visible, value, onSelect, onClose }: SortSheetProps) {
  return (
    <BottomSheet visible={visible} title="Sắp xếp theo" onClose={onClose}>
      <View style={styles.listGap}>
        {SORT_LIST.map(opt => (
          <SelectionTile
            key={opt.val}
            title={opt.label}
            selected={opt.val === value}
            onPress={() => {
              onSelect(opt.val);
              onClose();
            }}
          />
        ))}
      </View>
    </BottomSheet>
  );
}

export interface FilterSheetProps {
  visible: boolean;
  value: FilterVal;
  baseItems: GiftProduct[];
  kw: string;
  onApply: (next: FilterVal) => void;
  onClose: () => void;
}

export function FilterSheet({
  visible,
  value,
  baseItems,
  kw,
  onApply,
  onClose,
}: FilterSheetProps) {
  const [draft, setDraft] = useState<FilterVal>(value);

  useEffect(() => {
    if (visible) {
      setDraft(value);
    }
  }, [visible, value]);

  const previewCount =
    baseItems.length > 0 ? filterLocalList(baseItems, draft, kw).length : null;

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={styles.filterHeader}>
        <TextLink label="Xóa lọc" onPress={() => setDraft(EMPTY_FILTER)} />
        <AppText variant="titleCard" color="textPrimary">
          Bộ lọc
        </AppText>
        <IconButton icon="close" size={34} accessibilityLabel="Đóng bộ lọc" onPress={onClose} />
      </View>

      <ScrollView
        style={styles.filterScroll}
        contentContainerStyle={styles.filterBody}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.groupBox}>
          <AppText variant="bodyCompactMedium" color="textPrimary">
            Ngân sách
          </AppText>
          <View style={styles.chipWrap}>
            {BUDGET_OPTS.map(opt => (
              <Chip
                key={opt.key}
                label={opt.label}
                selected={draft.budgetKey === opt.key}
                onPress={() =>
                  setDraft(prev =>
                    prev.budgetKey === opt.key
                      ? { ...prev, budgetKey: '', minPrice: undefined, maxPrice: undefined }
                      : { ...prev, budgetKey: opt.key, minPrice: opt.minPrice, maxPrice: opt.maxPrice },
                  )
                }
              />
            ))}
          </View>
        </View>

        <View style={styles.groupBox}>
          <AppText variant="bodyCompactMedium" color="textPrimary">
            Tặng cho ai
          </AppText>
          <View style={styles.chipWrap}>
            {RECIPIENT_OPTS.map(opt => (
              <Chip
                key={opt.slug}
                label={opt.label}
                selected={draft.recipient === opt.slug}
                onPress={() =>
                  setDraft(prev =>
                    prev.recipient === opt.slug
                      ? { ...prev, recipient: '', recipientLabel: '' }
                      : { ...prev, recipient: opt.slug, recipientLabel: opt.label },
                  )
                }
              />
            ))}
          </View>
        </View>

        <View style={styles.groupBox}>
          <AppText variant="bodyCompactMedium" color="textPrimary">
            Dịp tặng
          </AppText>
          <View style={styles.chipWrap}>
            {OCCASION_OPTS.map(opt => (
              <Chip
                key={opt.key}
                label={opt.label}
                selected={draft.occasion === opt.key}
                onPress={() =>
                  setDraft(prev => ({
                    ...prev,
                    occasion: prev.occasion === opt.key ? '' : opt.key,
                  }))
                }
              />
            ))}
          </View>
        </View>

        <View style={styles.groupBox}>
          <AppText variant="bodyCompactMedium" color="textPrimary">
            Ý nghĩa & Nơi bán
          </AppText>
          <View style={styles.chipWrap}>
            {EXTRA_OPTS.map(opt => (
              <Chip
                key={opt.key}
                label={opt.label}
                selected={
                  opt.kind === 'meaning'
                    ? draft.meaning === opt.val
                    : draft.merchantSource === opt.val
                }
                onPress={() =>
                  setDraft(prev =>
                    opt.kind === 'meaning'
                      ? { ...prev, meaning: prev.meaning === opt.val ? '' : opt.val }
                      : {
                          ...prev,
                          merchantSource: prev.merchantSource === opt.val ? '' : opt.val,
                        },
                  )
                }
              />
            ))}
          </View>
        </View>
      </ScrollView>

      <Button
        label={previewCount !== null ? `Xem ${previewCount} món quà` : 'Áp dụng bộ lọc'}
        variant="primary"
        size="lg"
        fullWidth
        onPress={() => {
          onApply(draft);
          onClose();
        }}
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  listGap: {
    gap: spacing[8],
  },
  filterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  filterScroll: {
    maxHeight: 380,
  },
  filterBody: {
    gap: spacing[14],
    paddingBottom: spacing[8],
  },
  groupBox: {
    gap: spacing[8],
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[8],
  },
});
