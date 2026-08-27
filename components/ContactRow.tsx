import { StyleSheet, Text, View } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { colors, space } from '@/constants/theme';
import { initials } from '@/lib/contacts';
import type { ShopContact } from '@/lib/types';

export function ContactRow({
  contact,
  onPress,
  selected,
}: {
  contact: ShopContact;
  onPress?: () => void;
  selected?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.row,
        selected && styles.selected,
        pressed && styles.pressed,
      ]}>
      <View style={styles.avatar}>
        <Text style={styles.initials}>{initials(contact.name)}</Text>
      </View>
      <View style={styles.copy}>
        <Text style={styles.name}>{contact.name}</Text>
        <Text style={styles.meta} numberOfLines={1}>
          {[
            contact.sample ? 'Sample' : null,
            contact.role,
            contact.company,
          ]
            .filter(Boolean)
            .join(' · ') ||
            (contact.source === 'device' ? 'From your contacts' : 'Shop book')}
        </Text>
      </View>
      <Text style={styles.source}>
        {contact.sample ? 'Sample' : contact.source === 'device' ? 'Phone' : 'Shop'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: 12,
    paddingHorizontal: space.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  selected: {
    backgroundColor: '#2A2414',
  },
  pressed: {
    backgroundColor: colors.plate,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.plate,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
  },
  initials: {
    color: colors.brassSoft,
    fontWeight: '800',
    fontSize: 13,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: colors.paper,
    fontSize: 16,
    fontWeight: '700',
  },
  meta: {
    color: colors.mute,
    fontSize: 13,
  },
  source: {
    color: colors.mute,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
});
