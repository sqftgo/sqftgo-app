import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text } from "react-native";

import { SelectField } from "@/components/ds/SelectField";
import { Check } from "@/components/ui/icons";
import { ModalSheet, ModalSheetHeader } from "@/components/ui/modal-sheet";
import { colors, spacing, type } from "@/theme/tokens";

/** Figma Field/Dropdown — a select field that opens a sheet of options. */
export function OptionSelect<T extends string>({
  label,
  value,
  options,
  onChange,
  placeholder = "Select",
  required,
  error,
  hint,
  sheetTitle,
  labelFor = (o: T) => o,
}: {
  label?: string;
  value: T | null | undefined;
  options: readonly T[];
  onChange: (value: T) => void;
  placeholder?: string;
  required?: boolean;
  error?: string | null;
  hint?: string;
  sheetTitle?: string;
  /** Display text for an option (defaults to the value). */
  labelFor?: (value: T) => string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <SelectField
        label={label}
        value={value ? labelFor(value) : null}
        placeholder={placeholder}
        required={required}
        error={error}
        hint={hint}
        onPress={() => setOpen(true)}
      />
      <ModalSheet visible={open} onClose={() => setOpen(false)} maxHeight="70%">
        <ModalSheetHeader title={sheetTitle ?? label ?? placeholder} onClose={() => setOpen(false)} />
        <ScrollView contentContainerStyle={styles.list}>
          {options.map((o) => {
            const selected = o === value;
            return (
              <Pressable
                key={o}
                onPress={() => {
                  onChange(o);
                  setOpen(false);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surfaceSubtle }]}
              >
                <Text style={[styles.text, selected && styles.selected]}>{labelFor(o)}</Text>
                {selected ? <Check size={20} color={colors.accent} /> : null}
              </Pressable>
            );
          })}
        </ScrollView>
      </ModalSheet>
    </>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  row: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  text: { ...type.body, color: colors.ink },
  selected: { color: colors.accent, fontWeight: "600" },
});
