import React from "react";
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from "react-native";

import { Search, X } from "@/components/ui/icons";
import { colors, radius, spacing, type } from "@/theme/tokens";

/** Figma search row — icon + input + optional clear. */
export function SearchField({
  value,
  onChangeText,
  placeholder = "Search...",
  onClear,
  ...rest
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onClear?: () => void;
} & Omit<TextInputProps, "value" | "onChangeText" | "style">) {
  return (
    <View style={styles.wrap}>
      <View style={styles.icon}>
        <Search size={20} color={colors.inkMuted} />
      </View>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.placeholder}
        style={styles.input}
        returnKeyType="search"
        clearButtonMode="never"
        {...rest}
      />
      {value.length > 0 ? (
        <Pressable
          onPress={() => {
            onChangeText("");
            onClear?.();
          }}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
        >
          <X size={18} color={colors.inkMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  icon: { flexShrink: 0 },
  input: {
    flex: 1,
    minWidth: 0,
    ...type.body,
    color: colors.ink,
    paddingVertical: spacing.sm,
  },
});
