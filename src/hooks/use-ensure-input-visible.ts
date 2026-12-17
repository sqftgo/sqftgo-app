import { useCallback, useRef, type RefObject } from "react";
import {
  Platform,
  View,
  type FocusEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollView,
} from "react-native";

/** Breathing room so the focused field isn't flush against the IME. */
const EXTRA_GAP = 48;

type Measurable = {
  measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => void;
};

/**
 * Keeps the focused TextInput visible above the software keyboard inside a ScrollView.
 * Pair with KeyboardAvoidingView behavior="padding" (required on edge-to-edge Android).
 *
 * With KAV padding, the ScrollView's window height already excludes the keyboard, so we
 * only leave EXTRA_GAP — do not subtract Keyboard.metrics() again.
 */
export function useEnsureInputVisible(scrollRef: RefObject<ScrollView | null>) {
  const scrollYRef = useRef(0);

  const onScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollYRef.current = e.nativeEvent.contentOffset.y;
  }, []);

  const ensureVisible = useCallback(
    (e: FocusEvent) => {
      const target = e.target as unknown as Measurable | null;
      if (!target || typeof target.measureInWindow !== "function") return;

      // Wait for KAV padding / IME inset to settle before measuring.
      const delay = Platform.OS === "ios" ? 320 : 250;
      setTimeout(() => {
        const scroll = scrollRef.current as (ScrollView & View) | null;
        if (!scroll || typeof scroll.measureInWindow !== "function") return;

        target.measureInWindow((_x, y, _w, height) => {
          scroll.measureInWindow((_sx: number, scrollY: number, _sw: number, scrollH: number) => {
            const visibleTop = scrollY + EXTRA_GAP;
            const visibleBottom = scrollY + scrollH - EXTRA_GAP;
            const fieldTop = y;
            const fieldBottom = y + height;

            if (fieldBottom > visibleBottom) {
              scroll.scrollTo({
                y: scrollYRef.current + (fieldBottom - visibleBottom),
                animated: true,
              });
            } else if (fieldTop < visibleTop) {
              scroll.scrollTo({
                y: Math.max(0, scrollYRef.current - (visibleTop - fieldTop)),
                animated: true,
              });
            }
          });
        });
      }, delay);
    },
    [scrollRef],
  );

  return { ensureVisible, onScroll, scrollEventThrottle: 16 as const };
}
