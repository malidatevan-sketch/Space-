import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import { color, radius, spacing, type } from '../src/theme/tokens';
import { useLibraryStore } from '../src/state/useLibraryStore';
import { useToastStore } from '../src/state/useToastStore';
import { usePreviewStore } from '../src/state/usePreviewStore';
import { probeAudioDuration } from '../src/audio/probeAudio';
import { generateId } from '../src/utils/id';
import { IconButton } from '../src/components/IconButton';
import { Button } from '../src/components/Button';
import { Chip } from '../src/components/Chip';
import { Toggle } from '../src/components/Toggle';
import { KeyPicker } from '../src/components/KeyPicker';
import { ErrorBanner } from '../src/components/ErrorBanner';
import { EmptyState } from '../src/components/EmptyState';
import { CATEGORIES, MOODS, type Category, type Mood } from '../src/utils/taxonomy';
import type { KeyMode, KeyRoot } from '../src/utils/taxonomy';
import type { Sound } from '../src/types/models';

const ACCEPTED_TYPES = ['audio/*'];

interface DraftFile {
  uri: string;
  name: string;
  duration: number | null;
  warning: string | null;
}

export default function ImportScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const addImportedSound = useLibraryStore((s) => s.addImportedSound);
  const showToast = useToastStore((s) => s.show);
  const previewingId = usePreviewStore((s) => s.playingId);
  const preview = usePreviewStore((s) => s.play);

  const [draft, setDraft] = useState<DraftFile | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('Ambient');
  const [moods, setMoods] = useState<Mood[]>([]);
  const [keyRoot, setKeyRoot] = useState<KeyRoot | null>(null);
  const [keyMode, setKeyMode] = useState<KeyMode | null>(null);
  const [loopable, setLoopable] = useState(true);
  const [pickError, setPickError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handlePick = async () => {
    setPickError(null);
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: ACCEPTED_TYPES, copyToCacheDirectory: true });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];

      const importsDir = new Directory(Paths.document, 'imported-audio');
      if (!importsDir.exists) importsDir.create({ intermediates: true, idempotent: true });

      const safeName = `${Date.now()}_${asset.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const destination = new File(importsDir, safeName);
      const source = new File(asset.uri);
      await source.copy(destination, { overwrite: true });

      const duration = await probeAudioDuration(destination.uri);
      const warning = duration == null ? 'Space could not analyze this file automatically, but you can still use it.' : null;

      setDraft({ uri: destination.uri, name: asset.name, duration, warning });
      setName(asset.name.replace(/\.[^/.]+$/, ''));
    } catch (err) {
      setPickError('Unsupported file format. Space supports common audio formats such as MP3, WAV, M4A and AAC.');
    }
  };

  const handleSave = async () => {
    if (!draft || !name.trim()) return;
    setSaving(true);
    const now = Date.now();
    const sound: Sound = {
      id: generateId('sound'),
      name: name.trim(),
      file: { kind: 'imported', uri: draft.uri },
      duration: draft.duration,
      category,
      moods,
      keyRoot,
      keyMode,
      bpm: null,
      loopable,
      favorite: false,
      source: 'import',
      waveform: null,
      analysisWarning: draft.warning,
      createdAt: now,
      updatedAt: now,
    };
    await addImportedSound(sound);
    setSaving(false);
    showToast({ tone: 'info', title: 'Sound imported', message: `${sound.name} was added to your library.` });
    router.back();
  };

  const toggleMood = (m: Mood) => {
    setMoods((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <IconButton name="chevron-left" accessibilityLabel="Close" onPress={() => router.back()} />
        <Text style={[type.overline, { color: color.textTertiary }]}>IMPORT AUDIO</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.huge }}>
        {pickError ? (
          <View style={{ marginBottom: spacing.md }}>
            <ErrorBanner title="Import failed" message={pickError} />
          </View>
        ) : null}

        {!draft ? (
          <EmptyState
            icon="import"
            title="Bring your own sound"
            message="Import an audio file from your device. Space supports MP3, WAV, M4A and AAC."
            actionLabel="Choose a file"
            onAction={handlePick}
          />
        ) : (
          <>
            <View style={styles.previewRow}>
              <IconButton
                name={previewingId === draft.uri ? 'stop' : 'play'}
                accessibilityLabel="Preview imported audio"
                onPress={() =>
                  preview({
                    id: draft.uri,
                    file: { kind: 'imported', uri: draft.uri },
                  } as Sound)
                }
                variant="filled"
              />
              <View style={{ flex: 1 }}>
                <Text style={[type.bodyStrong, { color: color.textPrimary }]} numberOfLines={1}>
                  {draft.name}
                </Text>
                <Text style={[type.caption, { color: color.textTertiary }]}>
                  {draft.duration ? `${Math.round(draft.duration)}s` : 'Duration unknown'}
                </Text>
              </View>
              <Button label="Replace" size="sm" variant="ghost" onPress={handlePick} />
            </View>

            {draft.warning ? (
              <View style={{ marginTop: spacing.md }}>
                <ErrorBanner title="Analysis incomplete" message={draft.warning} />
              </View>
            ) : null}

            <Text style={[type.overline, styles.label]}>NAME</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              style={styles.input}
              placeholder="Sound name"
              placeholderTextColor={color.textTertiary}
              accessibilityLabel="Sound name"
            />

            <Text style={[type.overline, styles.label]}>CATEGORY</Text>
            <View style={styles.chipRow}>
              {CATEGORIES.map((c) => (
                <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />
              ))}
            </View>

            <Text style={[type.overline, styles.label]}>MOOD</Text>
            <View style={styles.chipRow}>
              {MOODS.map((m) => (
                <Chip key={m} label={m} selected={moods.includes(m)} onPress={() => toggleMood(m)} />
              ))}
            </View>

            <Text style={[type.overline, styles.label]}>KEY (OPTIONAL)</Text>
            <KeyPicker keyRoot={keyRoot} keyMode={keyMode} onChange={(r, m) => { setKeyRoot(r); setKeyMode(m); }} />

            <View style={styles.loopRow}>
              <View>
                <Text style={[type.body, { color: color.textPrimary }]}>Loopable</Text>
                <Text style={[type.caption, { color: color.textTertiary }]}>Play continuously while active</Text>
              </View>
              <Toggle value={loopable} onChange={setLoopable} accessibilityLabel="Loopable" />
            </View>

            <Button
              label="Save to Library"
              onPress={handleSave}
              variant="primary"
              size="lg"
              fullWidth
              loading={saving}
              disabled={!name.trim()}
            />
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: color.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: color.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: color.borderSubtle,
    padding: spacing.sm,
  },
  label: { color: color.textTertiary, marginTop: spacing.lg, marginBottom: spacing.sm },
  input: {
    backgroundColor: color.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color.border,
    color: color.textPrimary,
    paddingHorizontal: spacing.md,
    height: 44,
    fontSize: 16,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  loopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
});
