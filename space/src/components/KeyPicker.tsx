import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { spacing } from '../theme/tokens';
import { Chip } from './Chip';
import { MUSICAL_KEYS, type KeyMode, type KeyRoot } from '../utils/taxonomy';

interface KeyPickerProps {
  keyRoot: KeyRoot | null;
  keyMode: KeyMode | null;
  onChange: (root: KeyRoot | null, mode: KeyMode | null) => void;
}

export function KeyPicker({ keyRoot, keyMode, onChange }: KeyPickerProps) {
  return (
    <View style={{ gap: spacing.sm }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        <Chip label="No key" selected={!keyRoot} onPress={() => onChange(null, null)} />
        {MUSICAL_KEYS.map((note) => (
          <Chip key={note} label={note} selected={keyRoot === note} onPress={() => onChange(note, keyMode ?? 'Major')} />
        ))}
      </ScrollView>
      {keyRoot ? (
        <View style={styles.row}>
          <Chip label="Major" selected={keyMode === 'Major'} onPress={() => onChange(keyRoot, 'Major')} />
          <Chip label="Minor" selected={keyMode === 'Minor'} onPress={() => onChange(keyRoot, 'Minor')} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs },
});
