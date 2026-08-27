import { router } from 'expo-router';
import { useMemo, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { MemoryCard } from '@/components/MemoryCard';
import { colors, space, tabScrollPad } from '@/constants/theme';
import { useMemory } from '@/context/MemoryContext';
import { shareText } from '@/lib/shareNote';
import { buildWrap } from '@/lib/wrap';

export default function WrapScreen() {
  const { today, contacts, loadSampleDay, clearToday } = useMemory();
  const [copied, setCopied] = useState(false);
  const wrap = useMemo(() => buildWrap(today, contacts), [today, contacts]);

  const shareWrap = async () => {
    await shareText(wrap.body);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={styles.kicker}>Today’s wrap</Text>
        <Text style={styles.title}>{wrap.title}</Text>
        <Text style={styles.sub}>
          End of shift, one page: what got said, who it belongs to, and what still needs a call.
        </Text>
      </View>

      {today.length === 0 ? (
        <EmptyState
          title="No wrap yet"
          body="Capture a note on Talk, or load a sample shop day to see how the wrap reads at 3:30."
          action={
            <Button label="Load a sample shop day" onPress={loadSampleDay} />
          }
        />
      ) : (
        <>
          <View style={styles.stats}>
            <Stat label="Captured" value={String(wrap.noteCount)} />
            <Stat label="People" value={String(wrap.peopleCount)} />
            <Stat label="Follow-ups" value={String(wrap.followUps.length)} />
            <Stat label="Unsent" value={String(wrap.unsent.length)} />
          </View>

          {wrap.issues.length ? (
            <Section title="Issues">
              {wrap.issues.map((memory) => (
                <MemoryCard
                  key={memory.id}
                  memory={memory}
                  contacts={contacts}
                  onPress={() => router.push(`/note/${memory.id}`)}
                />
              ))}
            </Section>
          ) : null}

          {wrap.quotes.length ? (
            <Section title="Quotes">
              {wrap.quotes.map((memory) => (
                <MemoryCard
                  key={memory.id}
                  memory={memory}
                  contacts={contacts}
                  onPress={() => router.push(`/note/${memory.id}`)}
                />
              ))}
            </Section>
          ) : null}

          {wrap.followUps.length ? (
            <Section title="Follow-ups">
              {wrap.followUps.map((memory) => (
                <MemoryCard
                  key={memory.id}
                  memory={memory}
                  contacts={contacts}
                  onPress={() => router.push(`/note/${memory.id}`)}
                />
              ))}
            </Section>
          ) : null}

          <Section title="Full wrap">
            <View style={styles.bodyCard}>
              <Text style={styles.body}>{wrap.body}</Text>
            </View>
          </Section>

          <View style={styles.actions}>
            <Button label={copied ? 'Copied / shared' : 'Share today’s wrap'} onPress={shareWrap} />
            <Button
              label="Send an unsent note"
              kind="ghost"
              disabled={!wrap.unsent[0]}
              onPress={() => {
                const first = wrap.unsent[0];
                if (first) router.push({ pathname: '/send', params: { memoryId: first.id } });
              }}
            />
            <Button label="Clear today’s captures" kind="danger" onPress={clearToday} />
          </View>
        </>
      )}

      <Text style={styles.footer}>
        Notes stay on this device.
      </Text>
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    minHeight: 0,
    backgroundColor: colors.ink,
  },
  content: {
    padding: space.lg,
    paddingBottom: tabScrollPad,
    gap: space.md,
    flexGrow: 1,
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
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  stat: {
    flexGrow: 1,
    minWidth: 70,
    backgroundColor: colors.steel,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  statValue: {
    color: colors.brassSoft,
    fontSize: 22,
    fontWeight: '800',
  },
  statLabel: {
    color: colors.mute,
    fontSize: 12,
    marginTop: 2,
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    color: colors.paper,
    fontSize: 16,
    fontWeight: '800',
  },
  sectionBody: {
    gap: 8,
  },
  bodyCard: {
    backgroundColor: colors.steel,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
  },
  body: {
    color: colors.paper,
    fontFamily: 'SpaceMono',
    fontSize: 12,
    lineHeight: 18,
  },
  actions: {
    gap: 8,
  },
  footer: {
    color: colors.mute,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 8,
  },
});
