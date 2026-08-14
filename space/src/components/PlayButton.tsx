import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { color, layout, type } from '../theme/tokens';
import { Icon } from './Icon';
import type { PerformanceStatus } from '../types/models';
import { usePreferencesStore } from '../state/usePreferencesStore';

interface PlayButtonProps {
  status: PerformanceStatus;
  onPress: () => void;
  disabled?: boolean;
}

const LABEL: Record<PerformanceStatus, string> = {
  idle: 'PLAY',
  'fading-in': 'FADING IN',
  playing: 'PLAYING',
  crossfading: 'CROSSFADING',
  'fading-out': 'FADING OUT',
};

export function PlayButton({ status, onPress, disabled }: PlayButtonProps) {
  const reducedMotion = usePreferencesStore((s) => s.preferences.reducedMotion);
  const pulse = useRef(new Animated.Value(1)).current;
  const isBusy = status === 'fading-in' || status === 'fading-out' || status === 'crossfading';
  const isPlayingLike = status === 'playing' || isBusy;

  useEffect(() => {
    if (reducedMotion || !isPlayingLike) {
      pulse.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.035, duration: 1400, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 1400, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [isPlayingLike, reducedMotion, pulse]);

  const handlePress = () => {
    const prefs = usePreferencesStore.getState().preferences;
    if (prefs.hapticsEnabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || isBusy}
      accessibilityRole="button"
      accessibilityLabel={LABEL[status]}
      accessibilityHint={status === 'idle' ? 'Starts the selected atmosphere' : status === 'playing' ? 'Stops with a smooth fade' : undefined}
      accessibilityState={{ disabled: disabled || isBusy, busy: isBusy }}
      style={styles.wrap}
    >
      <Animated.View
        style={[
          styles.circle,
          isPlayingLike ? styles.circleActive : styles.circleIdle,
          { transform: [{ scale: pulse }] },
          (disabled || isBusy) && !isPlayingLike && styles.circleDisabled,
        ]}
      >
        <Icon
          name={status === 'idle' ? 'play' : isBusy ? 'clock' : 'stop'}
          size={34}
          color={isPlayingLike ? color.textOnAccent : color.textPrimary}
        />
        <Text
          style={[
            type.overline,
            styles.label,
            { color: isPlayingLike ? color.textOnAccent : color.textSecondary },
          ]}
        >
          {LABEL[status]}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  circle: {
    width: layout.playButtonSize,
    height: layout.playButtonSize,
    borderRadius: layout.playButtonSize / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  circleIdle: { backgroundColor: color.surface, borderColor: color.border },
  circleActive: { backgroundColor: color.accent, borderColor: color.accent },
  circleDisabled: { opacity: 0.5 },
  label: { marginTop: 8 },
});
