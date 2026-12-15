import { useEffect, useState } from 'react';
import { readStorage, writeStorage } from '../utils/storage';

export function useLocalStorageState(key, initialValue) {
  const [value, setValue] = useState(() => {
    const raw = readStorage(key);
    if (raw === null) return initialValue;

    try {
      return JSON.parse(raw);
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    writeStorage(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}
