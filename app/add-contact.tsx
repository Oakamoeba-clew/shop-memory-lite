import { router } from 'expo-router';
import { useState, type ComponentProps } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { Pressable } from '@/components/Pressable';
import { colors, space } from '@/constants/theme';
import { useMemory } from '@/context/MemoryContext';

export default function AddContactScreen() {
  const { addContact } = useMemory();
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    if (!name.trim()) {
      setError('A name is enough to start.');
      return;
    }
    const contact = addContact({
      name: name.trim(),
      role: role.trim() || undefined,
      company: company.trim() || undefined,
      phone: phone.replace(/[^\d+]/g, '') || undefined,
      email: email.trim() || undefined,
      source: 'shop',
    });
    router.replace({ pathname: '/send', params: { contactId: contact.id } });
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>Close</Text>
      </Pressable>
      <Text style={styles.kicker}>Shop book</Text>
      <Text style={styles.title}>Add a person</Text>
      <Text style={styles.sub}>Kept on this device. Use it when the phone contacts list is the wrong book.</Text>

      <Field label="Name" value={name} onChangeText={setName} placeholder="Dana Ruiz" />
      <Field label="Role" value={role} onChangeText={setRole} placeholder="Buyer" />
      <Field label="Company" value={company} onChangeText={setCompany} placeholder="Lehigh Aerospace" />
      <Field
        label="Phone"
        value={phone}
        onChangeText={setPhone}
        placeholder="4845550142"
        keyboardType="phone-pad"
      />
      <Field
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="dana@example.com"
        keyboardType="email-address"
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button label="Save to shop book" onPress={save} />
    </ScrollView>
  );
}

function Field({
  label,
  ...rest
}: {
  label: string;
} & ComponentProps<typeof TextInput>) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput placeholderTextColor={colors.mute} style={styles.input} {...rest} />
    </View>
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
  field: {
    gap: 6,
  },
  label: {
    color: colors.mute,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  input: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.steel,
    color: colors.paper,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  error: {
    color: colors.danger,
  },
});
