import React, { useState } from "react";

import CitySelectionModal from "@/components/ui/CitySelectionModal";
import { MapPin } from "@/components/ui/icons";
import { useCities } from "@/hooks/use-cities";

import { SelectField } from "./SelectField";

/** Form field that picks one of the active cities from the web catalog. */
export function CityField({
  label = "City",
  value,
  onChange,
  error,
  required,
}: {
  label?: string;
  value: string;
  /** `state` comes from the catalog when known. */
  onChange: (city: string, state?: string) => void;
  error?: string | null;
  required?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { cities } = useCities();

  return (
    <>
      <SelectField
        label={label}
        required={required}
        value={value}
        placeholder="Choose a city"
        icon={MapPin}
        error={error}
        onPress={() => setOpen(true)}
      />
      <CitySelectionModal
        visible={open}
        onClose={() => setOpen(false)}
        value={value}
        onSelect={(name) => onChange(name, cities.find((c) => c.name === name)?.state)}
      />
    </>
  );
}
