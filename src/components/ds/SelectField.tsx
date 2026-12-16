import React from "react";
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

import { ChevronDown, type IconComponent } from "@/components/ui/icons";
import { colors, radius, spacing, type } from "@/theme/tokens";

/**
 * Figma 05 · Field/Dropdown. A field-shaped trigger that opens a picker
 * (sheet, modal or native picker) owned by the caller.
 */
export function SelectField({
  label,
  value,
  placeholder = "Select an option",
  onPress,
  icon: Icon,
  required,
  error,
  hint,
  disabled,
  containerStyle,
}: {
  label?: string;
  value?: string | null;
  placeholder?: string;
  onPress: () => void;
  /** Optional leading icon, e.g. MapPin for a city picker. */
  icon?: IconComponent;
  required?: boolean;
  error?: string | null;
  hint?: string;
  disabled?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? (
        <Text style={styles.label}>
          {label}
          {required ? <Text style={styles.required}> *</Text> : null}
        </Text>
      ) : null}
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={`${label ?? placeholder}, ${value || "not selected"}`}
        accessibilityHint={error ?? hint}
        style={({ pressed }) => [
          styles.field,
          error ? styles.fieldError : null,
          pressed && styles.pressed,
          disabled && styles.disabled,
        ]}
      >
        {Icon ? <Icon size={20} color={colors.inkMuted} /> : null}
        <Text style={[styles.value, !value && styles.placeholder]} numberOfLines={1}>
          {value || placeholder}
        </Text>
        <ChevronDown size={20} color={colors.inkMuted} />
      </Pressable>
      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  label: { ...type.labelM, color: colors.inkSecondary },
  required: { color: colors.accent },
  field: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  fieldError: { borderColor: colors.danger },
  pressed: { backgroundColor: colors.surfaceSubtle },
  disabled: { opacity: 0.6 },
  value: { ...type.body, color: colors.ink, flex: 1 },
  placeholder: { color: colors.placeholder },
  hint: { ...type.caption, color: colors.placeholder },
  error: { ...type.caption, color: colors.danger },
});
