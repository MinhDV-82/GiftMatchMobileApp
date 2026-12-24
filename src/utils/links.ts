import Clipboard from '@react-native-clipboard/clipboard';
import { Linking, Share } from 'react-native';

export function copyText(text: string): boolean {
  const clean = text.trim();
  if (!clean) {
    return false;
  }
  Clipboard.setString(clean);
  return true;
}

export async function openExternalUrl(raw?: string | null): Promise<boolean> {
  if (!raw) {
    return false;
  }
  const url = raw.trim();
  if (!/^https?:\/\//i.test(url)) {
    return false;
  }
  try {
    await Linking.openURL(url);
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
    const label = title?.trim() || 'Danh sách quà GiftMatch';
    const res = await Share.share({
      title: label,
      message: `${label}\n${clean}`,
      url: clean,
    });
    return res.action !== Share.dismissedAction;
  } catch {
    return false;
  }
}
