import type { GiftProduct } from '@/types';

export type DescBlockKind = 'meta' | 'heading' | 'bullet' | 'subbullet' | 'text';

export interface DescBlock {
  kind: DescBlockKind;
  text: string;
}

export function extractDomain(url?: string | null): string {
  if (!url) {
    return '';
  }
  const match = /^https?:\/\/(?:www\.)?([^/?#]+)/i.exec(url.trim());
  return match ? match[1] : '';
}

export function formatMerchantName(
  src?: string | null,
  affiliateUrl?: string | null,
): string {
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
  if (up === 'WEBSITE') {
    const host = extractDomain(affiliateUrl);
    return host ? `Website ${host}` : 'Website chính hãng';
  }
  return 'Gian hàng đối tác';
}

export function cleanProductSearchName(name: string): string {
  return name
    .split('|')[0]
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getMeaningHeading(item: GiftProduct): string {
  if (Array.isArray(item.meanings) && item.meanings.length > 0) {
    return item.meanings
      .slice(0, 2)
      .map(m => m.name)
      .join(' & ');
  }
  return 'Tinh tế & Chu đáo';
}

export function getFitTagsText(item: GiftProduct, targetName?: string): string {
  const labels: string[] = [];
  if (Array.isArray(item.tags)) {
    for (const t of item.tags) {
      labels.push(typeof t === 'string' ? t : t.name);
      if (labels.length >= 2) {
        break;
      }
    }
  }
  if (targetName) {
    return labels.length > 0
      ? `Hợp tặng ${targetName} · ${labels.join(' · ')}`
      : `Hợp tặng ${targetName} · Dịu nhẹ, lịch sự`;
  }
  return labels.length > 0 ? labels.join(' · ') : 'Quà tặng tuyển chọn tinh tế';
}

export function cleanRawText(raw: string): string {
  return raw
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\r\n/g, '\n')
    .replace(/!\./g, '!')
    .replace(/\?\./g, '?')
    .replace(/[ \t]+/g, ' ')
    .replace(/\s+[+-]\s+[A-ZÀ-Ỹ]$/u, '')
    .replace(/\s+[+-]\s*$/, '')
    .trim();
}

export function parseDescriptionBlocks(raw?: string | null): DescBlock[] {
  if (!raw || !raw.trim()) {
    return [];
  }
  let text = cleanRawText(raw);
  if (!text) {
    return [];
  }

  const blocks: DescBlock[] = [];

  const metaMatch = text.match(
    /^((?:Thương hiệu|Gian hàng|Khu vực)[\s\S]*?Khu vực:\s*(?:TP\.\s*|[^.!?\n])+)\.\s+([\s\S]+)$/i,
  );
  if (metaMatch) {
    const metaText = metaMatch[1]
      .replace(/\.\s+(?=(?:Gian hàng|Khu vực))/gi, ' · ')
      .trim();
    blocks.push({ kind: 'meta', text: metaText });
    text = metaMatch[2].trim();
  }

  const normalized = text
    .replace(/\s*-{2,}\s*([^-\n]{2,60}?)\s*-{2,}\s*/g, '\n## $1\n')
    .replace(/\s*={2,}\s*([^=\n]{2,60}?)\s*={2,}\s*/g, '\n## $1\n')
    .replace(/(?:^|\n|\s)(?:•|▪|●)\s+/g, '\n- ')
    .replace(/(\n## [^\n]+\n)\s*-\s+/g, '$1- ')
    .replace(/([.!?])\s+-\s+(?=[A-ZÀ-Ỹ0-9])/gu, '$1\n- ')
    .replace(
      /([^\n-])\s+-\s+(?=(?:Sổ|Bộ|Chất|Thiết|Kích|Sản|Phù|Hộp|Tặng|Gồm|Bao|Màu|Dung|Công|Bảo|Hướng|Đặc|Ưu|Cam|Giao|Lưu)(?:\s|$))/gu,
      '$1\n- ',
    )
    .replace(/\s+\+\s+(?=[A-ZÀ-Ỹ0-9])/gu, '\n+ ');

  const lines = normalized
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean);

  for (const line of lines) {
    if (line.startsWith('## ')) {
      const heading = line.slice(3).trim();
      if (heading) {
        blocks.push({ kind: 'heading', text: heading });
      }
      continue;
    }
    if (line.startsWith('- ')) {
      const content = line.slice(2).trim();
      if (content) {
        blocks.push({ kind: 'bullet', text: content });
      }
      continue;
    }
    if (line.startsWith('+ ')) {
      const content = line.slice(2).trim();
      if (content) {
        blocks.push({ kind: 'subbullet', text: content });
      }
      continue;
    }
    blocks.push({ kind: 'text', text: line });
  }

  return blocks;
}
