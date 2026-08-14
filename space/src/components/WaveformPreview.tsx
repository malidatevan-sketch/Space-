import React from 'react';
import { StyleSheet, View } from 'react-native';
import { color, radius } from '../theme/tokens';

interface WaveformPreviewProps {
  waveform: number[] | null;
  progress?: number; // 0..1
  height?: number;
  tintColor?: string;
  dimColor?: string;
}

/** Renders precomputed amplitude buckets as a lightweight static waveform with an optional playhead. */
export function WaveformPreview({
  waveform,
  progress,
  height = 40,
  tintColor = color.accent,
  dimColor = color.borderSubtle,
}: WaveformPreviewProps) {
  const bars = waveform && waveform.length > 0 ? waveform : Array.from({ length: 32 }, () => 0.15);
  return (
    <View style={[styles.row, { height }]} accessibilityElementsHidden importantForAccessibility="no">
      {bars.map((amp, i) => {
        const played = progress != null && i / bars.length <= progress;
        return (
          <View
            key={i}
            style={[
              styles.bar,
              {
                height: Math.max(3, amp * height),
                backgroundColor: played ? tintColor : dimColor,
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  bar: { flex: 1, borderRadius: radius.sm, minWidth: 2 },
});
