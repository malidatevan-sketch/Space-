import React, { useCallback, useRef, useState } from 'react';
import { AccessibilityActionEvent, LayoutChangeEvent, PanResponder, StyleSheet, View } from 'react-native';
import { color, radius } from '../theme/tokens';

interface SliderProps {
  value: number; // 0..1
  onChange: (value: number) => void;
  onSlidingStart?: () => void;
  onSlidingComplete?: (value: number) => void;
  accessibilityLabel: string;
  formatValue?: (value: number) => string;
  trackColor?: string;
  fillColor?: string;
  height?: number;
  step?: number;
  disabled?: boolean;
}

/**
 * A touch-optimized horizontal fader. Built without a third-party slider
 * dependency so track/thumb visuals match Space's design system exactly.
 */
export function Slider({
  value,
  onChange,
  onSlidingStart,
  onSlidingComplete,
  accessibilityLabel,
  formatValue,
  trackColor = color.surfaceRaised,
  fillColor = color.accent,
  height = 44,
  step = 0.01,
  disabled,
}: SliderProps) {
  const [width, setWidth] = useState(0);
  const widthRef = useRef(0);
  const valueRef = useRef(value);
  valueRef.current = value;

  const handleLayout = useCallback((e: LayoutChangeEvent) => {
    widthRef.current = e.nativeEvent.layout.width;
    setWidth(e.nativeEvent.layout.width);
  }, []);

  const clamp = (v: number) => Math.max(0, Math.min(1, v));

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !disabled,
      onMoveShouldSetPanResponder: () => !disabled,
      onPanResponderGrant: (e) => {
        onSlidingStart?.();
        const x = e.nativeEvent.locationX;
        const next = clamp(x / Math.max(1, widthRef.current));
        onChange(next);
      },
      onPanResponderMove: (e) => {
        const x = e.nativeEvent.locationX;
        const next = clamp(x / Math.max(1, widthRef.current));
        onChange(next);
      },
      onPanResponderRelease: () => {
        onSlidingComplete?.(valueRef.current);
      },
      onPanResponderTerminate: () => {
        onSlidingComplete?.(valueRef.current);
      },
    }),
  ).current;

  const handleAccessibilityAction = (event: AccessibilityActionEvent) => {
    if (disabled) return;
    if (event.nativeEvent.actionName === 'increment') {
      const next = clamp(valueRef.current + step * 5);
      onChange(next);
      onSlidingComplete?.(next);
    } else if (event.nativeEvent.actionName === 'decrement') {
      const next = clamp(valueRef.current - step * 5);
      onChange(next);
      onSlidingComplete?.(next);
    }
  };

  const percent = Math.round(clamp(value) * 100);

  return (
    <View
      onLayout={handleLayout}
      style={[styles.track, { height, backgroundColor: trackColor, opacity: disabled ? 0.4 : 1 }]}
      {...panResponder.panHandlers}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: percent, text: formatValue ? formatValue(value) : `${percent}%` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={handleAccessibilityAction}
    >
      <View style={[styles.fill, { width: `${percent}%`, backgroundColor: fillColor, height }]} />
      <View style={[styles.thumb, { left: `${percent}%`, borderColor: fillColor }]} pointerEvents="none" />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    borderRadius: radius.pill,
    justifyContent: 'center',
    overflow: 'visible',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
    borderRadius: radius.pill,
  },
  thumb: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: color.textPrimary,
    borderWidth: 2,
    marginLeft: -10,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
});
