import { Linking, Share } from 'react-native';
import { APP_SCHEME, WEB_BASE_URL } from '@/config';

export type ParsedDeepLink =
  | { route: 'WishlistPublic'; params: { token: string } }
  | {
      route: 'ResetPassword';
      params: { hash: string; email?: string; expires?: string };
    };

export async function openExternalUrl(raw?: string | null): Promise<boolean> {
  if (!raw) {
    return false;
  }
  const clean = raw.trim();
  if (!/^https?:\/\//i.test(clean)) {
    return false;
  }
  try {
    const canOpen = await Linking.canOpenURL(clean);
    if (!canOpen) {
      return false;
    }
    await Linking.openURL(clean);
    return true;
  } catch {
    return false;
  }
}

export async function shareWishlistLink(
  url: string,
  title?: string | null,
): Promise<boolean> {
  const clean = url.trim();
  if (!clean) {
    return false;
  }
  try {
    const header =
      title && title.trim() ? title.trim() : 'Danh sách quà GiftMatch';
    const res = await Share.share({
      title: header,
      message: `${header}\n${clean}`,
      url: clean,
    });
    return res.action !== Share.dismissedAction;
  } catch {
    return false;
  }
}

function parseQuery(qs: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!qs) {
    return out;
  }
  const pairs = qs.replace(/^\?/, '').split('&');
  for (const pair of pairs) {
    if (!pair) {
      continue;
    }
    const idx = pair.indexOf('=');
    const rawKey = idx >= 0 ? pair.slice(0, idx) : pair;
    const rawVal = idx >= 0 ? pair.slice(idx + 1) : '';
    try {
      const k = decodeURIComponent(rawKey.replace(/\+/g, ' '));
      const v = decodeURIComponent(rawVal.replace(/\+/g, ' '));
      if (k) {
        out[k] = v;
      }
    } catch {
      if (rawKey) {
        out[rawKey] = rawVal;
      }
    }
  }
  return out;
}

export function parseDeepLink(raw?: string | null): ParsedDeepLink | null {
  if (!raw) {
    return null;
  }
  const clean = raw.trim();
  if (!clean) {
    return null;
  }
  const webHost = WEB_BASE_URL.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  const schemePrefix = `${APP_SCHEME}://`;
  let rest = '';
  if (clean.toLowerCase().startsWith(schemePrefix.toLowerCase())) {
    rest = clean.slice(schemePrefix.length);
  } else {
    const webMatch = /^https?:\/\/(?:www\.)?([^/?#]+)(\/.*)?$/i.exec(clean);
    if (!webMatch || webMatch[1].toLowerCase() !== webHost.toLowerCase()) {
      return null;
    }
    rest = (webMatch[2] || '').replace(/^\/+/, '');
  }

  const hashIdx = rest.indexOf('#');
  const noFrag = hashIdx >= 0 ? rest.slice(0, hashIdx) : rest;
  const qIdx = noFrag.indexOf('?');
  const pathPart = (qIdx >= 0 ? noFrag.slice(0, qIdx) : noFrag).replace(
    /^\/+|\/+$/g,
    '',
  );
  const queryPart = qIdx >= 0 ? noFrag.slice(qIdx + 1) : '';

  const wlMatch = /^w\/([^/?#]+)$/i.exec(pathPart);
  if (wlMatch && wlMatch[1]) {
    let token = wlMatch[1];
    try {
      token = decodeURIComponent(token);
    } catch {
      token = wlMatch[1];
    }
    if (token.trim()) {
      return { route: 'WishlistPublic', params: { token: token.trim() } };
    }
  }

  if (/^(reset-password|password-change)$/i.test(pathPart)) {
    const query = parseQuery(queryPart);
    const hash = query.hash ? query.hash.trim() : '';
    if (hash) {
      const email = query.email ? query.email.trim() : undefined;
      return {
        route: 'ResetPassword',
        params: {
          hash,
          ...(email ? { email } : {}),
          ...(query.expires ? { expires: query.expires } : {}),
        },
      };
    }
  }

  return null;
}
