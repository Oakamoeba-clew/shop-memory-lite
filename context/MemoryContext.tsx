import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { classifyKind } from '@/lib/classify';
import { loadDeviceContacts, mergeContacts } from '@/lib/contacts';
import { isSameLocalDay } from '@/lib/day';
import { createId } from '@/lib/id';
import { sampleMemories, seedContacts, stampSampleContacts } from '@/lib/sample';
import { loadContacts, loadMemories, saveContacts, saveMemories } from '@/lib/storage';
import type { Memory, MemoryKind, MemorySource, ShopContact } from '@/lib/types';

function mergeById<T extends { id: string; createdAt?: string }>(base: T[], overlay: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of base) map.set(item.id, item);
  for (const item of overlay) map.set(item.id, item);
  const merged = [...map.values()];
  if (merged.some((item) => item.createdAt)) {
    merged.sort((a, b) => {
      const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bTime - aTime;
    });
  }
  return merged;
}

type AddMemoryInput = {
  text: string;
  source: MemorySource;
  onDevice: boolean;
  kind?: MemoryKind;
  contactIds?: string[];
};

type MemoryContextValue = {
  memories: Memory[];
  contacts: ShopContact[];
  today: Memory[];
  hydrated: boolean;
  addMemory: (input: AddMemoryInput) => Memory;
  updateMemory: (id: string, patch: Partial<Memory>) => void;
  deleteMemory: (id: string) => void;
  addContact: (contact: Omit<ShopContact, 'id' | 'source'> & { source?: ShopContact['source'] }) => ShopContact;
  importDeviceContacts: () => Promise<number>;
  loadSampleDay: () => void;
  clearToday: () => void;
};

const MemoryContext = createContext<MemoryContextValue | null>(null);

export function MemoryProvider({ children }: { children: ReactNode }) {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [contacts, setContacts] = useState<ShopContact[]>(seedContacts);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [storedMemories, storedContacts] = await Promise.all([loadMemories(), loadContacts()]);
      if (cancelled) return;
      setMemories((current) => mergeById(storedMemories, current));
      setContacts((current) => stampSampleContacts(mergeContacts(storedContacts, current)));
      setHydrated(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    void saveMemories(memories);
  }, [hydrated, memories]);

  useEffect(() => {
    if (!hydrated) return;
    void saveContacts(contacts);
  }, [hydrated, contacts]);

  const addMemory = useCallback((input: AddMemoryInput) => {
    const memory: Memory = {
      id: createId('mem'),
      text: input.text.trim(),
      createdAt: new Date().toISOString(),
      kind: input.kind ?? classifyKind(input.text),
      contactIds: input.contactIds ?? [],
      source: input.source,
      onDevice: input.onDevice,
    };
    setMemories((current) => [memory, ...current]);
    return memory;
  }, []);

  const updateMemory = useCallback((id: string, patch: Partial<Memory>) => {
    setMemories((current) =>
      current.map((memory) => (memory.id === id ? { ...memory, ...patch } : memory)),
    );
  }, []);

  const deleteMemory = useCallback((id: string) => {
    setMemories((current) => current.filter((memory) => memory.id !== id));
  }, []);

  const addContact = useCallback(
    (input: Omit<ShopContact, 'id' | 'source'> & { source?: ShopContact['source'] }) => {
      const contact: ShopContact = {
        ...input,
        id: createId('shop'),
        source: input.source ?? 'shop',
      };
      setContacts((current) => mergeContacts([contact, ...current], []));
      return contact;
    },
    [],
  );

  const importDeviceContacts = useCallback(async () => {
    const device = await loadDeviceContacts();
    setContacts((current) => mergeContacts(current, device));
    return device.length;
  }, []);

  const loadSampleDay = useCallback(() => {
    setContacts((current) => stampSampleContacts(mergeContacts(current, seedContacts)));
    setMemories((current) => {
      const existingText = new Set(current.map((memory) => memory.text.trim().toLowerCase()));
      const fresh = sampleMemories().filter(
        (sample) => !existingText.has(sample.text.trim().toLowerCase()),
      );
      return mergeById(current, fresh);
    });
  }, []);

  const clearToday = useCallback(() => {
    setMemories((current) => current.filter((memory) => !isSameLocalDay(memory.createdAt)));
  }, []);

  const today = useMemo(
    () => memories.filter((memory) => isSameLocalDay(memory.createdAt)),
    [memories],
  );

  const value = useMemo(
    () => ({
      memories,
      contacts,
      today,
      hydrated,
      addMemory,
      updateMemory,
      deleteMemory,
      addContact,
      importDeviceContacts,
      loadSampleDay,
      clearToday,
    }),
    [
      memories,
      contacts,
      today,
      hydrated,
      addMemory,
      updateMemory,
      deleteMemory,
      addContact,
      importDeviceContacts,
      loadSampleDay,
      clearToday,
    ],
  );

  return <MemoryContext.Provider value={value}>{children}</MemoryContext.Provider>;
}

export function useMemory() {
  const value = useContext(MemoryContext);
  if (!value) throw new Error('useMemory must be used inside MemoryProvider');
  return value;
}
