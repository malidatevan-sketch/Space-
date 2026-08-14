import { useEffect, useRef, useState } from 'react';
import { useLibraryStore } from '../state/useLibraryStore';
import { useScenesStore } from '../state/useScenesStore';
import { useSetlistStore } from '../state/useSetlistStore';
import { usePreferencesStore } from '../state/usePreferencesStore';
import { usePerformanceStore } from '../state/usePerformanceStore';
import { useToastStore } from '../state/useToastStore';

/** Loads all persisted state once at app start and wires cross-store error surfacing. */
export function useAppBootstrap() {
  const [ready, setReady] = useState(false);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    (async () => {
      const showToast = useToastStore.getState().show;
      await Promise.all([useLibraryStore.getState().load(), usePreferencesStore.getState().load()]);
      await useScenesStore.getState().load();
      await useSetlistStore.getState().load(useScenesStore.getState().scenes);

      const libraryWarning = useLibraryStore.getState().loadWarning;
      const scenesWarning = useScenesStore.getState().loadWarning;
      if (libraryWarning) showToast({ tone: 'warning', title: 'Library reset', message: libraryWarning });
      if (scenesWarning) showToast({ tone: 'warning', title: 'Scenes reset', message: scenesWarning });

      const anyStorageUnavailable =
        useLibraryStore.getState().storageUnavailable ||
        useScenesStore.getState().storageUnavailable ||
        useSetlistStore.getState().storageUnavailable ||
        usePreferencesStore.getState().storageUnavailable;
      if (anyStorageUnavailable) {
        showToast({
          tone: 'error',
          title: 'Storage unavailable',
          message: 'Space could not access local storage. Changes made this session may not be saved.',
        });
      }

      usePerformanceStore.getState().init();
      setReady(true);
    })();
  }, []);

  return ready;
}
