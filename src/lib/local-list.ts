"use client";

/**
 * Tiny localStorage-backed list store with cross-component sync.
 *
 * Backs the favorites watchlist and the compare tray. State is broadcast
 * through a window event so every mounted consumer updates instantly, and a
 * `storage` listener keeps multiple tabs in sync.
 */
import { useCallback, useEffect, useState } from "react";

function read(key: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === "string")
      : [];
  } catch {
    return [];
  }
}

function write(key: string, value: string[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode — list simply won't persist */
  }
}

export interface LocalList {
  /** Current slugs (empty until mounted — safe for SSR/hydration). */
  items: string[];
  /** True once the initial value has been read from localStorage. */
  ready: boolean;
  has: (slug: string) => boolean;
  toggle: (slug: string) => void;
  add: (slug: string) => void;
  remove: (slug: string) => void;
  clear: () => void;
}

export function useLocalList(key: string, max = 500): LocalList {
  const [items, setItems] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setItems(read(key));
    setReady(true);
    const sync = () => setItems(read(key));
    window.addEventListener("storage", sync);
    window.addEventListener(`local-list:${key}`, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(`local-list:${key}`, sync);
    };
  }, [key]);

  const mutate = useCallback(
    (next: string[]) => {
      write(key, next);
      setItems(next);
      window.dispatchEvent(new Event(`local-list:${key}`));
    },
    [key],
  );

  const has = useCallback((slug: string) => items.includes(slug), [items]);

  const toggle = useCallback(
    (slug: string) => {
      const current = read(key);
      const next = current.includes(slug)
        ? current.filter((value) => value !== slug)
        : [...current, slug].slice(-max);
      mutate(next);
    },
    [key, max, mutate],
  );

  const add = useCallback(
    (slug: string) => {
      const current = read(key);
      if (current.includes(slug)) return;
      mutate([...current, slug].slice(-max));
    },
    [key, max, mutate],
  );

  const remove = useCallback(
    (slug: string) => mutate(read(key).filter((value) => value !== slug)),
    [key, mutate],
  );

  const clear = useCallback(() => mutate([]), [mutate]);

  return { items, ready, has, toggle, add, remove, clear };
}
