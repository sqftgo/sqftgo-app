import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "shortlist_property_ids";

type ShortlistContextValue = {
  shortlistIds: string[];
  isShortlisted: (propertyId: string) => boolean;
  toggleShortlist: (propertyId: string) => void;
  removeFromShortlist: (propertyId: string) => void;
  clearShortlist: () => void;
};

const ShortlistContext = createContext<ShortlistContextValue | null>(null);

export function ShortlistProvider({ children }: { children: React.ReactNode }) {
  const [shortlistIds, setShortlistIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (cancelled || !raw) return;
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setShortlistIds(parsed.filter((id): id is string => typeof id === "string"));
          }
        } catch {
          /* ignore corrupt cache */
        }
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(shortlistIds)).catch(() => {});
  }, [shortlistIds, ready]);

  const isShortlisted = useCallback(
    (propertyId: string) => shortlistIds.includes(propertyId),
    [shortlistIds],
  );

  const toggleShortlist = useCallback((propertyId: string) => {
    setShortlistIds((prev) =>
      prev.includes(propertyId) ? prev.filter((id) => id !== propertyId) : [propertyId, ...prev],
    );
  }, []);

  const removeFromShortlist = useCallback((propertyId: string) => {
    setShortlistIds((prev) => prev.filter((id) => id !== propertyId));
  }, []);

  const clearShortlist = useCallback(() => setShortlistIds([]), []);

  const value = useMemo(
    () => ({
      shortlistIds,
      isShortlisted,
      toggleShortlist,
      removeFromShortlist,
      clearShortlist,
    }),
    [shortlistIds, isShortlisted, toggleShortlist, removeFromShortlist, clearShortlist],
  );

  return <ShortlistContext.Provider value={value}>{children}</ShortlistContext.Provider>;
}

export function useShortlist() {
  const ctx = useContext(ShortlistContext);
  if (!ctx) throw new Error("useShortlist must be used within a ShortlistProvider");
  return ctx;
}
