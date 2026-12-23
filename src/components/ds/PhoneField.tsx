import React, { forwardRef } from "react";

import type { TextInputInstance } from "@/lib/rn-instances";

import { TextField, type TextFieldProps } from "./TextField";

/** Figma 05 · Field/Mobile (India): "+91" prefix, divider, 10-digit number pad. */
export const PhoneField = forwardRef<TextInputInstance, Omit<TextFieldProps, "prefix" | "prefixDivider">>(
  function PhoneField(
    { label = "Mobile number", placeholder = "98765 43210", hint = "Indian mobile numbers only", ...rest },
    ref,
  ) {
    return (
      <TextField
        ref={ref}
        label={label}
        placeholder={placeholder}
        hint={hint}
        prefix="+91"
        prefixDivider
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        autoComplete="tel"
        {...rest}
      />
    );
  },
);
