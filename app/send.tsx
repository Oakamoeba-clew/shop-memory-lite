import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Button } from '@/components/Button';
import { ContactRow } from '@/components/ContactRow';
import { Pressable } from '@/components/Pressable';
import { colors, space } from '@/constants/theme';
import { useMemory } from '@/context/MemoryContext';
import { sendEmail, sendSms, shareText } from '@/lib/shareNote';

export default function SendScreen() {
  const { memoryId, contactId } = useLocalSearchParams<{
    memoryId?: string;
    contactId?: string;
  }>();
  const { memories, contacts, updateMemory, today } = useMemory();
  const [pickedContact, setPickedContact] = useState(contactId);
  const [pickedMemory, setPickedMemory] = useState(memoryId);
  const [draft, setDraft] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const contact = contacts.find((item) => item.id === pickedContact);
  const memory = memories.find((item) => item.id === pickedMemory);
  const body = (memory?.text || draft).trim();
  const options = useMemo(() => (today.length ? today : memories.slice(0, 8)), [today, memories]);

  const markSent = () => {
    if (memory) {
      updateMemory(memory.id, {
        sentAt: new Date().toISOString(),
        contactIds: contact
          ? Array.from(new Set([...memory.contactIds, contact.id]))
          : memory.contactIds,
      });
    }
  };

  const send = async (channel: 'sms' | 'email' | 'share') => {
    setError(null);
    setStatus(null);
    if (!body) {
      setError('Write or pick a note first.');
      return;
    }
    if ((channel === 'sms' || channel === 'email') && !contact) {
      setError('Pick someone to send it to.');
      return;
    }
    try {
      if (channel === 'sms' && contact) {
        const ok = await sendSms(contact, body);
        if (!ok) throw new Error('SMS is not available');
        markSent();
        setStatus(`Text ready for ${contact.name}.`);
        return;
      }
      if (channel === 'email' && contact) {
        const ok = await sendEmail(contact, body);
        if (!ok) throw new Error('No email on that contact');
        markSent();
        setStatus(`Email draft opened for ${contact.name}.`);
        return;
      }
      await shareText(body);
      markSent();
      setStatus('Shared from this device.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send that note.');
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>Close</Text>
      </Pressable>
      <Text style={styles.kicker}>Send a note</Text>
      <Text style={styles.title}>Get it off the floor</Text>
      <Text style={styles.sub}>
        SMS, email, or the system share sheet.
      </Text>

      <Text style={styles.label}>Note</Text>
      {memory ? (
        <View style={styles.card}>
          <Text style={styles.cardText}>{memory.text}</Text>
          <Pressable onPress={() => setPickedMemory(undefined)}>
            <Text style={styles.link}>Use a different note</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Write the note to send"
            placeholderTextColor={colors.mute}
            multiline
            style={styles.input}
          />
          {options.length ? (
            <View style={styles.pickList}>
              <Text style={styles.muted}>Or pick one from today</Text>
              {options.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    setPickedMemory(item.id);
                    setDraft('');
                  }}
                  style={styles.pick}>
                  <Text numberOfLines={2} style={styles.pickText}>
                    {item.text}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </>
      )}

      <Text style={styles.label}>Person</Text>
      {contact ? (
        <View>
          <ContactRow contact={contact} />
          <Pressable onPress={() => setPickedContact(undefined)} style={styles.pad}>
            <Text style={styles.link}>Choose someone else</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.people}>
          {contacts.map((item) => (
            <ContactRow
              key={item.id}
              contact={item}
              onPress={() => setPickedContact(item.id)}
            />
          ))}
        </View>
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {status ? <Text style={styles.ok}>{status}</Text> : null}

      <View style={styles.actions}>
        <Button label="Send text" onPress={() => send('sms')} disabled={!contact?.phone} />
        <Button label="Send email" kind="ghost" onPress={() => send('email')} disabled={!contact?.email} />
        <Button label="Share sheet" kind="ghost" onPress={() => send('share')} />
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
  back: {
    color: colors.brassSoft,
    fontWeight: '700',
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
  label: {
    color: colors.paper,
    fontWeight: '800',
    fontSize: 14,
  },
  card: {
    backgroundColor: colors.steel,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    gap: 8,
  },
  cardText: {
    color: colors.paper,
    fontSize: 16,
    lineHeight: 22,
  },
  link: {
    color: colors.brassSoft,
    fontWeight: '700',
  },
  input: {
    minHeight: 110,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.steel,
    color: colors.paper,
    padding: 14,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  pickList: {
    gap: 8,
  },
  muted: {
    color: colors.mute,
    fontSize: 13,
  },
  pick: {
    backgroundColor: colors.plate,
    borderRadius: 12,
    padding: 12,
  },
  pickText: {
    color: colors.paper,
  },
  people: {
    marginHorizontal: -space.lg,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  pad: {
    paddingVertical: 8,
  },
  error: {
    color: colors.danger,
  },
  ok: {
    color: colors.green,
  },
  actions: {
    gap: 8,
  },
});
