import React, { createContext, useContext } from "react";
import type { FocusEvent } from "react-native";

type FocusHandler = (e: FocusEvent) => void;

const KeyboardScrollContext = createContext<FocusHandler | null>(null);

export function KeyboardScrollProvider({
  ensureVisible,
  children,
}: {
  ensureVisible: FocusHandler;
  children: React.ReactNode;
}) {
  return (
    <KeyboardScrollContext.Provider value={ensureVisible}>{children}</KeyboardScrollContext.Provider>
  );
}

/** Optional: TextField uses this to scroll itself into view when focused. */
export function useKeyboardScrollOnFocus(): FocusHandler | null {
  return useContext(KeyboardScrollContext);
}
