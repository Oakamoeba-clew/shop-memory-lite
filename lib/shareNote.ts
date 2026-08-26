import * as Linking from 'expo-linking';
import * as Sharing from 'expo-sharing';
import * as SMS from 'expo-sms';
import { Platform, Share } from 'react-native';

import type { ShopContact } from './types';

export async function sendSms(contact: ShopContact, body: string): Promise<boolean> {
  if (!contact.phone) return false;
  try {
    const available = await SMS.isAvailableAsync();
    if (available) {
      const result = await SMS.sendSMSAsync([contact.phone], body);
      return result.result === 'sent' || result.result === 'unknown';
    }
  } catch {
    // Fall through to a system URL.
  }
  const separator = Platform.OS === 'ios' ? '&' : '?';
  const url = `sms:${contact.phone}${separator}body=${encodeURIComponent(body)}`;
  await Linking.openURL(url);
  return true;
}

export async function sendEmail(contact: ShopContact, body: string): Promise<boolean> {
  if (!contact.email) return false;
  const url = `mailto:${contact.email}?subject=${encodeURIComponent('Shop note')}&body=${encodeURIComponent(body)}`;
  await Linking.openURL(url);
  return true;
}

export async function shareText(body: string): Promise<void> {
  try {
    await Share.share({ message: body });
    return;
  } catch {
    // Web or unsupported share sheet.
  }
  if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
    await navigator.clipboard.writeText(body);
    return;
  }
  if (await Sharing.isAvailableAsync()) {
    // Sharing files is native-only; message share already attempted.
  }
}

export function contactChannels(contact: ShopContact): Array<'sms' | 'email' | 'share'> {
  const channels: Array<'sms' | 'email' | 'share'> = ['share'];
  if (contact.phone) channels.unshift('sms');
  if (contact.email) channels.splice(contact.phone ? 1 : 0, 0, 'email');
  return channels;
}
