export type MemoryKind = 'note' | 'follow-up' | 'issue' | 'quote';
export type MemorySource = 'voice' | 'typed';
export type ContactSource = 'device' | 'shop';

export type ShopContact = {
  id: string;
  name: string;
  role?: string;
  company?: string;
  phone?: string;
  email?: string;
  source: ContactSource;
  /** Seeded demo people, not a real shop book entry. */
  sample?: boolean;
};

export type Memory = {
  id: string;
  text: string;
  createdAt: string;
  kind: MemoryKind;
  contactIds: string[];
  sentAt?: string;
  source: MemorySource;
  onDevice: boolean;
};

export type AppState = {
  memories: Memory[];
  contacts: ShopContact[];
  hydrated: boolean;
};
