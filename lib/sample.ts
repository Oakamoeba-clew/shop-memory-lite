import { createId } from './id';
import type { Memory, ShopContact } from './types';

export const seedContacts: ShopContact[] = [
  {
    id: 'shop_dana',
    name: 'Dana Ruiz',
    role: 'Buyer',
    company: 'Lehigh Aerospace',
    phone: '4845550142',
    email: 'dana.ruiz@example.com',
    source: 'shop',
    sample: true,
  },
  {
    id: 'shop_mike',
    name: 'Mike Koval',
    role: 'Setup',
    company: 'Floor',
    phone: '6105550198',
    source: 'shop',
    sample: true,
  },
  {
    id: 'shop_priya',
    name: 'Priya Shah',
    role: 'Outside sales',
    company: 'Ryerson',
    email: 'priya.shah@example.com',
    source: 'shop',
    sample: true,
  },
  {
    id: 'shop_luis',
    name: 'Luis Ortega',
    role: 'Quality',
    company: 'Floor',
    phone: '6105550174',
    source: 'shop',
    sample: true,
  },
];

const seedIds = new Set(seedContacts.map((contact) => contact.id));

export function stampSampleContacts(contacts: ShopContact[]): ShopContact[] {
  return contacts.map((contact) =>
    contact.sample || seedIds.has(contact.id) ? { ...contact, sample: true } : contact,
  );
}

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

export function sampleMemories(): Memory[] {
  return [
    {
      id: createId('mem'),
      text: 'Haas VF-2 is down — spindle alarm 414. Mike already called Haas, ETA tomorrow 9am. Do not load jobs on that machine.',
      createdAt: hoursAgo(6.5),
      kind: 'issue',
      contactIds: ['shop_mike'],
      source: 'voice',
      onDevice: true,
    },
    {
      id: createId('mem'),
      text: 'Quote for Lehigh Aerospace: 40 pcs 17-4 PH, 5-axis, need by September 12. Call Dana back with a lead time this afternoon.',
      createdAt: hoursAgo(4.2),
      kind: 'quote',
      contactIds: ['shop_dana'],
      source: 'voice',
      onDevice: true,
    },
    {
      id: createId('mem'),
      text: 'Incoming bar stock from Ryerson landed. 304 stainless, 1.25 round. Put it on rack 3 and tell Priya the packing slip matches.',
      createdAt: hoursAgo(2.8),
      kind: 'note',
      contactIds: ['shop_priya'],
      source: 'voice',
      onDevice: true,
    },
    {
      id: createId('mem'),
      text: 'First article on the 6061 housing is sitting at CMM. Luis wants a second look before we run the rest of the lot.',
      createdAt: hoursAgo(1.1),
      kind: 'follow-up',
      contactIds: ['shop_luis'],
      source: 'typed',
      onDevice: true,
    },
  ];
}
