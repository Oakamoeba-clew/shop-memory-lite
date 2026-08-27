import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, Chip } from '@/components/Button';
import { ContactRow } from '@/components/ContactRow';
import { Pressable } from '@/components/Pressable';
import { colors, space } from '@/constants/theme';
import { useMemory } from '@/context/MemoryContext';
import { kindLabels } from '@/lib/classify';
import { formatDay, formatTime } from '@/lib/day';
import type { MemoryKind } from '@/lib/types';

const kinds: MemoryKind[] = ['note', 'follow-up', 'issue', 'quote'];

export default function NoteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { memories, contacts, updateMemory, deleteMemory } = useMemory();
  const memory = memories.find((item) => item.id === id);
  const [text, setText] = useState(memory?.text ?? '');

  const tagged = useMemo(
    () => contacts.filter((contact) => memory?.contactIds.includes(contact.id)),
    [contacts, memory],
  );

  if (!memory) {
    return (
      <View style={styles.missing}>
        <Text style={styles.title}>That note is gone</Text>
        <Button label="Back to Talk" onPress={() => router.replace('/')} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>Back</Text>
      </Pressable>
      <Text style={styles.kicker}>
        {formatDay(new Date(memory.createdAt))} · {formatTime(memory.createdAt)}
      </Text>
      <Text style={styles.title}>Note</Text>
      <Text style={styles.sub}>
        {memory.source === 'voice'
          ? memory.onDevice
            ? 'Captured with on-device speech'
            : 'Captured by voice'
          : 'Typed in'}
        {memory.sentAt ? ' · already sent' : ''}
      </Text>

      <TextInput
        value={text}
        onChangeText={setText}
        onBlur={() => {
          if (text.trim() && text !== memory.text) updateMemory(memory.id, { text: text.trim() });
        }}
        multiline
        style={styles.input}
      />

      <Text style={styles.label}>Kind</Text>
      <View style={styles.chips}>
        {kinds.map((kind) => (
          <Chip
            key={kind}
            label={kindLabels[kind]}
            selected={memory.kind === kind}
            onPress={() => updateMemory(memory.id, { kind })}
          />
        ))}
      </View>

      <Text style={styles.label}>People on this note</Text>
      {tagged.length === 0 ? (
        <Text style={styles.muted}>Nobody tagged yet. Send the note to attach someone.</Text>
      ) : (
        tagged.map((contact) => (
          <ContactRow
            key={contact.id}
            contact={contact}
            onPress={() =>
              router.push({ pathname: '/send', params: { memoryId: memory.id, contactId: contact.id } })
            }
          />
        ))
      )}

      <View style={styles.actions}>
        <Button
          label="Send this note"
          onPress={() => router.push({ pathname: '/send', params: { memoryId: memory.id } })}
        />
        <Button
          label="Remove note"
          kind="danger"
          onPress={() => {
            deleteMemory(memory.id);
            router.replace('/');
          }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ink,
  },
  content: {
    padding: space.lg,
    paddingBottom: 48,
    gap: space.md,
  },
  missing: {
    flex: 1,
    backgroundColor: colors.ink,
    padding: space.lg,
    justifyContent: 'center',
    gap: space.md,
  },
  back: {
    color: colors.brassSoft,
    fontWeight: '700',
    fontSize: 15,
  },
  kicker: {
    color: colors.mute,
    fontSize: 13,
  },
  title: {
    color: colors.paper,
    fontSize: 28,
    fontWeight: '800',
  },
  sub: {
    color: colors.mute,
    fontSize: 14,
  },
  input: {
    minHeight: 140,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.steel,
    color: colors.paper,
    padding: 14,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  label: {
    color: colors.paper,
    fontWeight: '800',
    fontSize: 14,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  muted: {
    color: colors.mute,
    fontSize: 14,
  },
  actions: {
    gap: 8,
    marginTop: 8,
  },
});
