import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { color, radius, spacing, type } from '../theme/tokens';
import { IconButton } from './IconButton';
import { formatKey } from '../utils/taxonomy';
import type { Scene } from '../types/models';

interface SetlistItemRowProps {
  position: number;
  label: string;
  scene: Scene | undefined;
  isCurrent: boolean;
  isNext: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onLaunch: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRename: () => void;
  onRemove: () => void;
}

export function SetlistItemRow({
  position,
  label,
  scene,
  isCurrent,
  isNext,
  canMoveUp,
  canMoveDown,
  onLaunch,
  onMoveUp,
  onMoveDown,
  onRename,
  onRemove,
}: SetlistItemRowProps) {
  return (
    <View style={[styles.row, isCurrent && styles.rowCurrent]}>
      <Pressable onPress={onLaunch} style={styles.main} accessibilityRole="button" accessibilityLabel={`Launch ${label}`}>
        <View style={[styles.badge, isCurrent && styles.badgeCurrent]}>
          <Text style={[type.numeric, { color: isCurrent ? color.textOnAccent : color.textSecondary }]}>{position}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.titleRow}>
            <Text style={[type.bodyStrong, { color: color.textPrimary }]} numberOfLines={1}>
              {label}
            </Text>
            {isCurrent ? <View style={styles.liveDot} /> : null}
            {isNext ? (
              <Text style={[type.caption, { color: color.accent }]}>NEXT</Text>
            ) : null}
          </View>
          <Text style={[type.caption, { color: color.textTertiary, marginTop: 1 }]} numberOfLines={1}>
            {scene ? `${formatKey(scene.keyRoot, scene.keyMode)} · ${scene.layers.length} layers` : 'Scene missing'}
          </Text>
        </View>
      </Pressable>
      <View style={styles.actions}>
        <IconButton name="chevron-up" accessibilityLabel="Move up" onPress={onMoveUp} disabled={!canMoveUp} size={16} />
        <IconButton name="chevron-down" accessibilityLabel="Move down" onPress={onMoveDown} disabled={!canMoveDown} size={16} />
        <IconButton name="edit" accessibilityLabel="Rename item" onPress={onRename} size={16} />
        <IconButton name="trash" accessibilityLabel="Remove from setlist" onPress={onRemove} size={16} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: color.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: color.borderSubtle,
    padding: spacing.sm,
  },
  rowCurrent: { borderColor: color.accent },
  main: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  badge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: color.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeCurrent: { backgroundColor: color.accent },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: color.accent },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 2, marginTop: spacing.xs },
});
