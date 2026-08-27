import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { HoldToTalkButton } from '@/components/HoldToTalkButton';
import { MemoryCard } from '@/components/MemoryCard';
import { Pressable } from '@/components/Pressable';
import { colors, space, tabScrollPad } from '@/constants/theme';
import { useMemory } from '@/context/MemoryContext';
import { useHoldToTalk } from '@/hooks/useHoldToTalk';
import { formatDay } from '@/lib/day';

export default function TalkScreen() {
  const { today, contacts, hydrated, addMemory } = useMemory();
  const [typed, setTyped] = useState('');
  const [showType, setShowType] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const saveVoice = useCallback(
    (text: string, onDevice: boolean) => {
      const memory = addMemory({ text, source: 'voice', onDevice });
      setBanner('Saved to today. Open it to tag someone or send the note.');
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
      setTimeout(() => setBanner(null), 3500);
      return memory;
    },
    [addMemory],
  );

  const speech = useHoldToTalk({
    onFinal: (text, onDevice) => {
      saveVoice(text, onDevice);
    },
  });

  const handleHoldStart = async () => {
    setBanner(null);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
    await speech.start();
  };

  const handleHoldEnd = () => {
    speech.stop();
  };

  useEffect(() => {
    if (speech.status === 'denied') setShowType(true);
  }, [speech.status]);

  const saveTyped = () => {
    const text = typed.trim();
    if (!text) return;
    const memory = addMemory({ text, source: 'typed', onDevice: true });
    setTyped('');
    setShowType(false);
    router.push(`/note/${memory.id}`);
  };

  const listening = speech.status === 'listening';
  const holdLabel = listening ? 'Listening…' : 'Hold to talk';

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.kicker}>Shop Memory Lite</Text>
          <Text style={styles.title}>{formatDay()}</Text>
          {Platform.OS === 'web' ? (
            <Text style={styles.sub}>
              Allow the microphone to talk the note in this browser, or type it.
            </Text>
          ) : null}
        </View>

        {speech.error ? (
          <Pressable onPress={() => setShowType(true)}>
            <Text style={styles.error}>{speech.error}</Text>
          </Pressable>
        ) : null}
        {banner ? <Text style={styles.banner}>{banner}</Text> : null}

        <HoldToTalkButton
          listening={listening}
          onHoldStart={handleHoldStart}
          onHoldEnd={handleHoldEnd}
          label={holdLabel}
          disabled={speech.status === 'unavailable'}
        />

        <Text style={styles.hint}>
          {listening
            ? speech.transcript || 'Say the note. Release to save.'
            : 'Hold, talk like you would to the next shift, then let go.'}
        </Text>

        {showType ? (
          <View style={styles.typeBox}>
            <TextInput
              value={typed}
              onChangeText={setTyped}
              placeholder="Type a shop note"
              placeholderTextColor={colors.mute}
              multiline
              style={styles.input}
              autoFocus
            />
            <View style={styles.typeActions}>
              <Button label="Save note" onPress={saveTyped} disabled={!typed.trim()} />
              <Button label="Cancel" kind="ghost" onPress={() => setShowType(false)} />
            </View>
          </View>
        ) : (
          <Pressable onPress={() => setShowType(true)} style={styles.typeLink}>
            <Text style={styles.typeLinkText}>Type a note instead</Text>
          </Pressable>
        )}

        <View style={styles.listHead}>
          <Text style={styles.listTitle}>Today</Text>
          <Text style={styles.count}>
            {hydrated ? `${today.length} captured` : 'Loading…'}
          </Text>
        </View>

        {!hydrated ? (
          <Text style={styles.muted}>Loading shop memory…</Text>
        ) : today.length === 0 ? (
          <EmptyState
            title="Nothing captured yet"
            body="Hold the button and talk. Quotes, machine issues, and follow-ups all land here — then they show up in today’s wrap."
          />
        ) : (
          <View style={styles.list}>
            {today.map((memory) => (
              <MemoryCard
                key={memory.id}
                memory={memory}
                contacts={contacts}
                onPress={() => router.push(`/note/${memory.id}`)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    minHeight: 0,
    backgroundColor: colors.ink,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: space.lg,
    paddingBottom: tabScrollPad,
    gap: space.md,
  },
  header: {
    gap: 6,
  },
  kicker: {
    color: colors.brassSoft,
    fontFamily: 'SpaceMono',
    fontSize: 12,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  title: {
    color: colors.paper,
    fontSize: 28,
    fontWeight: '800',
  },
  sub: {
    color: colors.mute,
    fontSize: 14,
    lineHeight: 20,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
    lineHeight: 20,
  },
  banner: {
    color: colors.green,
    fontSize: 14,
    lineHeight: 20,
  },
  hint: {
    color: colors.paper,
    textAlign: 'center',
    fontSize: 15,
    lineHeight: 22,
    minHeight: 44,
  },
  typeLink: {
    alignSelf: 'center',
    padding: 8,
  },
  typeLinkText: {
    color: colors.brassSoft,
    fontSize: 15,
    fontWeight: '700',
  },
  typeBox: {
    gap: 10,
  },
  input: {
    minHeight: 96,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.steel,
    color: colors.paper,
    padding: 14,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  typeActions: {
    gap: 8,
  },
  listHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: space.sm,
  },
  listTitle: {
    color: colors.paper,
    fontSize: 18,
    fontWeight: '800',
  },
  count: {
    color: colors.mute,
    fontSize: 13,
  },
  muted: {
    color: colors.mute,
  },
  list: {
    gap: 10,
  },
});
