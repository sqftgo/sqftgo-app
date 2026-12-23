import React, { forwardRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";

import type { TextInputInstance } from "@/lib/rn-instances";

import { useKeyboardScrollOnFocus } from "@/components/ds/keyboard-scroll";
import { Eye, EyeOff } from "@/components/ui/icons";
import { colors, radius, spacing, type } from "@/theme/tokens";

export interface TextFieldProps extends Omit<TextInputProps, "style"> {
  label?: string;
  hint?: string;
  error?: string | null;
  required?: boolean;
  /** Fixed text before the input, e.g. "₹" or "+91". */
  prefix?: string;
  /** Hairline after the prefix (Figma Field/Mobile (India)). */
  prefixDivider?: boolean;
  suffix?: string;
  /** Adds a show/hide toggle; implies secureTextEntry. */
  password?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

export const TextField = forwardRef<TextInputInstance, TextFieldProps>(function TextField(
  {
    label,
    hint,
    error,
    required,
    prefix,
    prefixDivider,
    suffix,
    password,
    multiline,
    editable = true,
    containerStyle,
    onFocus,
    onBlur,
    ...input
  },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const ensureVisible = useKeyboardScrollOnFocus();
  const borderColor = error ? colors.danger : focused ? colors.accent : colors.border;

  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? (
        <Text style={styles.label}>
          {label}
          {required ? <Text style={{ color: colors.accent }}> *</Text> : null}
        </Text>
      ) : null}
      <View
        style={[
          styles.field,
          multiline && styles.fieldMultiline,
          { borderColor, opacity: editable ? 1 : 0.6 },
        ]}
      >
        {prefix ? <Text style={styles.affix}>{prefix}</Text> : null}
        {prefix && prefixDivider ? <View style={styles.prefixDivider} /> : null}
        <TextInput
          ref={ref}
          {...input}
          editable={editable}
          multiline={multiline}
          secureTextEntry={password ? hidden : input.secureTextEntry}
          placeholderTextColor={colors.placeholder}
          accessibilityLabel={input.accessibilityLabel ?? label}
          accessibilityHint={error ?? hint}
          onFocus={(e) => {
            setFocused(true);
            ensureVisible?.(e);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[styles.input, multiline && styles.inputMultiline]}
        />
        {suffix ? <Text style={styles.affix}>{suffix}</Text> : null}
        {password ? (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
          >
            {hidden ? (
              <Eye size={20} color={colors.inkMuted} />
            ) : (
              <EyeOff size={20} color={colors.inkMuted} />
            )}
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
});

// Figma 05 · Field/Text, Password, Textarea, Mobile: Label M label, 52 high, radius/xl, 16 padding.
const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  label: { ...type.labelM, color: colors.inkSecondary },
  field: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderRadius: radius.lg,
    borderCurve: "continuous",
  },
  fieldMultiline: { alignItems: "flex-start", paddingVertical: 14, minHeight: 112 },
  input: { ...type.body, flex: 1, color: colors.ink, paddingVertical: spacing.sm },
  inputMultiline: { minHeight: 84, textAlignVertical: "top", paddingVertical: 0 },
  affix: { ...type.body, color: colors.inkSecondary },
  prefixDivider: { width: 1, height: 24, backgroundColor: colors.border, marginHorizontal: spacing.xs },
  hint: { ...type.caption, color: colors.placeholder },
  error: { ...type.caption, color: colors.danger },
});
