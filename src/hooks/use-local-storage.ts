"use client";

import { useCallback, useSyncExternalStore } from "react";

const LOCAL_STORAGE_EVENT = "qb-local-storage-change";

/**
 * Reads and persists JSON-serializable state in window.localStorage safely across SSR.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
): readonly [T, (value: T | ((prev: T) => T)) => void] {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (typeof window === "undefined") {
        return () => {};
      }

      const handleStorage = (event: StorageEvent | Event) => {
        if (event instanceof StorageEvent && event.key && event.key !== key) {
          return;
        }
        onStoreChange();
      };

      window.addEventListener("storage", handleStorage);
      window.addEventListener(LOCAL_STORAGE_EVENT, handleStorage);
      return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener(LOCAL_STORAGE_EVENT, handleStorage);
      };
    },
    [key],
  );

  const getRawSnapshot = useCallback(() => {
    if (typeof window === "undefined") {
      return null;
    }
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }, [key]);

  const rawValue = useSyncExternalStore(
    subscribe,
    getRawSnapshot,
    () => null,
  );

  let value = initialValue;
  if (rawValue !== null) {
    try {
      value = JSON.parse(rawValue) as T;
    } catch {
      value = initialValue;
    }
  }

  const setValue = useCallback(
    (nextValue: T | ((prev: T) => T)) => {
      if (typeof window === "undefined") return;

      let current = initialValue;
      try {
        const stored = window.localStorage.getItem(key);
        if (stored !== null) {
          current = JSON.parse(stored) as T;
        }
      } catch {
        current = initialValue;
      }

      const resolved =
        typeof nextValue === "function"
          ? (nextValue as (prev: T) => T)(current)
          : nextValue;

      try {
        window.localStorage.setItem(key, JSON.stringify(resolved));
        window.dispatchEvent(new Event(LOCAL_STORAGE_EVENT));
      } catch {
        // Ignore storage quota or private browsing errors gracefully.
      }
    },
    [initialValue, key],
  );

  return [value, setValue] as const;
}
