import { useQueryClient } from "@tanstack/react-query";
import { handleClientError } from "@/lib/handle-client-error";
import { useRouter, type Href } from "expo-router";
import React, { useState } from "react";
import { StyleSheet, Text } from "react-native";

import {
  Button,
  Checkbox,
  CityField,
  EmptyState,
  FormCard,
  HeroNote,
  HeroStats,
  ListSkeleton,
  OptionSelect,
  Screen,
  TextField,
  toast,
  PhoneField,
} from "@/components/ds";
import { Lock, Store } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { useMyServiceProfile } from "@/hooks/use-my-service-profile";
import { useServiceTypes } from "@/hooks/use-service-types";
import { isApiMode } from "@/lib/api/config";
import { apiSubmitServiceVerification } from "@/lib/api/services/services";
import { colors, type } from "@/theme/tokens";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Field =
  | "firmName"
  | "ownerName"
  | "serviceType"
  | "city"
  | "address"
  | "email"
  | "mobile"
  | "description";

export default function RegisterServiceScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const {
    registerServiceProfile,
    userName,
    userEmail,
    profile: me,
    selectedCity,
    isLoggedIn,
  } = useApp();
  const existing = useMyServiceProfile();
  const { types, isLoading: typesLoading } = useServiceTypes();

  const [form, setForm] = useState({
    firmName: "",
    ownerName: userName ?? "",
    city: selectedCity === "All India" ? "" : selectedCity,
    address: "",
    email: userEmail ?? "",
    mobile: (me?.phone ?? "").replace(/^\s*\+?91[\s-]*/, ""),
    description: "",
    offerings: "",
    registrationId: "",
  });
  const [typeName, setTypeName] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof form) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (key in errors) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  if (!isLoggedIn) {
    return (
      <Screen title="List your business" fallbackHref="/(tabs)/services">
        <EmptyState
          icon={Lock}
          title="Sign in required"
          message="Sign in to create a service profile and receive booking requests."
          actionLabel="Sign in"
          onAction={() =>
            router.push({ pathname: "/auth", params: { mode: "sign-in" } } as unknown as Href)
          }
        />
      </Screen>
    );
  }

  if (existing.isLoading) {
    return (
      <Screen title="List your business" fallbackHref="/(tabs)/services">
        <ListSkeleton rows={5} />
      </Screen>
    );
  }

  if (existing.profile) {
    return (
      <Screen title="List your business" fallbackHref="/(tabs)/services">
        <EmptyState
          icon={Store}
          title="You already have a service profile"
          message={`${existing.profile.firmName} is listed. Manage details, verification and bookings from one place.`}
          actionLabel="Manage profile"
          onAction={() => router.replace("/services/manage" as Href)}
        />
      </Screen>
    );
  }

  const submit = async () => {
    const e: Partial<Record<Field, string>> = {};
    if (form.firmName.trim().length < 2) e.firmName = "Enter your business name.";
    if (form.ownerName.trim().length < 2) e.ownerName = "Enter the owner's name.";
    if (!typeName) e.serviceType = "Choose what you offer.";
    if (!form.city) e.city = "Choose your city.";
    if (!form.address.trim()) e.address = "Enter your business address.";
    if (!EMAIL_RE.test(form.email.trim())) e.email = "Enter a valid email.";
    if (form.mobile.trim().length < 5) e.mobile = "Enter a phone number.";
    if (!form.description.trim()) e.description = "Describe your work.";
    setErrors(e);
    if (Object.keys(e).length) return;

    const selected = types.find((t) => t.name === typeName);
    setBusy(true);
    const result = await registerServiceProfile({
      firmName: form.firmName.trim(),
      ownerName: form.ownerName.trim(),
      category: typeName!,
      serviceTypeId: isApiMode ? selected?.id : undefined,
      city: form.city,
      address: form.address.trim(),
      email: form.email.trim(),
      website: "",
      mobile: form.mobile.trim(),
      description: form.description.trim(),
      servicesOffered: form.offerings
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      verificationStatus: "unverified",
    });
    if (!result.ok) {
      setBusy(false);
      handleClientError(result.message, { title: "Couldn't create profile" });
      return;
    }
    if (isApiMode) {
      try {
        await apiSubmitServiceVerification({
          businessRegistrationId: form.registrationId.trim() || null,
          ownerNotes: "Submitted with service registration",
        });
      } catch {
        // The profile exists; verification can be resubmitted from Manage.
      }
    }
    setBusy(false);
    void queryClient.invalidateQueries({ queryKey: ["dealers", "mine"] });
    void queryClient.invalidateQueries({ queryKey: ["service-partners"] });
    void queryClient.invalidateQueries({ queryKey: ["service-types"] });
    toast("Service profile created", "success");
    router.replace("/services/manage" as Href);
  };

  return (
    <Screen
      title="List your business"
      subtitle="Reach people moving to your city"
      variant="navy"
      fallbackHref="/(tabs)/services"
      hero={
        <>
          <Text style={styles.heroTitle}>Get discovered by new homeowners</Text>
          <HeroStats
            items={[
              { label: "Your City", value: 1 },
              { label: "Take bookings", value: 2 },
              { label: "Get verified", value: 3 },
            ]}
          />
          <HeroNote>
            Your profile is visible right away. Add your registration or GST ID for the verified badge.
          </HeroNote>
        </>
      }
      footer={
        <Button
          label="Create service profile"
          size="lg"
          fullWidth
          loading={busy}
          disabled={!agreed}
          onPress={() => void submit()}
        />
      }
    >
      <FormCard title="Business">
        <TextField label="Business name" required value={form.firmName} onChangeText={set("firmName")} error={errors.firmName} />
        <TextField label="Owner's full name" required value={form.ownerName} onChangeText={set("ownerName")} error={errors.ownerName} />
        {typesLoading ? (
          <ListSkeleton rows={1} />
        ) : types.length ? (
          <OptionSelect
            label="What do you offer?"
            required
            placeholder="Select a service"
            options={types.map((t) => t.name)}
            value={typeName}
            onChange={(v) => {
              setTypeName(v);
              setErrors((e) => ({ ...e, serviceType: undefined }));
            }}
            error={errors.serviceType}
          />
        ) : (
          <Text style={styles.muted}>Service categories aren&apos;t available right now. Try again later.</Text>
        )}
        <CityField required value={form.city} onChange={(c) => set("city")(c)} error={errors.city} />
        <TextField label="Business address" required value={form.address} onChangeText={set("address")} error={errors.address} />
      </FormCard>

      <FormCard title="Contact">
        <TextField
          label="Email"
          required
          keyboardType="email-address"
          autoCapitalize="none"
          value={form.email}
          onChangeText={set("email")}
          error={errors.email}
        />
        <PhoneField
          label="Mobile"
          required
          value={form.mobile}
          onChangeText={set("mobile")}
          error={errors.mobile}
          hint=""
        />
      </FormCard>

      <FormCard title="Your work">
        <TextField
          label="About your work"
          required
          multiline
          maxLength={5000}
          value={form.description}
          onChangeText={set("description")}
          error={errors.description}
        />
        <TextField
          label="Services offered"
          hint="Separate with commas, e.g. Modular kitchen, Full home interiors"
          value={form.offerings}
          onChangeText={set("offerings")}
        />
        <TextField
          label="Business registration or GST ID"
          autoCapitalize="characters"
          value={form.registrationId}
          onChangeText={set("registrationId")}
        />
      </FormCard>

      <Checkbox
        label="I confirm these details are accurate and agree to SqftGo verification."
        checked={agreed}
        onChange={setAgreed}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroTitle: { fontSize: 20, lineHeight: 26, fontWeight: "700", color: colors.onPrimary },
  muted: { ...type.body, color: colors.inkMuted },
});
