import AsyncStorage from '@react-native-async-storage/async-storage';

import { seedContacts, stampSampleContacts } from './sample';
import type { Memory, ShopContact } from './types';

const MEMORIES_KEY = 'shop-memory-lite:memories';
const CONTACTS_KEY = 'shop-memory-lite:contacts';

export async function loadMemories(): Promise<Memory[]> {
  const raw = await AsyncStorage.getItem(MEMORIES_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as Memory[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveMemories(memories: Memory[]): Promise<void> {
  await AsyncStorage.setItem(MEMORIES_KEY, JSON.stringify(memories));
}

export async function loadContacts(): Promise<ShopContact[]> {
  const raw = await AsyncStorage.getItem(CONTACTS_KEY);
  if (!raw) return seedContacts;
  try {
    const parsed = JSON.parse(raw) as ShopContact[];
    if (!Array.isArray(parsed) || parsed.length === 0) return seedContacts;
    return stampSampleContacts(parsed);
  } catch {
    return seedContacts;
  }
}

export async function saveContacts(contacts: ShopContact[]): Promise<void> {
  await AsyncStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts));
}
