"use client";

import { useLocalList } from "@/lib/local-list";

/** localStorage key for the user's favorited brand slugs. */
export const FAVORITES_KEY = "brandsearch:favorites";

/** The user's favorited brands (persisted locally, max 500). */
export function useFavorites() {
  return useLocalList(FAVORITES_KEY);
}
