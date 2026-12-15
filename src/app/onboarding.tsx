import {
  Building2,
  Calendar,
  ChevronLeft,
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
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ds/Button";
import { CityTile } from "@/components/ds/CityTile";
import { GoalCard } from "@/components/ds/GoalCard";
import { ProgressDots } from "@/components/ds/ProgressDots";
import { SearchField } from "@/components/ds/SearchField";
import { SegmentedControl } from "@/components/ds/SegmentedControl";
import { figmaCityImage, figmaOnboarding } from "@/constants/figma-assets";
import { useApp } from "@/context/AppContext";
import { useCities } from "@/hooks/use-cities";
import { colors, fonts, radius, shadow, spacing, touchTarget, type } from "@/theme/tokens";

const ChevronLeftIcon = ChevronLeft as any;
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

  const scrollRef = useRef<ScrollView>(null);
  // Set when a button here opens auth, so the redirect below doesn't override its mode.
  const openingAuth = useRef(false);

  const filteredCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return cities;
    return cities.filter((city) => city.name.toLowerCase().includes(q));
  }, [cities, cityQuery]);

  const citySearchMiss = cityQuery.trim().length > 0 && filteredCities.length === 0;

  const chosenCityImage = useMemo(() => {
    const match = cities.find((c) => c.name.toLowerCase() === chosenCity.toLowerCase());
    return match?.image ?? cities[0]?.image ?? "";
  }, [cities, chosenCity]);

  // Three city tiles per row inside the slide padding.
  const cityTileWidth = Math.floor((width - spacing.xl * 2 - spacing.sm * 2) / 3);

  const activeIntentLabel =
    INTENT_OPTIONS[selectedRole].find((item) => item.id === activeIntent)?.label ?? "";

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
    router.push({ pathname: "/auth", params: { mode } } as unknown as Href);
  };

  const handleFinish = () => {
    goToAuth("sign-up");
  };

  const showChrome = currentSlide > 0;

  return (
    <View style={styles.safeArea}>
      {showChrome ? (
        <SafeAreaView edges={["top"]} style={styles.chromeTop}>
          <View style={styles.topHeader}>
            <View style={styles.headerSide}>
              <Pressable
                onPress={handlePrev}
                style={styles.headerIconBtn}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Previous step"
              >
                <ChevronLeftIcon size={18} color={colors.ink} />
              </Pressable>
            </View>

            <View
              style={styles.progressBarTrack}
              accessibilityRole="progressbar"
              accessibilityLabel={`Step ${currentSlide + 1} of 4`}
            >
              {[0, 1, 2, 3].map((step) => (
                <View
                  key={step}
                  style={[styles.progressSegment, currentSlide >= step && styles.progressSegmentActive]}
                />
              ))}
            </View>

            <View style={[styles.headerSide, styles.headerSideEnd]}>
              {currentSlide < 3 ? (
                <Pressable onPress={handleSkip} style={styles.skipBtn} hitSlop={8} accessibilityRole="button">
                  <Text style={styles.skipText}>Skip</Text>
                </Pressable>
              ) : (
                <Pressable
                  onPress={() => goToAuth("sign-in")}
                  style={styles.skipBtn}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Sign in"
                >
                  <Text style={styles.skipText}>Sign in</Text>
                </Pressable>
              )}
            </View>
          </View>
        </SafeAreaView>
      ) : null}

      {/* Main Slide Carousel */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        style={styles.scrollStyle}
      >
        {/* SLIDE 1: Full-bleed intro (Figma Onboarding 1) */}
        <View style={[styles.introBleed, { width }]}>
          <Image source={figmaOnboarding.hero} style={StyleSheet.absoluteFill} contentFit="cover" />
          <View style={styles.introTopShade} />
          <View style={styles.introBottomShade} />

          <SafeAreaView edges={["top"]} style={styles.introTopBar}>
            <Text style={styles.introBrand}>SqftGo</Text>
            <Pressable onPress={handleSkip} hitSlop={8} accessibilityRole="button" style={styles.introSkip}>
              <Text style={styles.introSkipText}>Skip</Text>
            </Pressable>
          </SafeAreaView>

          <View style={[styles.introMessage, { paddingBottom: Math.max(insets.bottom, spacing.xl) }]}>
            <ProgressDots total={4} index={0} />
            <Text style={styles.introTitle}>Discover verified properties</Text>
            <Text style={styles.introSubtitle}>
              Homes, plots and investments with transparent pricing.
            </Text>
            <Button label="Continue" onPress={handleNext} fullWidth />
            <Pressable
              onPress={() => goToAuth("sign-in")}
              hitSlop={8}
              accessibilityRole="button"
              style={styles.signInRow}
            >
              <Text style={styles.introSignInPrompt}>Already have an account?</Text>
              <Text style={styles.introSignInLink}>Sign in</Text>
            </Pressable>
          </View>
        </View>

        {/* SLIDE 2: City selection with full-catalog search */}
        <View style={[styles.slideContainer, { width }]}>
          <View style={styles.citySlideContent}>
            <View style={styles.stepHeaderBox}>
              <Text style={styles.slideTitle}>Select your primary city</Text>
              <Text selectable style={styles.slideSubtitle}>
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
                <Text style={styles.cityEmptyTitle}>
                  We&apos;ll reach {cityQuery.trim()} very soon
                </Text>
                <Text style={styles.cityEmptyBody}>
                  That city isn&apos;t live on SqftGo yet. Clear the search and pick a nearby city for now
                  — we&apos;ll notify you when we expand there.
                </Text>
              </View>
            ) : (
              <ScrollView
                style={styles.cityResultsScroll}
                contentContainerStyle={styles.citiesGridContainer}
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
              >
                {filteredCities.map((city) => {
                  const isSelected = chosenCity.toLowerCase() === city.name.toLowerCase();
                  const local = figmaCityImage(city.name);
                  return (
                    <CityTile
                      key={city.name}
                      name={city.name}
                      image={local ?? city.image}
                      selected={isSelected}
                      onPress={() => handleSelectCity(city.name)}
                      width={cityTileWidth}
                      height={Math.round(cityTileWidth * 0.86)}
                    />
                  );
                })}
              </ScrollView>
            )}
          </View>
        </View>

        {/* SLIDE 3: Role & primary goal — same selection language as auth */}
        <View style={[styles.slideContainer, { width }]}>
          <ScrollView
            style={styles.roleSlideScroll}
            contentContainerStyle={styles.roleSlideContent}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.stepHeaderBox}>
              <Text style={styles.slideTitle}>How will you use SqftGo?</Text>
              <Text selectable style={styles.slideSubtitle}>
                Pick your role and main goal in {chosenCity}.
              </Text>
            </View>

            <SegmentedControl
              segments={[
                { value: "user", label: "Customer" },
                { value: "broker", label: "Dealer" },
              ]}
              value={selectedRole}
              onChange={handleSelectRole}
            />

            <Text style={[styles.sectionLabel, styles.sectionLabelSpaced]}>Primary goal</Text>
            <View style={styles.intentList}>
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
        </View>

        {/* SLIDE 4: City-backed ready state */}
        <View style={[styles.slideContainer, { width }]}>
          <ScrollView
            style={styles.roleSlideScroll}
            contentContainerStyle={styles.summarySlideContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
          >
            <View
              style={styles.summaryHeroBox}
            >
              {figmaCityImage(chosenCity) || chosenCityImage ? (
                <Image
                  source={
                    figmaCityImage(chosenCity)
                      ? figmaCityImage(chosenCity)
                      : { uri: chosenCityImage }
                  }
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                  transition={200}
                />
              ) : null}
              <View style={styles.imageOverlayGradient} />
              <View style={styles.summaryCityPill}>
                <MapPinIcon size={14} color={colors.primary} />
                <Text style={styles.heroBadgeText}>{chosenCity}</Text>
              </View>
              <View style={styles.summaryTrustPill}>
                <ShieldCheckIcon size={14} color={colors.success} />
                <Text style={styles.summaryTrustPillText}>Verified local market</Text>
              </View>
            </View>

            <View style={styles.stepHeaderBox}>
              <Text style={styles.slideTitle}>You&apos;re set for {chosenCity}</Text>
              <Text selectable style={styles.slideSubtitle}>
                {selectedRole === "broker" ? "Dealer" : "Customer"} workspace · {activeIntentLabel}
              </Text>
            </View>

            <View style={styles.summaryCard}>
              <View style={styles.summaryList}>
                <View style={styles.summaryItem}>
                  <View style={styles.summaryIconBox}>
                    <MapPinIcon size={18} color={colors.primary} />
                  </View>
                  <View style={styles.summaryItemText}>
                    <Text style={styles.summaryItemTitle}>Local to {chosenCity}</Text>
                    <Text style={styles.summaryItemDesc}>
                      Listings, dealers, and pricing tuned to your selected city
                    </Text>
                  </View>
                </View>

                <View style={styles.summaryItem}>
                  <View style={styles.summaryIconBox}>
                    {selectedRole === "broker" ? (
                      <TrendingUpIcon size={18} color={colors.primary} />
                    ) : (
                      <PhoneCallIcon size={18} color={colors.primary} />
                    )}
                  </View>
                  <View style={styles.summaryItemText}>
                    <Text style={styles.summaryItemTitle}>
                      {selectedRole === "broker" ? "Lead-ready tools" : "Direct dealer connect"}
                    </Text>
                    <Text style={styles.summaryItemDesc}>
                      {selectedRole === "broker"
                        ? "Publish listings, track inquiries, and manage site visits"
                        : "WhatsApp, call, and book visits with verified local agents"}
                    </Text>
                  </View>
                </View>

                <View style={styles.summaryItem}>
                  <View style={styles.summaryIconBox}>
                    <ShieldCheckIcon size={18} color={colors.success} />
                  </View>
                  <View style={styles.summaryItemText}>
                    <Text style={styles.summaryItemTitle}>Trusted workspace</Text>
                    <Text style={styles.summaryItemDesc}>
                      Create your account next to save preferences and unlock {chosenCity}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </ScrollView>
        </View>
      </ScrollView>

      {/* Bottom Fixed Action Bar — hidden on full-bleed intro */}
      {showChrome ? (
        <View
          style={[
            styles.bottomControlBar,
            { paddingBottom: Math.max(insets.bottom, spacing.md) },
          ]}
        >
          {currentSlide === 3 ? (
            <View style={styles.bottomActions}>
              <Button
                label={
                  selectedRole === "broker"
                    ? "Create dealer account"
                    : `Continue with ${chosenCity}`
                }
                onPress={handleFinish}
                fullWidth
              />
              <Pressable
                onPress={() => goToAuth("sign-in")}
                hitSlop={8}
                accessibilityRole="button"
                style={styles.signInRow}
              >
                <Text style={styles.signInPrompt}>Already have an account?</Text>
                <Text style={styles.signInLink}>Sign in</Text>
              </Pressable>
            </View>
          ) : (
            <Button
              label={currentSlide === 1 ? `Continue with ${chosenCity}` : "Continue"}
              onPress={handleNext}
              fullWidth
              disabled={currentSlide === 1 && citySearchMiss}
            />
          )}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  chromeTop: {
    backgroundColor: colors.bg,
  },
  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  headerSide: {
    width: 72,
    height: touchTarget,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  headerSideEnd: {
    alignItems: "flex-end",
  },
  headerIconBtn: {
    width: touchTarget,
    height: touchTarget,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  progressBarTrack: {
    flex: 1,
    flexDirection: "row",
    gap: 4,
    height: 4,
  },
  progressSegment: {
    flex: 1,
    height: "100%",
    backgroundColor: colors.border,
    borderRadius: radius.full,
  },
  progressSegmentActive: {
    backgroundColor: colors.primary,
  },
  skipBtn: {
    paddingVertical: spacing.sm,
    paddingLeft: spacing.sm,
  },
  skipText: {
    ...type.label,
    color: colors.inkSecondary,
  },
  scrollStyle: {
    flex: 1,
  },
  slideContainer: {
    flex: 1,
    paddingHorizontal: spacing.xl,
  },
  introBleed: {
    flex: 1,
    backgroundColor: colors.ink,
  },
  introTopShade: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 220,
    backgroundColor: "rgba(28, 37, 48, 0.35)",
  },
  introBottomShade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "55%",
    backgroundColor: "rgba(28, 37, 48, 0.62)",
  },
  introTopBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.sm,
  },
  introBrand: {
    fontFamily: fonts.logo,
    fontSize: 22,
    color: colors.onPrimary,
  },
  introSkip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: "rgba(255,255,255,0.16)",
  },
  introSkipText: {
    ...type.label,
    color: colors.onPrimary,
  },
  introMessage: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.xxl,
    gap: spacing.md,
  },
  introTitle: {
    ...type.display,
    fontSize: 32,
    lineHeight: 38,
    color: colors.onPrimary,
  },
  introSubtitle: {
    ...type.body,
    color: colors.onPrimaryMuted,
    marginBottom: spacing.sm,
  },
  introSignInPrompt: {
    ...type.caption,
    color: colors.onPrimaryMuted,
  },
  introSignInLink: {
    ...type.caption,
    fontFamily: fonts.sansSemiBold,
    fontWeight: "600",
    color: colors.onPrimary,
  },
  imageOverlayGradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(17, 24, 39, 0.18)",
  },
  heroBadgeText: {
    ...type.caption,
    fontFamily: fonts.sansMedium,
    color: colors.ink,
  },
  slideTitle: {
    ...type.hero,
    color: colors.ink,
    marginBottom: spacing.sm,
  },
  slideSubtitle: {
    ...type.body,
    color: colors.inkMuted,
  },
  stepHeaderBox: {
    marginBottom: spacing.lg,
  },
  citySlideContent: {
    flex: 1,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  citySearchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    minHeight: touchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  citySearchInput: {
    flex: 1,
    ...type.body,
    color: colors.ink,
    paddingVertical: spacing.sm,
  },
  citySearchClear: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceSubtle,
  },
  cityResultsScroll: {
    flex: 1,
    minHeight: 0,
  },
  citiesGridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    // Keep last row fully clear of the fixed Continue bar
    paddingBottom: touchTarget + spacing.xxl,
  },
  roleSlideScroll: {
    flex: 1,
  },
  roleSlideContent: {
    flexGrow: 1,
    paddingTop: spacing.sm,
    paddingBottom: spacing["3xl"],
    gap: spacing.sm,
  },
  summarySlideContent: {
    flexGrow: 1,
    paddingTop: spacing.sm,
    paddingBottom: spacing["3xl"],
    gap: spacing.md,
  },
  sectionLabel: {
    ...type.label,
    color: colors.inkSecondary,
    alignSelf: "flex-start",
  },
  sectionLabelSpaced: {
    marginTop: spacing.md,
  },
  intentList: {
    width: "100%",
    gap: spacing.sm,
  },
  intentRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  intentRowSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  summaryHeroBox: {
    flex: 1,
    minHeight: 180,
    borderRadius: radius.xl,
    overflow: "hidden",
    backgroundColor: colors.primary,
  },
  summaryCityPill: {
    position: "absolute",
    top: spacing.sm,
    left: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryTrustPill: {
    position: "absolute",
    bottom: spacing.sm,
    right: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryTrustPillText: {
    ...type.caption,
    fontFamily: fonts.sansMedium,
    color: colors.ink,
  },
  cityEmptyState: {
    flex: 1,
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
  cityEmptyTitle: {
    ...type.emphasis,
    color: colors.ink,
    textAlign: "center",
  },
  cityEmptyBody: {
    ...type.caption,
    color: colors.inkMuted,
    textAlign: "center",
    maxWidth: 300,
    lineHeight: 18,
  },
  cityCard: {
    height: 104,
    borderRadius: radius.md,
    overflow: "hidden",
    position: "relative",
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.primary,
  },
  cityCardSelected: {
    borderColor: colors.accent,
  },
  cityCardDisabled: {
    opacity: 0.55,
  },
  cityImg: {
    width: "100%",
    height: "100%",
  },
  cityOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(17, 24, 39, 0.35)",
  },
  cityDisabledOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(17, 24, 39, 0.55)",
  },
  cityNameText: {
    position: "absolute",
    bottom: spacing.sm,
    left: spacing.sm,
    color: colors.onAccent,
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
  },
  cityNameTextDisabled: {
    position: "absolute",
    bottom: spacing.sm,
    left: spacing.sm,
    color: colors.onAccent,
    fontFamily: fonts.sansMedium,
    fontSize: 13,
  },
  cityCheckBadge: {
    position: "absolute",
    top: spacing.xs,
    right: spacing.xs,
    width: 20,
    height: 20,
    borderRadius: radius.xs,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  comingSoonBadge: {
    position: "absolute",
    top: spacing.xs,
    right: spacing.xs,
    backgroundColor: "rgba(255, 255, 255, 0.90)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  comingSoonText: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    color: colors.inkSecondary,
  },
  roleRadioIndicator: {
    width: 18,
    height: 18,
    borderRadius: radius.xs,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  roleRadioIndicatorActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  intentIconCircle: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSubtle,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  intentIconCircleSelected: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentBorder,
  },
  intentCardTextWrapper: {
    flex: 1,
    gap: 2,
  },
  intentCardTitle: {
    ...type.emphasis,
    fontSize: 14,
    color: colors.ink,
  },
  intentCardTitleSelected: {
    color: colors.accent,
  },
  intentCardDesc: {
    ...type.caption,
    color: colors.inkMuted,
    lineHeight: 16,
  },
  summaryCard: {
    width: "100%",
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    boxShadow: shadow.card,
    gap: spacing.md,
  },
  summaryBadgePill: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    marginBottom: spacing.xs,
  },
  summaryBadgeText: {
    ...type.caption,
    fontFamily: fonts.sansMedium,
    color: colors.primary,
  },
  highlightText: {
    fontFamily: fonts.sansSemiBold,
    color: colors.ink,
  },
  summaryList: {
    gap: spacing.md,
  },
  summaryItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  summaryIconBox: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceSubtle,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryItemText: {
    flex: 1,
    gap: 2,
  },
  summaryItemTitle: {
    ...type.emphasis,
    fontSize: 14,
    color: colors.ink,
  },
  summaryItemDesc: {
    ...type.caption,
    color: colors.inkMuted,
    lineHeight: 16,
  },
  bottomControlBar: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    backgroundColor: colors.bg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  bottomActions: {
    gap: spacing.md,
  },
  signInRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: spacing.xs,
    paddingBottom: spacing.xs,
  },
  signInPrompt: {
    ...type.body,
    color: colors.inkMuted,
  },
  signInLink: {
    ...type.label,
    color: colors.accent,
    fontFamily: fonts.sansSemiBold,
  },
});
