import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { color, spacing, type } from '../../src/theme/tokens';
import { usePreferencesStore } from '../../src/state/usePreferencesStore';
import { useLibraryStore } from '../../src/state/useLibraryStore';
import { useScenesStore } from '../../src/state/useScenesStore';
import { useSetlistStore } from '../../src/state/useSetlistStore';
import { useToastStore } from '../../src/state/useToastStore';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Panel } from '../../src/components/Panel';
import { Toggle } from '../../src/components/Toggle';
import { Stepper } from '../../src/components/Stepper';
import { Button } from '../../src/components/Button';
import { ConfirmDialog } from '../../src/components/ConfirmDialog';
import { Icon } from '../../src/components/Icon';

function Row({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1, marginRight: spacing.md }}>
        <Text style={[type.body, { color: color.textPrimary }]}>{title}</Text>
        {description ? <Text style={[type.caption, { color: color.textTertiary, marginTop: 2 }]}>{description}</Text> : null}
      </View>
      {children}
    </View>
  );
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const preferences = usePreferencesStore((s) => s.preferences);
  const update = usePreferencesStore((s) => s.update);

  const sounds = useLibraryStore((s) => s.sounds);
  const scenes = useScenesStore((s) => s.scenes);
  const setlists = useSetlistStore((s) => s.setlists);
  const showToast = useToastStore((s) => s.show);

  const [resetOpen, setResetOpen] = useState(false);

  const importedCount = sounds.filter((s) => s.source === 'import').length;

  const handleReset = async () => {
    await AsyncStorage.removeMany([
      'space.library.sounds.v1',
      'space.library.recents.v1',
      'space.scenes.v1',
      'space.setlists.v1',
      'space.preferences.v1',
    ]);
    setResetOpen(false);
    showToast({ tone: 'info', title: 'Data reset', message: 'Restart Space to load the default library.' });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScreenHeader title="Settings" subtitle="Preferences and library management" />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.huge }}>
        <Text style={[type.overline, styles.sectionLabel]}>PERFORMANCE</Text>
        <Panel>
          <Row title="Keep screen awake" description="Prevents your device from sleeping while a scene is playing">
            <Toggle
              value={preferences.keepAwakeDuringPerformance}
              onChange={(v) => update({ keepAwakeDuringPerformance: v })}
              accessibilityLabel="Keep screen awake during performance"
            />
          </Row>
          <Row title="Haptic feedback" description="Subtle vibration on key controls">
            <Toggle value={preferences.hapticsEnabled} onChange={(v) => update({ hapticsEnabled: v })} accessibilityLabel="Haptic feedback" />
          </Row>
          <Row title="Reduced motion" description="Minimizes animation throughout Space">
            <Toggle value={preferences.reducedMotion} onChange={(v) => update({ reducedMotion: v })} accessibilityLabel="Reduced motion" />
          </Row>
        </Panel>

        <Text style={[type.overline, styles.sectionLabel]}>DEFAULT TIMING FOR NEW SCENES</Text>
        <Panel>
          <Stepper label="Fade in" value={preferences.defaultFadeIn} onChange={(v) => update({ defaultFadeIn: v })} max={20} />
          <Stepper label="Fade out" value={preferences.defaultFadeOut} onChange={(v) => update({ defaultFadeOut: v })} max={20} />
          <Stepper label="Crossfade" value={preferences.defaultCrossfade} onChange={(v) => update({ defaultCrossfade: v })} max={20} />
        </Panel>

        <Text style={[type.overline, styles.sectionLabel]}>AUDIO OUTPUT</Text>
        <Panel>
          <View style={styles.outputRow}>
            <Icon name="device" size={18} color={color.textSecondary} />
            <Text style={[type.body, { color: color.textSecondary, flex: 1 }]}>
              Space plays through your device's current audio output. Use Control Center or your system's Bluetooth
              settings to switch between speaker, headphones, or wireless output.
            </Text>
          </View>
        </Panel>

        <Text style={[type.overline, styles.sectionLabel]}>LIBRARY</Text>
        <Panel>
          <Row title="Sounds" description={`${sounds.length} total · ${importedCount} imported`}>
            <Button label="Import" icon="import" size="sm" onPress={() => router.push('/import')} />
          </Row>
          <Row title="Scenes" description={`${scenes.length} saved`}>
            <View />
          </Row>
          <Row title="Setlists" description={`${setlists.length} saved`}>
            <View />
          </Row>
        </Panel>

        <Text style={[type.overline, styles.sectionLabel]}>ABOUT</Text>
        <Panel>
          <Text style={[type.body, { color: color.textPrimary }]}>Space</Text>
          <Text style={[type.caption, { color: color.textTertiary, marginTop: 4 }]}>
            Version 1.0.0 · A dedicated instrument for creating and performing atmosphere.
          </Text>
        </Panel>

        <Text style={[type.overline, styles.sectionLabel]}>DANGER ZONE</Text>
        <Panel>
          <Row title="Reset all data" description="Deletes your scenes, setlists, imported sounds and preferences">
            <Button label="Reset" variant="danger" size="sm" onPress={() => setResetOpen(true)} />
          </Row>
        </Panel>
      </ScrollView>

      <ConfirmDialog
        visible={resetOpen}
        title="Reset all data?"
        message="This permanently deletes your scenes, setlists, imported sounds and preferences from this device. This cannot be undone."
        confirmLabel="Reset everything"
        destructive
        onCancel={() => setResetOpen(false)}
        onConfirm={handleReset}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: color.bg },
  sectionLabel: { color: color.textTertiary, marginTop: spacing.lg, marginBottom: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: color.borderSubtle,
  },
  outputRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
});
