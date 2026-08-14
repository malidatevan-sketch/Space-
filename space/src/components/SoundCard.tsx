import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { color, radius, spacing, type } from '../theme/tokens';
import { Icon } from './Icon';
import { IconButton } from './IconButton';
import { WaveformPreview } from './WaveformPreview';
import { formatSoundDuration } from '../utils/format';
import { formatKey } from '../utils/taxonomy';
import type { Sound } from '../types/models';

interface SoundCardProps {
  sound: Sound;
  isPreviewing: boolean;
  onPreview: () => void;
  onToggleFavorite: () => void;
  onPress: () => void;
}

export function SoundCard({ sound, isPreviewing, onPreview, onToggleFavorite, onPress }: SoundCardProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${sound.name}, ${sound.category}${sound.keyRoot ? `, ${formatKey(sound.keyRoot, sound.keyMode)}` : ''}`}
      accessibilityHint="Opens options to add this sound to a scene"
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <IconButton
        name={isPreviewing ? 'stop' : 'play'}
        accessibilityLabel={isPreviewing ? `Stop previewing ${sound.name}` : `Preview ${sound.name}`}
        onPress={onPreview}
        variant="filled"
        size={16}
      />
      <View style={styles.middle}>
        <View style={styles.titleRow}>
          <Text style={[type.bodyStrong, { color: color.textPrimary }]} numberOfLines={1}>
            {sound.name}
          </Text>
          {sound.analysisWarning ? <Icon name="warning" size={13} color={color.warning} /> : null}
        </View>
        <View style={styles.metaRow}>
          <Text style={[type.caption, { color: color.textTertiary }]} numberOfLines={1}>
            {sound.category}
            {sound.keyRoot ? ` · ${formatKey(sound.keyRoot, sound.keyMode)}` : ''} · {formatSoundDuration(sound.duration)}
          </Text>
        </View>
        <WaveformPreview waveform={sound.waveform} height={22} dimColor={color.surfaceRaised} />
      </View>
      <IconButton
        name={sound.favorite ? 'star' : 'star-outline'}
        accessibilityLabel={sound.favorite ? `Remove ${sound.name} from favorites` : `Add ${sound.name} to favorites`}
        onPress={onToggleFavorite}
        active={sound.favorite}
        size={18}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: color.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: color.borderSubtle,
    padding: spacing.sm,
  },
  cardPressed: { backgroundColor: color.surfaceRaised },
  middle: { flex: 1, gap: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaRow: {},
});
