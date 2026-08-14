import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { color, radius } from '../theme/tokens';
import { usePreferencesStore } from '../state/usePreferencesStore';

interface LevelMeterProps {
  active: boolean;
  level: number; // 0..1, target loudness (drives amplitude of the pulse, not a real analyzer)
  barCount?: number;
  height?: number;
  tintColor?: string;
}

/**
 * A synthesized "is alive" indicator, not a real-time spectrum analyzer.
 * Bars gently animate around the layer's current level while active.
 */
export function LevelMeter({ active, level, barCount = 5, height = 28, tintColor = color.accent }: LevelMeterProps) {
  const reducedMotion = usePreferencesStore((s) => s.preferences.reducedMotion);
  const anims = useRef(Array.from({ length: barCount }, () => new Animated.Value(0.25))).current;

  useEffect(() => {
    const loops = anims.map((anim, i) => {
      if (!active || reducedMotion) {
        Animated.timing(anim, { toValue: active ? Math.max(0.2, level) : 0.08, duration: 240, useNativeDriver: false }).start();
        return null;
      }
      const base = Math.max(0.18, Math.min(1, level));
      const seqDuration = 420 + i * 90;
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(anim, { toValue: base, duration: seqDuration, useNativeDriver: false }),
          Animated.timing(anim, { toValue: base * 0.35 + 0.1, duration: seqDuration, useNativeDriver: false }),
        ]),
      );
      loop.start();
      return loop;
    });
    return () => loops.forEach((l) => l?.stop());
  }, [active, level, reducedMotion, anims]);

  return (
    <View style={[styles.row, { height }]} accessibilityElementsHidden importantForAccessibility="no">
      {anims.map((anim, i) => (
        <Animated.View
          key={i}
          style={[
            styles.bar,
            {
              backgroundColor: tintColor,
              height: anim.interpolate({ inputRange: [0, 1], outputRange: [3, height] }),
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  bar: { width: 3, borderRadius: radius.sm, opacity: 0.9 },
});
