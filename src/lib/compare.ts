"use client";

import { useLocalList } from "@/lib/local-list";

/** localStorage key for the brands queued up in the compare tray. */
export const COMPARE_KEY = "brandsearch:compare";

/** Maximum number of brands that can be compared side by side. */
export const COMPARE_MAX = 3;

/** Brands queued for side-by-side comparison (FIFO, max 3). */
export function useCompare() {
  return useLocalList(COMPARE_KEY, COMPARE_MAX);
}
