import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import React from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Accordion, AppHeader, useBack } from "@/components/ds";
import { EmptyState } from "@/components/ui/empty-state";
import { FileText, ShieldCheck } from "@/components/ui/icons";
import { LEGAL_DOCS, type LegalDocId } from "@/data/legal";
import { colors, radius, spacing, type } from "@/theme/tokens";

/** Figma "Terms of service" / "Privacy policy". */
export default function LegalDocScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const back = useBack("/help" as Href);
  const { doc } = useLocalSearchParams<{ doc: string }>();
  const content = doc && doc in LEGAL_DOCS ? LEGAL_DOCS[doc as LegalDocId] : null;

  if (!content) {
    return (
      <View style={styles.root}>
        <AppHeader title="Not found" onBack={back} />
        <EmptyState icon={FileText} title="Document not found" message="This page doesn't exist." />
      </View>
    );
  }

  const other: LegalDocId = doc === "privacy" ? "terms" : "privacy";
  const lastIndex = content.sections.length - 1;

  return (
    <View style={styles.root}>
      <AppHeader title={content.title} subtitle={content.updated} onBack={back} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {content.intro ? (
          <View style={styles.notice}>
            <ShieldCheck size={20} color={colors.primary} />
            <Text style={styles.noticeText}>{content.intro}</Text>
          </View>
        ) : null}

        <Accordion
          numbered
          items={content.sections.map((section, i) => ({
            key: section.title,
            title: section.title,
            body: (
              <View style={styles.section}>
                {section.paragraphs?.map((p) => (
                  <Text key={p.slice(0, 32)} style={styles.body} selectable>
                    {p}
                  </Text>
                ))}
                {section.bullets?.length ? (
                  <View style={styles.bullets}>
                    {section.bullets.map((b) => (
                      <View key={b} style={styles.bulletRow}>
                        <View style={styles.bullet} />
                        <Text style={[styles.body, styles.flex]} selectable>
                          {b}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : null}
                {section.note ? (
                  <View style={styles.sectionNote}>
                    <Text style={styles.body}>{section.note}</Text>
                  </View>
                ) : null}
                {i === lastIndex ? (
                  <Pressable
                    onPress={() => void Linking.openURL(`mailto:${content.contactEmail}`)}
                    accessibilityRole="link"
                    hitSlop={8}
                  >
                    <Text style={styles.mailLink}>{content.contactEmail}</Text>
                  </Pressable>
                ) : null}
              </View>
            ),
          }))}
        />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.xxl) }]}>
        <Pressable
          onPress={() => router.replace(`/legal/${other}` as Href)}
          accessibilityRole="link"
          hitSlop={8}
        >
          <Text style={styles.footerLink}>Read {LEGAL_DOCS[other].title}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  content: {
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    backgroundColor: colors.primarySoft,
  },
  noticeText: { ...type.caption, color: colors.inkSecondary, flex: 1 },
  section: { gap: spacing.md },
  body: { ...type.caption, color: colors.inkSecondary },
  bullets: { gap: spacing.sm },
  bulletRow: { flexDirection: "row", gap: spacing.sm, alignItems: "flex-start" },
  bullet: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.accent, marginTop: 7 },
  sectionNote: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderCurve: "continuous",
    backgroundColor: colors.surfaceSubtle,
  },
  mailLink: { ...type.labelM, color: colors.accent },
  footer: {
    alignItems: "center",
    paddingTop: spacing.md,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerLink: { ...type.labelStrong, color: colors.accent },
});
