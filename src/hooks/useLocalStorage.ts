import { useCallback, useEffect, useState } from 'react';

/**
 * Generic React state hook backed by window.localStorage with custom loader/saver support.
 */
export function useLocalStorage<T>(
  key: string,
  initializer: () => T,
  serializer: (val: T) => string = JSON.stringify
): [T, React.Dispatch<React.SetStateAction<T>>, (next: T) => void] {
  const [value, setValue] = useState<T>(() => initializer());

  useEffect(() => {
    try {
      window.localStorage.setItem(key, serializer(value));
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }, [key, value, serializer]);

  const replace = useCallback(
    (next: T) => {
      setValue(next);
      try {
        window.localStorage.setItem(key, serializer(next));
      } catch {
        // ignore
      }
    },
    [key, serializer]
  );

  return [value, setValue, replace];
}
