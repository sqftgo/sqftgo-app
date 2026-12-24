import {
  Building2,
  Calendar,
  Heart,
  Home,
  MapPin,
  PhoneCall,
  ShieldCheck,
  TrendingUp,
  Zap,
} from "@/components/ui/icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useRouter, type Href } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppHeader } from "@/components/ds/AppHeader";
import { GlassChrome } from "@/components/ds/GlassChrome";
import { Button } from "@/components/ds/Button";
import { CityTile } from "@/components/ds/CityTile";
import { GoalCard } from "@/components/ds/GoalCard";
import { VerticalGradient } from "@/components/ds/Gradient";
import { ProgressDots } from "@/components/ds/ProgressDots";
import { SearchField } from "@/components/ds/SearchField";
import { SegmentedControl } from "@/components/ds/SegmentedControl";
import { CITY_STATE, cityGroupLabel } from "@/constants/cities";
import { figmaCityCropTop, figmaCityImage, figmaOnboarding } from "@/constants/figma-assets";
import { useApp } from "@/context/AppContext";
import { useCities } from "@/hooks/use-cities";
import type { ScrollViewInstance } from "@/lib/rn-instances";
import { colors, fonts, radius, spacing, type } from "@/theme/tokens";

/** Figma intro canvas — deep navy behind the hero photo. */
const NIGHT = "#0A1429";
const ShieldCheckIcon = ShieldCheck as any;
const TrendingUpIcon = TrendingUp as any;
const Building2Icon = Building2 as any;
const HomeIcon = Home as any;
const ZapIcon = Zap as any;
const PhoneCallIcon = PhoneCall as any;
const MapPinIcon = MapPin as any;
const HeartIcon = Heart as any;
const CalendarIcon = Calendar as any;

type IntentOption = {
  id: string;
  label: string;
  desc: string;
  icon: typeof HomeIcon;
};

const INTENT_OPTIONS: Record<"user" | "broker", IntentOption[]> = {
  user: [
    { id: "buy_home", label: "Buy a home", desc: "Find verified homes, plots, and investments", icon: HomeIcon },
    { id: "rent", label: "Rent a place", desc: "Browse flats, houses, and PG options", icon: Building2Icon },
    { id: "save_explore", label: "Save & explore", desc: "Shortlist homes and book site visits", icon: HeartIcon },
  ],
  broker: [
    { id: "list_prop", label: "Post listings", desc: "Publish properties for sale or rent", icon: HomeIcon },
    { id: "get_leads", label: "Capture leads", desc: "Get inquiries from serious buyers", icon: ZapIcon },
    { id: "manage_visits", label: "Manage visits", desc: "Schedule and track client tours", icon: CalendarIcon },
  ],
};

export default function OnboardingScreen() {
  const router = useRouter();
  const {
    hasCompletedOnboarding,
    isLoggedIn,
    isHydrating,
    userRole,
    setHasCompletedOnboarding,
    setPreferredRole,
    setPreferredPurpose,
    selectedCity,
    setSelectedCity,
    preferredRole,
    setOnboardingStep,
  } = useApp();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { cities } = useCities();

  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedRole, setSelectedRole] = useState<"user" | "broker">(
    preferredRole === "broker" ? "broker" : "user",
  );
  const [activeIntent, setActiveIntent] = useState<string>(
    preferredRole === "broker" ? "list_prop" : "buy_home",
  );
  const [chosenCity, setChosenCity] = useState<string>(selectedCity || "Udaipur");
  const [cityQuery, setCityQuery] = useState("");

  const scrollRef = useRef<ScrollViewInstance | null>(null);
  // Set when a button here opens auth, so the redirect below doesn't override its mode.
  const openingAuth = useRef(false);

  const filteredCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return cities;
    return cities.filter((city) => city.name.toLowerCase().includes(q));
  }, [cities, cityQuery]);

  const citySearchMiss = cityQuery.trim().length > 0 && filteredCities.length === 0;

  const cityGroups = useMemo(() => {
    const groups: { label: string; cities: typeof filteredCities }[] = [];
    for (const city of filteredCities) {
      const label = cityGroupLabel(city.state ?? CITY_STATE[city.name]);
      let group = groups.find((g) => g.label === label);
      if (!group) {
        group = { label, cities: [] };
        groups.push(group);
      }
      group.cities.push(city);
    }
    return groups;
  }, [filteredCities]);

  // Three city tiles per row inside the slide padding (Figma 111×96).
  const cityTileWidth = Math.floor((width - spacing.xl * 2 - spacing.sm * 2) / 3);
  const cityTileHeight = Math.round((cityTileWidth * 96) / 111);

  const activeIntentLabel =
    INTENT_OPTIONS[selectedRole].find((item) => item.id === activeIntent)?.label ?? "";

  const skipSlides = isHydrating || isLoggedIn || hasCompletedOnboarding === true;

  useEffect(() => {
    if (isHydrating) return;
    if (isLoggedIn) {
      router.replace((userRole === "broker" ? "/(dealer)" : "/(tabs)") as Href);
      return;
    }
    if (hasCompletedOnboarding && !openingAuth.current) {
      router.replace({ pathname: "/auth", params: { mode: "sign-in" } } as unknown as Href);
    }
  }, [isHydrating, isLoggedIn, hasCompletedOnboarding, userRole, router]);

  useEffect(() => {
    if (isHydrating || isLoggedIn || hasCompletedOnboarding) return;
    // First-run guests start on slide 1.
    setOnboardingStep(0);
    scrollRef.current?.scrollTo({ x: 0, animated: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHydrating, isLoggedIn, hasCompletedOnboarding]);

  const triggerHaptic = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // ignore on unsupported platforms
    }
  };

  const handleScroll = (event: any) => {
    const scrollOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollOffset / width);
    if (index !== currentSlide && index >= 0 && index <= 3) {
      setCurrentSlide(index);
      setOnboardingStep(index);
    }
  };

  const scrollToSlide = (index: number) => {
    triggerHaptic();
    scrollRef.current?.scrollTo({ x: index * width, animated: true });
    setCurrentSlide(index);
    setOnboardingStep(index);
  };

  const handleNext = () => {
    if (currentSlide < 3) {
      scrollToSlide(currentSlide + 1);
    }
  };

  const handlePrev = () => {
    if (currentSlide > 0) {
      scrollToSlide(currentSlide - 1);
    }
  };

  const handleSkip = () => {
    scrollToSlide(3);
  };

  const handleSelectCity = (cityName: string) => {
    triggerHaptic();
    setChosenCity(cityName);
    setSelectedCity(cityName);
  };

  const handleSelectRole = (role: "user" | "broker") => {
    triggerHaptic();
    setSelectedRole(role);
    setActiveIntent(role === "user" ? "buy_home" : "list_prop");
  };

  const goToAuth = (mode: "sign-in" | "sign-up") => {
    triggerHaptic();
    setPreferredRole(selectedRole);
    if (selectedRole === "user") {
      setPreferredPurpose(activeIntent === "rent" ? "rent" : activeIntent === "buy_home" ? "buy" : "all");
    } else {
      setPreferredPurpose("all");
    }
    setSelectedCity(chosenCity);
    openingAuth.current = true;
    setHasCompletedOnboarding(true);
    router.replace({
      pathname: "/auth",
      params: { mode, lockAuth: "1" },
    } as unknown as Href);
  };

  const handleFinish = () => {
    goToAuth("sign-up");
  };

  if (skipSlides) {
    return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  }

  const showChrome = currentSlide > 0;

  const chromeTopInset = insets.top + 56;
  const chromeBottomInset =
    Math.max(insets.bottom, spacing.md) + spacing.md + 56 + spacing.md + (currentSlide === 3 ? 36 : 0);

  return (
    <View style={styles.root}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        style={styles.pager}
      >
        {/* SLIDE 1: Full-bleed intro (Figma Onboarding 1 - Intro) */}
        <View style={[styles.intro, { width }]}>
          <Image source={figmaOnboarding.hero} style={StyleSheet.absoluteFill} contentFit="cover" />
          <VerticalGradient
            style={styles.introTopShade}
            stops={[
              { offset: 0, color: NIGHT, opacity: 0.65 },
              { offset: 1, color: NIGHT, opacity: 0 },
            ]}
          />
          <VerticalGradient
            style={styles.introBottomShade}
            stops={[
              { offset: 0, color: NIGHT, opacity: 0 },
              { offset: 0.3, color: NIGHT, opacity: 0.55 },
              { offset: 0.56, color: NIGHT, opacity: 1 },
              { offset: 1, color: NIGHT, opacity: 1 },
            ]}
          />

          <View style={[styles.introTopBar, { paddingTop: insets.top + spacing.md }]}>
            <Text style={styles.introBrand}>SqftGo</Text>
            <Pressable onPress={handleSkip} hitSlop={8} accessibilityRole="button" style={styles.introSkip}>
              <Text style={styles.introSkipText}>Skip</Text>
            </Pressable>
          </View>

          <View
            style={[styles.introMessage, { paddingBottom: Math.max(insets.bottom, spacing.md) + spacing.xl }]}
          >
            <ProgressDots total={4} index={0} />
            <Text style={styles.introTitle}>Discover verified properties</Text>
            <Text style={styles.introSubtitle}>Homes, plots and investments with transparent pricing.</Text>
            <View style={styles.introSpacer} />
            <Button label="Continue" onPress={handleNext} size="lg" fullWidth />
            <Pressable
              onPress={() => goToAuth("sign-in")}
              hitSlop={8}
              accessibilityRole="button"
              style={styles.introSignInRow}
            >
              <Text style={styles.introSignInPrompt}>Already have an account?</Text>
              <Text style={styles.introSignInLink}>Sign in</Text>
            </Pressable>
          </View>
        </View>

        {/* SLIDE 2: City selection grouped by state (Figma Onboarding 2 - City) */}
        <ScrollView
          style={{ width }}
          contentContainerStyle={[
            styles.slideContent,
            showChrome && { paddingTop: chromeTopInset, paddingBottom: chromeBottomInset },
          ]}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <View style={styles.heading}>
            <Text style={styles.title}>Select your primary city</Text>
            <Text style={styles.subtitle}>
              Search or pick a city to see local listings, market rates, and verified dealers.
            </Text>
          </View>

          <SearchField
            value={cityQuery}
            onChangeText={setCityQuery}
            placeholder="Search your city..."
            autoCorrect={false}
            autoCapitalize="words"
            accessibilityLabel="Search cities"
          />

          {citySearchMiss ? (
            <View style={styles.cityEmptyState}>
              <View style={styles.cityEmptyIconWrap}>
                <MapPinIcon size={22} color={colors.accent} />
              </View>
              <Text style={styles.cityEmptyTitle}>We&apos;ll reach {cityQuery.trim()} very soon</Text>
              <Text style={styles.cityEmptyBody}>
                That city isn&apos;t live on SqftGo yet. Clear the search and pick a nearby city for now
                — we&apos;ll notify you when we expand there.
              </Text>
            </View>
          ) : (
            cityGroups.map((group) => (
              <View key={group.label} style={styles.cityGroup}>
                <View style={styles.cityGroupHeader}>
                  <Text style={styles.cityGroupTitle}>{group.label}</Text>
                  <Text style={styles.cityGroupCount}>
                    {group.cities.length} {group.cities.length === 1 ? "city" : "cities"}
                  </Text>
                </View>
                <View style={styles.cityGrid}>
                  {group.cities.map((city) => (
                    <CityTile
                      key={city.name}
                      name={city.name}
                      image={figmaCityImage(city.name) ?? null}
                      cropTop={figmaCityCropTop(city.name)}
                      selected={chosenCity.toLowerCase() === city.name.toLowerCase()}
                      onPress={() => handleSelectCity(city.name)}
                      width={cityTileWidth}
                      height={cityTileHeight}
                    />
                  ))}
                </View>
              </View>
            ))
          )}
        </ScrollView>

        {/* SLIDE 3: Role & primary goal (Figma Onboarding 3 - Goal) */}
        <ScrollView
          style={{ width }}
          contentContainerStyle={[
            styles.slideContent,
            showChrome && { paddingTop: chromeTopInset, paddingBottom: chromeBottomInset },
          ]}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled
        >
          <View style={styles.heading}>
            <Text style={styles.title}>How will you use SqftGo?</Text>
            <Text style={styles.subtitle}>Pick your role and main goal in {chosenCity}.</Text>
          </View>

          <SegmentedControl
            segments={[
              { value: "user", label: "Customer" },
              { value: "broker", label: "Dealer" },
            ]}
            value={selectedRole}
            onChange={handleSelectRole}
          />

          <View style={styles.goalList}>
            <Text style={styles.sectionLabel}>Primary goal</Text>
            {INTENT_OPTIONS[selectedRole].map((item) => (
              <GoalCard
                key={item.id}
                title={item.label}
                description={item.desc}
                icon={item.icon}
                selected={activeIntent === item.id}
                onPress={() => {
                  triggerHaptic();
                  setActiveIntent(item.id);
                }}
              />
            ))}
          </View>
        </ScrollView>

        {/* SLIDE 4: Ready state (Figma Onboarding 4 - Summary) */}
        <ScrollView
          style={{ width }}
          contentContainerStyle={[
            styles.slideContent,
            styles.summaryContent,
            showChrome && { paddingTop: chromeTopInset, paddingBottom: chromeBottomInset },
          ]}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled
        >
          <View style={styles.summaryHero}>
            <Image source={figmaOnboarding.summaryHero} style={StyleSheet.absoluteFill} contentFit="cover" />
            <View style={[styles.heroPill, styles.heroPillTop]}>
              <MapPinIcon size={20} color={colors.primary} />
              <Text style={styles.heroPillText}>{chosenCity}</Text>
            </View>
            <View style={[styles.heroPill, styles.heroPillBottom]}>
              <ShieldCheckIcon size={20} color={colors.success} />
              <Text style={styles.heroPillText}>Verified local market</Text>
            </View>
          </View>

          <View style={styles.heading}>
            <Text style={styles.title}>You&apos;re set for {chosenCity}</Text>
            <Text style={styles.subtitle}>
              {selectedRole === "broker" ? "Dealer" : "Customer"} workspace · {activeIntentLabel}
            </Text>
          </View>

          <View style={styles.benefits}>
            <BenefitRow
              icon={MapPinIcon}
              title={`Local to ${chosenCity}`}
              body="Listings, dealers, and pricing tuned to your selected city"
            />
            <View style={styles.dividerWrap}>
              <View style={styles.divider} />
            </View>
            <BenefitRow
              icon={selectedRole === "broker" ? TrendingUpIcon : PhoneCallIcon}
              title={selectedRole === "broker" ? "Lead-ready tools" : "Direct dealer connect"}
              body={
                selectedRole === "broker"
                  ? "Publish listings, track inquiries, and manage site visits"
                  : "WhatsApp, call, and book visits with verified local agents"
              }
            />
            <View style={styles.dividerWrap}>
              <View style={styles.divider} />
            </View>
            <BenefitRow
              icon={ShieldCheckIcon}
              title="Trusted workspace"
              body={`Create your account next to save preferences and unlock ${chosenCity}`}
            />
          </View>
        </ScrollView>
      </ScrollView>

      {showChrome ? (
        <>
          <GlassChrome edge="top">
            <AppHeader
              chromeless
              type="step"
              progress={{ step: currentSlide + 1, total: 4 }}
              onBack={handlePrev}
              actionLabel={currentSlide < 3 ? "Skip" : undefined}
              onAction={currentSlide < 3 ? handleSkip : undefined}
            />
          </GlassChrome>
          <GlassChrome edge="bottom">
            <View style={styles.glassFooter}>
              {currentSlide === 3 ? (
                <>
                  <Button
                    label={selectedRole === "broker" ? "Create dealer account" : `Continue with ${chosenCity}`}
                    onPress={handleFinish}
                    size="lg"
                    fullWidth
                  />
                  <Pressable
                    onPress={() => goToAuth("sign-in")}
                    hitSlop={8}
                    accessibilityRole="button"
                    style={styles.signInRow}
                  >
                    <Text style={styles.signInPrompt}>Already have an account? </Text>
                    <Text style={styles.signInLink}>Sign in</Text>
                  </Pressable>
                </>
              ) : (
                <Button
                  label={currentSlide === 1 ? `Continue with ${chosenCity}` : "Continue"}
                  onPress={handleNext}
                  size="lg"
                  fullWidth
                  disabled={currentSlide === 1 && citySearchMiss}
                />
              )}
            </View>
          </GlassChrome>
        </>
      ) : null}
    </View>
  );
}

/** Figma Row/List inside the "You're set" benefits card. */
function BenefitRow({
  icon: Icon,
  title,
  body,
}: {
  icon: typeof HomeIcon;
  title: string;
  body: string;
}) {
  return (
    <View style={styles.benefitRow}>
      <View style={styles.benefitIcon}>
        <Icon size={20} color={colors.primary} />
      </View>
      <View style={styles.benefitCopy}>
        <Text style={styles.benefitTitle}>{title}</Text>
        <Text style={styles.benefitBody}>{body}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  pager: { flex: 1 },

  // Intro
  intro: { flex: 1, backgroundColor: NIGHT },
  introTopShade: { position: "absolute", top: 0, left: 0, right: 0, height: 220 },
  introBottomShade: { position: "absolute", left: 0, right: 0, bottom: 0, height: "64.5%" },
  introTopBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xxl,
  },
  introBrand: { fontFamily: fonts.logo, fontSize: 22, color: colors.onPrimary },
  introSkip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
  },
  introSkipText: { fontFamily: fonts.sansRegular, fontSize: 14, lineHeight: 22, color: colors.onPrimary },
  introMessage: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.xxl,
    gap: spacing.lg,
  },
  introTitle: { fontFamily: fonts.sansBold, fontSize: 36, lineHeight: 42, fontWeight: "700", color: colors.onPrimary },
  introSubtitle: { ...type.body, color: "rgba(255, 255, 255, 0.82)" },
  introSpacer: { height: 4 },
  introSignInRow: { flexDirection: "row", justifyContent: "center", gap: 6 },
  introSignInPrompt: { fontFamily: fonts.sansRegular, fontSize: 14, lineHeight: 20, color: "rgba(255, 255, 255, 0.75)" },
  introSignInLink: {
    fontFamily: fonts.sansRegular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.onPrimary,
    textDecorationLine: "underline",
  },

  // Shared slide layout
  slideContent: {
    paddingTop: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
    gap: spacing.xl,
  },
  heading: { gap: spacing.sm },
  title: { ...type.hero, color: colors.ink },
  subtitle: { ...type.body, color: colors.inkMuted },
  sectionLabel: { ...type.labelStrong, color: colors.ink },

  // City
  cityGroup: { gap: spacing.sm },
  cityGroupHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  cityGroupTitle: { ...type.labelStrong, color: colors.ink },
  cityGroupCount: { ...type.caption, color: colors.inkMuted },
  cityGrid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  cityEmptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  cityEmptyIconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    marginBottom: spacing.xs,
  },
  cityEmptyTitle: { ...type.emphasis, color: colors.ink, textAlign: "center" },
  cityEmptyBody: { ...type.caption, color: colors.inkMuted, textAlign: "center", maxWidth: 300 },

  // Goal
  goalList: { gap: spacing.md },

  // Summary
  summaryContent: { paddingTop: spacing.sm },
  summaryHero: {
    height: 208,
    borderRadius: radius.xl,
    borderCurve: "continuous",
    overflow: "hidden",
    backgroundColor: colors.surfaceSubtle,
  },
  heroPill: {
    position: "absolute",
    left: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  heroPillTop: { top: spacing.md },
  heroPillBottom: { bottom: spacing.md },
  heroPillText: { ...type.labelS, color: colors.ink },
  benefits: {
    paddingVertical: spacing.xs,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  benefitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
  },
  benefitIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    borderCurve: "continuous",
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  benefitCopy: { flex: 1, gap: spacing.xxs },
  benefitTitle: { ...type.labelStrong, color: colors.ink },
  benefitBody: { ...type.caption, color: colors.inkMuted },
  dividerWrap: { paddingHorizontal: spacing.lg },
  divider: { height: 1, backgroundColor: colors.border },

  glassFooter: {
    paddingTop: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
    gap: spacing.md,
    alignItems: "center",
  },
  signInRow: { flexDirection: "row", justifyContent: "center", alignItems: "center" },
  signInPrompt: { ...type.label, color: colors.inkMuted },
  signInLink: { ...type.label, color: colors.accent },
});
