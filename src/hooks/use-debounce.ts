"use client";

import { useEffect, useState } from "react";
import { APP_CONFIG } from "@/constants";

/**
 * Delays updating a value until the specified pause duration has elapsed.
 */
export function useDebounce<T>(
  value: T,
  delayMs: number = APP_CONFIG.searchDebounceMs,
): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}
