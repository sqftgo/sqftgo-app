import { Image } from "expo-image";
import { handleClientError } from "@/lib/handle-client-error";
import { useRouter, type Href } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

import { EmptyState, FormCard, HeroProgress } from "@/components/ds";
import { Button } from "@/components/ds/Button";
import { CityField } from "@/components/ds/CityField";
import { Screen, useBack } from "@/components/ds/Screen";
import { TextField } from "@/components/ds/TextField";
import { toast } from "@/components/ds/Toast";
import { Camera, Lock } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { initialsFromName } from "@/lib/format";
import { formatMobile } from "@/lib/phone";
import { pickAndUploadAvatar } from "@/lib/media-upload";
import { colors, radius, spacing, type } from "@/theme/tokens";

const BIO_MAX = 500;

export default function EditProfileScreen() {
  const router = useRouter();
  const back = useBack("/settings" as Href);
  const { profile, userName, userEmail, updateProfile, isApiMode, isLoggedIn } = useApp();

  const [name, setName] = useState(userName);
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [city, setCity] = useState(profile?.city ?? "");
  const [avatar, setAvatar] = useState<string | null>(profile?.avatar ?? null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);

  const changePhoto = async () => {
    setUploading(true);
    try {
      const url = await pickAndUploadAvatar();
      if (!url) return;
      setAvatar(url);
      const result = await updateProfile({ avatarUrl: url });
      if (!result.ok) {
        handleClientError(result.message, { title: "Couldn't save photo" });
        return;
      }
      toast("Profile photo saved");
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    if (name.trim().length < 2) {
      setNameError("Enter at least 2 characters.");
      return;
    }
    setSaving(true);
    const result = await updateProfile({
      name: name.trim(),
      bio: bio.trim(),
      city: city.trim(),
      avatarUrl: avatar,
    });
    setSaving(false);
    if (!result.ok) {
      handleClientError(result.message, { title: "Couldn't save profile" });
      return;
    }
    toast("Profile saved");
    back();
  };

  if (!isLoggedIn) {
    return (
      <Screen title="Edit profile" fallbackHref={"/settings" as Href}>
        <EmptyState
          icon={Lock}
          title="Sign in required"
          message="Sign in to edit your name, photo and contact details."
          actionLabel="Sign in"
          onAction={() =>
            router.push({ pathname: "/auth", params: { mode: "sign-in" } } as unknown as Href)
          }
        />
      </Screen>
    );
  }

  const checks = [
    { done: name.trim().length >= 2, label: "your name" },
    { done: Boolean(userEmail), label: "an email" },
    { done: Boolean(profile?.phone), label: "a mobile number" },
    { done: Boolean(city.trim()), label: "your city" },
    { done: Boolean(bio.trim()), label: "a short intro" },
  ];
  const doneCount = checks.filter((c) => c.done).length;
  const missing = checks.filter((c) => !c.done).map((c) => c.label);
  const hint =
    missing.length === 0
      ? "Your profile is complete."
      : `Add ${missing.slice(0, -1).join(", ")}${missing.length > 1 ? " and " : ""}${missing[missing.length - 1]} to finish it.`;

  return (
    <Screen
      title="Edit profile"
      variant="navy"
      fallbackHref={"/settings" as Href}
      hero={
        <>
          <View style={styles.identity}>
            <Pressable
              onPress={() => void changePhoto()}
              disabled={uploading || !isApiMode}
              accessibilityRole="button"
              accessibilityLabel="Change profile photo"
              style={({ pressed }) => [styles.avatar, pressed && { opacity: 0.85 }]}
            >
              {avatar ? (
                <Image source={{ uri: avatar }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
              ) : (
                <Text style={styles.initials}>{initialsFromName(name || userEmail)}</Text>
              )}
              {uploading ? (
                <View style={styles.avatarOverlay}>
                  <ActivityIndicator color={colors.onAccent} />
                </View>
              ) : null}
            </Pressable>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.name} numberOfLines={1}>
                {name.trim() || "Your name"}
              </Text>
              {isApiMode ? (
                <View style={styles.photoActions}>
                  <Pressable
                    onPress={() => void changePhoto()}
                    disabled={uploading}
                    hitSlop={8}
                    accessibilityRole="button"
                    style={styles.photoLink}
                  >
                    <Camera size={16} color={colors.onPrimaryHighlight} />
                    <Text style={styles.photoLinkText}>{avatar ? "Change photo" : "Add photo"}</Text>
                  </Pressable>
                  {avatar ? (
                    <Pressable onPress={() => setAvatar(null)} disabled={uploading} hitSlop={8} accessibilityRole="button">
                      <Text style={styles.removeText}>Remove</Text>
                    </Pressable>
                  ) : null}
                </View>
              ) : null}
            </View>
          </View>
          <HeroProgress
            label={`Profile ${doneCount * 20}% complete`}
            done={doneCount}
            total={checks.length}
            hint={hint}
          />
        </>
      }
      footer={
        <Button
          label="Save changes"
          size="lg"
          loading={saving}
          disabled={uploading}
          onPress={() => void save()}
          fullWidth
        />
      }
    >
      <FormCard>
        <TextField
          label="Full name"
          required
          value={name}
          onChangeText={(v) => {
            setName(v);
            if (nameError) setNameError(null);
          }}
          maxLength={100}
          autoCapitalize="words"
          autoComplete="name"
          error={nameError}
        />
        <TextField label="Email" value={userEmail} editable={false} hint="Email can't be changed in the app." />
        <View style={styles.mobile}>
          <Text style={styles.mobileLabel}>
            Mobile <Text style={{ color: colors.danger }}>*</Text>
          </Text>
          <Text style={styles.mobileValue}>
            {profile?.phone ? formatMobile(profile.countryCode, profile.phone) : "No mobile number yet"}
          </Text>
          <Pressable
            onPress={() =>
              router.push({ pathname: "/auth/verify-mobile", params: { purpose: "update" } } as unknown as Href)
            }
            accessibilityRole="button"
            hitSlop={8}
          >
            <Text style={styles.link}>
              {profile?.mobileVerified ? "Change verified number" : "Verify mobile number"}
            </Text>
          </Pressable>
        </View>
        <CityField value={city} onChange={setCity} />
        <TextField
          label="About you"
          value={bio}
          onChangeText={setBio}
          multiline
          maxLength={BIO_MAX}
          placeholder="What are you looking for?"
          hint={`${bio.length}/${BIO_MAX}`}
        />
      </FormCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  identity: { flexDirection: "row", alignItems: "center", gap: spacing.lg },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarOverlay: { ...StyleSheet.absoluteFill, backgroundColor: colors.overlay, alignItems: "center", justifyContent: "center" },
  initials: { fontSize: 22, fontWeight: "700", color: colors.primary },
  name: { fontSize: 18, fontWeight: "700", color: colors.onPrimary },
  photoActions: { flexDirection: "row", alignItems: "center", gap: spacing.lg },
  photoLink: { flexDirection: "row", alignItems: "center", gap: 6 },
  photoLinkText: { fontSize: 13, fontWeight: "600", color: colors.onPrimaryHighlight },
  removeText: { fontSize: 13, fontWeight: "600", color: colors.onPrimarySubtle },
  mobile: {
    gap: 4,
    padding: spacing.md,
    borderRadius: radius.md,
    borderCurve: "continuous",
    backgroundColor: colors.surfaceSubtle,
  },
  mobileLabel: { ...type.labelM, color: colors.inkSecondary },
  mobileValue: { ...type.emphasis, color: colors.ink },
  link: { ...type.labelM, color: colors.accent },
});
