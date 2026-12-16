import React, { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/ds/Button";
import { CheckCircle, ChevronRight } from "@/components/ui/icons";
import { ModalSheet, ModalSheetCloseButton } from "@/components/ui/modal-sheet";
import { ALL_SERVICES_ICON, serviceIconFor } from "@/components/ui/service-card";
import {
  ALL_SERVICE_CATEGORY_ORDER,
  serviceCategoryCopy,
} from "@/data/service-category-copy";
import type { ServiceType } from "@/lib/api/services/services";
import { colors, radius, spacing, type } from "@/theme/tokens";

const BOOKING_HINT =
  "Pick a partner, choose a preferred time and send a booking request. The partner confirms it.";

export type ServiceCategorySheetTarget =
  | { kind: "all" }
  | { kind: "category"; type: ServiceType };

type Props = {
  visible: boolean;
  target: ServiceCategorySheetTarget | null;
  city?: string;
  /** Partner count for the active category (or all) in the current city. */
  partnerCount?: number;
  /** First partner firm name for the Figma “Partners in {city}” teaser. */
  samplePartnerName?: string;
  types: ServiceType[];
  onClose: () => void;
  /** Apply filter for this type id (`"all"` clears). */
  onFindPartners: (typeId: string) => void;
  /** From All-services list → open that category sheet. */
  onSelectCategory: (type: ServiceType) => void;
};

/**
 * Figma 09 · Pop-up · All services / Pop-up · Service · {category}.
 * Bottom sheet over Services with “What you can ask for” + Find partners.
 */
export function ServiceCategorySheet({
  visible,
  target,
  city,
  partnerCount = 0,
  samplePartnerName,
  types,
  onClose,
  onFindPartners,
  onSelectCategory,
}: Props) {
  const place = city && city.toLowerCase() !== "all india" ? city : "India";

  const catalogRows = useMemo(() => {
    const byName = new Map(types.map((t) => [t.name.trim().toLowerCase(), t]));
    const ordered: ServiceType[] = [];
    for (const name of ALL_SERVICE_CATEGORY_ORDER) {
      const hit = byName.get(name.toLowerCase());
      if (hit) {
        ordered.push(hit);
        byName.delete(name.toLowerCase());
      }
    }
    for (const t of types) {
      if (byName.has(t.name.trim().toLowerCase())) ordered.push(t);
    }
    return ordered;
  }, [types]);

  if (!target) return null;

  const isAll = target.kind === "all";
  const category = target.kind === "category" ? target.type : null;
  const copy = category ? serviceCategoryCopy(category.name) : null;
  const Icon = category
    ? serviceIconFor(category.name, category.icon)
    : ALL_SERVICES_ICON;
  const title = category?.name ?? "All services";
  const subtitle = copy?.subtitle ?? `${catalogRows.length} service type${catalogRows.length === 1 ? "" : "s"}`;

  const showPartnersTeaser =
    !isAll && partnerCount > 0 && Boolean(samplePartnerName);

  const partnersLine =
    partnerCount <= 1
      ? samplePartnerName
      : `${samplePartnerName} and ${partnerCount - 1} more`;

  return (
    <ModalSheet visible={visible} onClose={onClose} maxHeight="88%">
      <View style={styles.header}>
        <View style={styles.iconTile}>
          <Icon size={20} color={colors.primary} />
        </View>
        <View style={styles.titles}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.subtitle} numberOfLines={2}>
            {subtitle}
          </Text>
        </View>
        <ModalSheetCloseButton onClose={onClose} />
      </View>

      {isAll ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.allList}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {catalogRows.map((row) => {
            const RowIcon = serviceIconFor(row.name, row.icon);
            const rowCopy = serviceCategoryCopy(row.name);
            return (
              <Pressable
                key={row.id}
                onPress={() => onSelectCategory(row)}
                accessibilityRole="button"
                accessibilityLabel={row.name}
                style={({ pressed }) => [styles.row, pressed && { opacity: 0.85 }]}
              >
                <View style={styles.rowIcon}>
                  <RowIcon size={20} color={colors.primary} />
                </View>
                <View style={styles.rowCopy}>
                  <Text style={styles.rowTitle} numberOfLines={1}>
                    {row.name}
                  </Text>
                  <Text style={styles.rowSub} numberOfLines={1}>
                    {rowCopy.subtitle}
                  </Text>
                </View>
                <ChevronRight size={16} color={colors.inkMuted} />
              </Pressable>
            );
          })}
        </ScrollView>
      ) : (
        <View style={styles.body}>
          <View style={styles.asksCard}>
            <Text style={styles.asksLabel}>What you can ask for</Text>
            {(copy?.asks ?? []).map((ask) => (
              <View key={ask} style={styles.askRow}>
                <CheckCircle size={20} color={colors.success} />
                <Text style={styles.askText}>{ask}</Text>
              </View>
            ))}
          </View>

          {showPartnersTeaser ? (
            <View style={styles.partnersCard}>
              <Text style={styles.partnersLabel}>Partners in {place}</Text>
              <Text style={styles.partnersName} numberOfLines={1}>
                {partnersLine}
              </Text>
            </View>
          ) : null}

          <Text style={styles.hint}>{BOOKING_HINT}</Text>

          <Button
            label="Find partners"
            size="lg"
            fullWidth
            onPress={() => onFindPartners(category!.id)}
          />
        </View>
      )}
    </ModalSheet>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  iconTile: {
    width: 52,
    height: 52,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  titles: { flex: 1, gap: 2 },
  title: { ...type.headingL, color: colors.ink },
  subtitle: { ...type.caption, color: colors.inkMuted },
  scroll: { maxHeight: 520 },
  allList: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    gap: 0,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    borderCurve: "continuous",
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  rowCopy: { flex: 1, gap: 1 },
  rowTitle: { ...type.labelM, color: colors.ink },
  rowSub: { ...type.captionXS, color: colors.inkMuted },
  body: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
    gap: spacing.lg,
  },
  asksCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    padding: spacing.lg,
    gap: spacing.md,
  },
  asksLabel: { ...type.labelM, color: colors.ink },
  askRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  askText: { ...type.body, color: colors.ink, flex: 1 },
  partnersCard: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: 4,
  },
  partnersLabel: { ...type.captionXS, color: colors.inkMuted },
  partnersName: { ...type.labelM, color: colors.ink },
  hint: { ...type.body, color: colors.inkMuted },
});
