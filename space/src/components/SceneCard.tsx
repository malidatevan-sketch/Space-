import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { color, radius, spacing, type } from '../theme/tokens';
import { IconButton } from './IconButton';
import { formatKey } from '../utils/taxonomy';
import type { Scene, Sound } from '../types/models';

interface SceneCardProps {
  scene: Scene;
  soundsById: Map<string, Sound>;
  isActive: boolean;
  onPress: () => void;
  onPlay: () => void;
  onToggleFavorite: () => void;
  onMore: () => void;
}

export function SceneCard({ scene, soundsById, isActive, onPress, onPlay, onToggleFavorite, onMore }: SceneCardProps) {
  const layerNames = scene.layers
    .map((l) => soundsById.get(l.soundId)?.name)
    .filter(Boolean)
    .join(' · ');

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${scene.name} scene`}
      style={({ pressed }) => [styles.card, isActive && styles.cardActive, pressed && styles.cardPressed]}
    >
      <IconButton name="play" accessibilityLabel={`Play ${scene.name}`} onPress={onPlay} variant="filled" size={18} />
      <View style={styles.middle}>
        <View style={styles.titleRow}>
          <Text style={[type.bodyStrong, { color: color.textPrimary }]} numberOfLines={1}>
            {scene.name}
          </Text>
          {isActive ? <View style={styles.liveDot} /> : null}
        </View>
        <Text style={[type.caption, { color: color.textTertiary, marginTop: 2 }]} numberOfLines={1}>
          {formatKey(scene.keyRoot, scene.keyMode)} · {scene.layers.length} layer{scene.layers.length === 1 ? '' : 's'}
          {layerNames ? ` · ${layerNames}` : ''}
        </Text>
      </View>
      <IconButton
        name={scene.favorite ? 'star' : 'star-outline'}
        accessibilityLabel={scene.favorite ? 'Remove from favorites' : 'Add to favorites'}
        onPress={onToggleFavorite}
        active={scene.favorite}
        size={17}
      />
      <IconButton name="more" accessibilityLabel={`More options for ${scene.name}`} onPress={onMore} size={17} />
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
  cardActive: { borderColor: color.accent },
  cardPressed: { backgroundColor: color.surfaceRaised },
  middle: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: color.accent },
});
