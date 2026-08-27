import { StyleSheet, Text, View } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { colors, radius, space } from '@/constants/theme';
import { kindLabels } from '@/lib/classify';
import { formatTime } from '@/lib/day';
import type { Memory, ShopContact } from '@/lib/types';

export function MemoryCard({
  memory,
  contacts,
  onPress,
}: {
  memory: Memory;
  contacts: ShopContact[];
  onPress?: () => void;
}) {
  const people = contacts.filter((contact) => memory.contactIds.includes(contact.id));
  const content = (
    <View style={styles.card}>
      <View style={styles.meta}>
        <Text style={styles.kind}>{kindLabels[memory.kind]}</Text>
        <Text style={styles.time}>{formatTime(memory.createdAt)}</Text>
      </View>
      <Text style={styles.body}>{memory.text}</Text>
      <View style={styles.footer}>
        <Text style={styles.source}>
          {memory.source === 'voice'
            ? memory.onDevice
              ? 'On-device speech'
              : 'Voice'
            : 'Typed'}
        </Text>
        {memory.sentAt ? <Text style={styles.sent}>Sent</Text> : null}
        {people.length ? (
          <Text style={styles.people} numberOfLines={1}>
            {people.map((person) => (person.sample ? `${person.name} (sample)` : person.name)).join(', ')}
          </Text>
        ) : null}
      </View>
    </View>
  );

  if (!onPress) return content;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => pressed && styles.pressed}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.steel,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: space.md,
    gap: 8,
  },
  pressed: {
    opacity: 0.86,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  kind: {
    color: colors.brassSoft,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  time: {
    color: colors.mute,
    fontSize: 12,
  },
  body: {
    color: colors.paper,
    fontSize: 16,
    lineHeight: 22,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  },
  source: {
    color: colors.mute,
    fontSize: 12,
  },
  sent: {
    color: colors.green,
    fontSize: 12,
    fontWeight: '700',
  },
  people: {
    color: colors.paper,
    fontSize: 12,
    flex: 1,
  },
});
