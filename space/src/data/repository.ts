import AsyncStorage from '@react-native-async-storage/async-storage';

const NAMESPACE = 'space';

export type StorageAvailability = 'available' | 'unavailable';

/**
 * Thin persistence layer. Isolated behind a small API so the storage
 * backend (today: AsyncStorage) can be swapped for SQLite or cloud sync
 * later without touching the state layer.
 */
export async function loadJSON<T>(key: string): Promise<{ data: T | null; corrupted: boolean; availability: StorageAvailability }> {
  try {
    const raw = await AsyncStorage.getItem(`${NAMESPACE}.${key}`);
    if (raw == null) return { data: null, corrupted: false, availability: 'available' };
    try {
      return { data: JSON.parse(raw) as T, corrupted: false, availability: 'available' };
    } catch {
      return { data: null, corrupted: true, availability: 'available' };
    }
  } catch {
    return { data: null, corrupted: false, availability: 'unavailable' };
  }
}

export async function saveJSON<T>(key: string, value: T): Promise<StorageAvailability> {
  try {
    await AsyncStorage.setItem(`${NAMESPACE}.${key}`, JSON.stringify(value));
    return 'available';
  } catch {
    return 'unavailable';
  }
}
