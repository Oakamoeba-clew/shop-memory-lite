import type { MemoryKind } from './types';

const quote = /\b(quote|rfq|bid|pricing|price out|lead time)\b/i;
const issue = /\b(down|alarm|scrap|crash|broken|leak|issue|fault|spindle|reject)\b/i;
const follow = /\b(call|follow[- ]?up|remind|get back|circle back|ping)\b/i;

export function classifyKind(text: string): MemoryKind {
  if (quote.test(text)) return 'quote';
  if (issue.test(text)) return 'issue';
  if (follow.test(text)) return 'follow-up';
  return 'note';
}

export const kindLabels: Record<MemoryKind, string> = {
  note: 'Note',
  'follow-up': 'Follow-up',
  issue: 'Issue',
  quote: 'Quote',
};
