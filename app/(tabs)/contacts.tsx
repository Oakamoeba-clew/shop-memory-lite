import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { ContactRow } from '@/components/ContactRow';
import { EmptyState } from '@/components/EmptyState';
import { colors, space, tabScrollPad } from '@/constants/theme';
import { useMemory } from '@/context/MemoryContext';
import { requestContactAccess } from '@/lib/contacts';

export default function ContactsScreen() {
  const { contacts, importDeviceContacts } = useMemory();
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return contacts;
    return contacts.filter((contact) =>
      [contact.name, contact.role, contact.company, contact.phone, contact.email]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(needle),
    );
  }, [contacts, query]);

  const importPhone = async () => {
    setError(null);
    setMessage(null);
    if (Platform.OS === 'web') {
      setError('Phone contacts are available in the iOS and Android app. The shop book still works here.');
      return;
    }
    const permission = await requestContactAccess();
    if (permission !== 'granted') {
      setError('Contacts permission is off. You can still keep people in the shop book.');
      return;
    }
    const count = await importDeviceContacts();
    setMessage(
      count
        ? `Imported ${count} from the phone. Shop-book people stay at the top of a search.`
        : 'No phone contacts came through. Shop-book people are still here.',
    );
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={styles.kicker}>People</Text>
        <Text style={styles.title}>Who the note is for</Text>
        <Text style={styles.sub}>
          Tag a buyer, a setup, or a vendor, then send the note from the capture.
        </Text>
      </View>

      <View style={styles.actions}>
        <Button
          label="Add to shop book"
          onPress={() => {
            setQuery('');
            router.push('/add-contact');
          }}
        />
        {Platform.OS === 'web' ? null : (
          <Button label="Use phone contacts" kind="ghost" onPress={importPhone} />
        )}
      </View>

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search the shop book"
        placeholderTextColor={colors.mute}
        style={styles.search}
      />

      {message ? <Text style={styles.ok}>{message}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {filtered.length === 0 ? (
        <EmptyState
          title="No people match that search"
          body="Add someone to the shop book, or import from the phone on a device."
        />
      ) : (
        <View style={styles.list}>
          {filtered.map((contact) => (
            <ContactRow
              key={contact.id}
              contact={contact}
              onPress={() =>
                router.push({ pathname: '/send', params: { contactId: contact.id } })
              }
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    minHeight: 0,
    backgroundColor: colors.ink,
  },
  content: {
    paddingBottom: tabScrollPad,
    flexGrow: 1,
  },
  header: {
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
    paddingBottom: space.md,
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
  search: {
    marginHorizontal: space.lg,
    marginBottom: space.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.steel,
    color: colors.paper,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  actions: {
    paddingHorizontal: space.lg,
    gap: 8,
    marginBottom: space.md,
  },
  ok: {
    color: colors.green,
    paddingHorizontal: space.lg,
    marginBottom: 8,
  },
  error: {
    color: colors.danger,
    paddingHorizontal: space.lg,
    marginBottom: 8,
  },
  list: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
});
