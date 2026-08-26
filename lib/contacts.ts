import {
  Contact,
  ContactField,
  ContactsSortOrder,
  getPermissionsAsync,
  requestPermissionsAsync,
} from 'expo-contacts';
import { Platform } from 'react-native';

import { createId } from './id';
import type { ShopContact } from './types';

export type ContactPermission = 'granted' | 'denied' | 'unavailable';

export async function requestContactAccess(): Promise<ContactPermission> {
  if (Platform.OS === 'web') return 'unavailable';
  try {
    const { status } = await requestPermissionsAsync();
    return status === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'unavailable';
  }
}

export async function loadDeviceContacts(): Promise<ShopContact[]> {
  if (Platform.OS === 'web') return [];
  try {
    const { status } = await getPermissionsAsync();
    if (status !== 'granted') return [];
    const rows = await Contact.getAllDetails(
      [
        ContactField.FULL_NAME,
        ContactField.PHONES,
        ContactField.EMAILS,
        ContactField.COMPANY,
        ContactField.JOB_TITLE,
      ],
      { limit: 200, sortOrder: ContactsSortOrder.GivenName },
    );
    const mapped: ShopContact[] = [];
    for (const row of rows) {
      const name = row.fullName?.trim();
      if (!name) continue;
      mapped.push({
        id: `device_${row.id || createId('dev')}`,
        name,
        role: row.jobTitle || undefined,
        company: row.company || undefined,
        phone: row.phones?.[0]?.number?.replace(/[^\d+]/g, '') || undefined,
        email: row.emails?.[0]?.address || undefined,
        source: 'device',
      });
    }
    return mapped;
  } catch {
    return [];
  }
}

export function mergeContacts(shop: ShopContact[], device: ShopContact[]): ShopContact[] {
  const byKey = new Map<string, ShopContact>();
  for (const contact of [...shop, ...device]) {
    const key = `${contact.name.toLowerCase()}|${contact.phone ?? ''}|${contact.email ?? ''}`;
    if (!byKey.has(key)) byKey.set(key, contact);
  }
  return [...byKey.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? '').join('') || '?';
}
