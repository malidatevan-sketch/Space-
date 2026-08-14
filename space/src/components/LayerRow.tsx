import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { color, spacing, type } from '../theme/tokens';
import { Slider } from './Slider';
import { IconButton } from './IconButton';
import { LevelMeter } from './LevelMeter';
import type { Layer, Sound } from '../types/models';

interface LayerRowProps {
  layer: Layer;
  sound: Sound | undefined;
  isPlaying: boolean;
  onVolumeChange: (value: number) => void;
  onVolumeCommit: (value: number) => void;
  onToggleMute: () => void;
  onToggleSolo: () => void;
  onRemove?: () => void;
}

export function LayerRow({
  layer,
  sound,
  isPlaying,
  onVolumeChange,
  onVolumeCommit,
  onToggleMute,
  onToggleSolo,
  onRemove,
}: LayerRowProps) {
  const name = sound?.name ?? 'Missing sound';
  const audible = layer.enabled && !layer.mute;

  return (
    <View style={styles.row}>
      <View style={styles.top}>
        <View style={{ flex: 1 }}>
          <Text style={[type.bodyStrong, { color: sound ? color.textPrimary : color.textTertiary }]} numberOfLines={1}>
            {name}
          </Text>
          {sound ? (
            <Text style={[type.caption, { color: color.textTertiary, marginTop: 1 }]} numberOfLines={1}>
              {sound.category}
              {sound.keyRoot ? ` · ${sound.keyRoot} ${sound.keyMode}` : ''}
            </Text>
          ) : null}
        </View>
        <LevelMeter active={isPlaying && audible} level={layer.volume} barCount={4} height={20} />
        <View style={styles.actions}>
          <IconButton
            name="volume"
            accessibilityLabel={layer.solo ? 'Unsolo layer' : 'Solo layer'}
            onPress={onToggleSolo}
            active={layer.solo}
            size={16}
          />
          <IconButton
            name="mute"
            accessibilityLabel={layer.mute ? 'Unmute layer' : 'Mute layer'}
            onPress={onToggleMute}
            active={layer.mute}
            size={16}
          />
          {onRemove ? <IconButton name="trash" accessibilityLabel={`Remove ${name}`} onPress={onRemove} size={16} /> : null}
        </View>
      </View>
      <View style={styles.sliderRow}>
        <Slider
          value={layer.volume}
          onChange={onVolumeChange}
          onSlidingComplete={onVolumeCommit}
          accessibilityLabel={`${name} volume`}
          formatValue={(v) => `${Math.round(v * 100)}%`}
          height={32}
          disabled={!layer.enabled}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: spacing.sm, gap: spacing.xs },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  actions: { flexDirection: 'row', gap: 2 },
  sliderRow: {},
});
