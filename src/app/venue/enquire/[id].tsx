import { useMutation } from "@tanstack/react-query";
import { Redirect, useLocalSearchParams, useRouter, type Href } from "expo-router";
import React, { useRef, useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, IconButton, PhoneField, TextField, useBack } from "@/components/ds";
import { KeyboardScrollProvider } from "@/components/ds/keyboard-scroll";
import { X } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { findWeddingVenue, venueTariffLabel } from "@/data/wedding-venues";
import { useEnsureInputVisible } from "@/hooks/use-ensure-input-visible";
import type { ScrollViewInstance } from "@/lib/rn-instances";
import { isApiMode } from "@/lib/api/config";
import { apiCreateEnquiry } from "@/lib/api/services/enquiries";
import { userFacingError } from "@/lib/errors";
import { colors, radius, spacing, type } from "@/theme/tokens";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errors = Partial<Record<"name" | "phone" | "email", string>>;

/**
 * Figma 03 · Pop-up · Enquire — bottom sheet over a navy scrim. Same payload as the web
 * WeddingInquiryModal. Sending replaces the pop-up with "Venue enquiry sent".
 */
export default function VenueEnquireSheet() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const found = id ? findWeddingVenue(id) : undefined;
  const close = useBack((found ? `/venue/${found.venue.id}` : "/destinations") as Href);
  const { userName, userEmail, profile } = useApp();

  const [name, setName] = useState(userName ?? "");
  const [phone, setPhone] = useState((profile?.phone ?? "").replace(/^\s*\+?91[\s-]*/, ""));
  const [email, setEmail] = useState(userEmail ?? "");
  const [eventDate, setEventDate] = useState("");
  const [guests, setGuests] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const { ensureVisible, onScroll, scrollEventThrottle } = useEnsureInputVisible(scrollRef);

  const send = useMutation({
    mutationFn: () => {
      const { venue, city } = found!;
      return apiCreateEnquiry({
        name: name.trim(),
        email: email.trim(),
        mobile: phone.trim(),
        city,
        propertyType: "Wedding Venue",
        budget: venue.pricePerEvent,
        remarks: `Inquiry for: ${venue.name} (${venue.type}) in ${city}`,
        message: notes.trim() || undefined,
        payload: {
          itemId: venue.id,
          itemName: venue.name,
          itemType: "venue",
          destinationName: city,
          eventDate: eventDate.trim() || null,
          guestCount: guests.trim() || null,
        },
      });
    },
    onSuccess: () => {
      router.replace({ pathname: "/venue/enquiry-sent", params: { id: found!.venue.id } } as Href);
    },
  });

  if (!found) return <Redirect href={"/destinations" as Href} />;
  const { venue } = found;

  const submit = () => {
    const e: Errors = {};
    if (name.trim().length < 2) e.name = "Enter your name.";
    if (phone.replace(/\D/g, "").length < 10) e.phone = "Enter a 10-digit mobile number.";
    if (!EMAIL_RE.test(email.trim())) e.email = "Enter a valid email so the venue can reply.";
    setErrors(e);
    if (Object.keys(e).length) return;
    send.mutate();
  };

  return (
    <View style={styles.root}>
      <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Close enquiry" />
      <KeyboardAvoidingView behavior="padding" style={styles.avoid}>
        <View style={[styles.sheet, { maxHeight: "100%" }]}>
          <View style={styles.header}>
            <View style={styles.titles}>
              <Text style={styles.eyebrow}>WEDDING VENUE ENQUIRY</Text>
              <Text style={styles.title} numberOfLines={2}>
                {venue.name}
              </Text>
              <Text style={styles.subtitle} numberOfLines={1}>
                {venue.type} · {venueTariffLabel(venue)}
              </Text>
            </View>
            <IconButton icon={X} onPress={close} accessibilityLabel="Close" />
          </View>

          <KeyboardScrollProvider ensureVisible={ensureVisible}>
          <ScrollView
            ref={scrollRef}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            contentContainerStyle={[styles.form, { paddingBottom: spacing.xl + insets.bottom }]}
            showsVerticalScrollIndicator={false}
            onScroll={onScroll}
            scrollEventThrottle={scrollEventThrottle}
          >
            <View style={styles.note}>
              <Text style={styles.noteText}>
                {isApiMode
                  ? "Get a direct quote, date availability and a site visit invite."
                  : "Enquiries need a connection to SqftGo servers."}
              </Text>
            </View>
            <TextField
              label="Full name"
              required
              placeholder="Your name"
              value={name}
              onChangeText={setName}
              autoComplete="name"
              error={errors.name}
            />
            <PhoneField
              label="Phone number"
              required
              hint=""
              value={phone}
              onChangeText={setPhone}
              error={errors.phone}
            />
            <TextField
              label="Email address"
              required
              placeholder="name@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              value={email}
              onChangeText={setEmail}
              error={errors.email}
            />
            <View style={styles.row}>
              <TextField
                label="Preferred date"
                placeholder="DD/MM/YYYY"
                value={eventDate}
                onChangeText={setEventDate}
                containerStyle={styles.cell}
              />
              <TextField
                label="Estimated guests"
                placeholder="e.g. 500"
                keyboardType="number-pad"
                value={guests}
                onChangeText={setGuests}
                containerStyle={styles.cell}
              />
            </View>
            <TextField
              label="Requirements or notes"
              multiline
              maxLength={5000}
              placeholder="Lawn needs, guest suites, budget…"
              value={notes}
              onChangeText={setNotes}
            />
            {send.isError ? (
              <Text style={styles.error}>{userFacingError(send.error, "Couldn't send. Please try again.")}</Text>
            ) : null}
            <Button
              label="Send enquiry"
              fullWidth
              disabled={!isApiMode}
              loading={send.isPending}
              onPress={submit}
            />
          </ScrollView>
          </KeyboardScrollProvider>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(10, 20, 41, 0.55)", paddingTop: 40 },
  avoid: { maxHeight: "100%" },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderCurve: "continuous",
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    padding: spacing.xl,
    backgroundColor: colors.primary,
  },
  titles: { flex: 1, gap: spacing.xs },
  eyebrow: { ...type.micro, color: colors.onPrimaryHighlight },
  title: { ...type.title, fontSize: 20, lineHeight: 24, color: colors.onPrimary },
  subtitle: { ...type.caption, color: colors.onPrimarySubtle },
  form: { padding: spacing.xl, gap: 14 },
  note: { padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.warningSoft },
  noteText: { ...type.labelS, fontFamily: type.label.fontFamily, fontWeight: "500", color: colors.warning },
  row: { flexDirection: "row", gap: 10 },
  cell: { flex: 1 },
  error: { ...type.caption, color: colors.danger },
});
