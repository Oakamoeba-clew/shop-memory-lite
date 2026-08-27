import { formatDay, formatTime } from './day';
import { kindLabels } from './classify';
import type { Memory, ShopContact } from './types';

export type WrapSummary = {
  title: string;
  noteCount: number;
  peopleCount: number;
  followUps: Memory[];
  issues: Memory[];
  quotes: Memory[];
  unsent: Memory[];
  people: ShopContact[];
  body: string;
};

export function buildWrap(
  memories: Memory[],
  contacts: ShopContact[],
  date = new Date(),
): WrapSummary {
  const people = contacts.filter((contact) =>
    memories.some((memory) => memory.contactIds.includes(contact.id)),
  );
  const followUps = memories.filter((memory) => memory.kind === 'follow-up');
  const issues = memories.filter((memory) => memory.kind === 'issue');
  const quotes = memories.filter((memory) => memory.kind === 'quote');
  const unsent = memories.filter((memory) => !memory.sentAt);
  const title = `${formatDay(date)} wrap`;

  const lines = [
    `Shop Memory Lite — ${title}`,
    `${memories.length} captured · ${people.length} people · ${followUps.length} follow-up${followUps.length === 1 ? '' : 's'}`,
    '',
  ];

  if (issues.length) {
    lines.push('Issues');
    issues.forEach((memory) => lines.push(`• ${formatTime(memory.createdAt)} — ${memory.text}`));
    lines.push('');
  }
  if (quotes.length) {
    lines.push('Quotes');
    quotes.forEach((memory) => lines.push(`• ${formatTime(memory.createdAt)} — ${memory.text}`));
    lines.push('');
  }
  if (followUps.length) {
    lines.push('Follow-ups');
    followUps.forEach((memory) => lines.push(`• ${formatTime(memory.createdAt)} — ${memory.text}`));
    lines.push('');
  }

  const notes = memories.filter((memory) => memory.kind === 'note');
  if (notes.length) {
    lines.push('Notes');
    notes.forEach((memory) => lines.push(`• ${formatTime(memory.createdAt)} — ${memory.text}`));
    lines.push('');
  }

  if (people.length) {
    lines.push('People');
    people.forEach((contact) => {
      const bits = [
        contact.sample ? `${contact.name} (sample)` : contact.name,
        contact.role,
        contact.company,
      ].filter(Boolean);
      lines.push(`• ${bits.join(' · ')}`);
    });
    lines.push('');
  }

  lines.push('Notes stay on this device.');

  return {
    title,
    noteCount: memories.length,
    peopleCount: people.length,
    followUps,
    issues,
    quotes,
    unsent,
    people,
    body: lines.join('\n').trim(),
  };
}

export function memoryHeadline(memory: Memory): string {
  return `${kindLabels[memory.kind]} · ${formatTime(memory.createdAt)}`;
}
