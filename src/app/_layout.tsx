import { useEffect, useRef } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { DefaultTheme, Stack, ThemeProvider, usePathname, useRouter, type Href } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { NavigationBar } from "expo-navigation-bar";
import * as SystemUI from "expo-system-ui";
import "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Platform, View } from "react-native";

import { useFonts, Fredoka_600SemiBold } from "@expo-google-fonts/fredoka";
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";

import { AuthGateProvider } from "@/components/ds/AuthGate";
import { ToastProvider } from "@/components/ds/Toast";
import { AppAlertProvider, appAlert } from "@/components/ui/app-alert";
import { AuthErrorScreen } from "@/components/ui/auth-error";
import { AuthLoadingScreen } from "@/components/ui/auth-loading";
import { MaintenanceScreen } from "@/components/ui/maintenance-screen";
import { AppProvider, useApp } from "@/context/AppContext";
import { ShortlistProvider } from "@/context/ShortlistContext";
import { queryClient } from "@/lib/query-client";
import { colors } from "@/theme/tokens";

SplashScreen.preventAutoHideAsync().catch(() => {});
SystemUI.setBackgroundColorAsync(colors.surface).catch(() => {});

export const unstable_settings = {
  /**
   * Initial route while the stack mounts. Onboarding self-skips when
   * hasCompletedOnboarding or a restored session is present.
   */
  anchor: "onboarding",
};

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.bg,
    card: colors.surface,
    primary: colors.accent,
    text: colors.ink,
    border: colors.border,
  },
};

function RootLayoutNav() {
  const router = useRouter();
  const wasLoggedInRef = useRef(false);
  const didBootstrapRoute = useRef(false);
  const [fontsLoaded] = useFonts({
    Fredoka_600SemiBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  const {
    isLoggedIn,
    userRole,
    needsMobileVerification,
    isHydrating,
    hasCompletedOnboarding,
    authStatus,
    authError,
    retryAuthCheck,
    maintenanceMode,
    platformSettings,
    sessionNotice,
    clearSessionNotice,
  } = useApp();

  const pathname = usePathname();
  const isDealer = isLoggedIn && userRole === "broker";
  const isBuyer = isLoggedIn && userRole !== "broker";

  // Stack's `anchor` is onboarding. Send returning users away before that slide paints,
  // and keep the splash up until this first route is chosen.
  useEffect(() => {
    if (isHydrating || !fontsLoaded) return;
    if (didBootstrapRoute.current) return;
    didBootstrapRoute.current = true;

    if (isLoggedIn) {
      router.replace((userRole === "broker" ? "/(dealer)" : "/(tabs)") as Href);
    } else if (hasCompletedOnboarding) {
      router.replace({ pathname: "/auth", params: { mode: "sign-in" } } as unknown as Href);
    }
    SplashScreen.hideAsync().catch(() => {});
  }, [isHydrating, fontsLoaded, isLoggedIn, hasCompletedOnboarding, userRole, router]);

  // Explicit fallback: when the session ends, leave protected routes for sign-in.
  useEffect(() => {
    if (isHydrating) return;
    if (wasLoggedInRef.current && !isLoggedIn) {
      router.replace({ pathname: "/auth", params: { mode: "sign-in" } } as unknown as Href);
    }
    wasLoggedInRef.current = isLoggedIn;
  }, [isHydrating, isLoggedIn, router]);

  useEffect(() => {
    if (isHydrating || !isLoggedIn || !needsMobileVerification) return;
    if (pathname === "/auth/verify-mobile") return;
    router.replace("/auth/verify-mobile" as Href);
  }, [isHydrating, isLoggedIn, needsMobileVerification, pathname, router]);

  useEffect(() => {
    if (!sessionNotice) return;
    appAlert("Signed out", sessionNotice);
    clearSessionNotice();
  }, [sessionNotice, clearSessionNotice]);

  if (isHydrating || !fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  }

  if (authStatus === "error") {
    return <AuthErrorScreen message={authError || undefined} onRetry={retryAuthCheck} />;
  }

  if (authStatus === "checking") {
    return <AuthLoadingScreen />;
  }

  if (maintenanceMode) {
    return <MaintenanceScreen supportEmail={platformSettings.supportEmail} onRetry={retryAuthCheck} />;
  }

  return (
    <ThemeProvider value={navTheme}>
      <AuthGateProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: Platform.OS === "android" ? "slide_from_right" : "default",
            contentStyle: { backgroundColor: colors.bg },
          }}
        >
          {/*
            Always registered. On logout, Protected removes the app shell and Expo
            falls back to the first available screen / anchor — these must not be
            dynamic routes (e.g. legal/[doc]) or guest-only Protected screens.
          */}
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="auth/index" />
          <Stack.Screen name="auth/verify-mobile" />
          <Stack.Screen name="auth/forgot-password" />
          <Stack.Screen name="auth/callback" />
          <Stack.Screen name="legal/[doc]" />
          <Stack.Screen name="help" />

          {/* Role-split shells avoid (tabs)↔(dealer) Redirect races on logout. */}
          <Stack.Protected guard={isBuyer}>
            <Stack.Screen name="(tabs)" />
          </Stack.Protected>

          <Stack.Protected guard={isDealer}>
            <Stack.Screen name="(dealer)" />
          </Stack.Protected>

          {/* Signed-in marketplace + account surfaces. */}
          <Stack.Protected guard={isLoggedIn}>
            <Stack.Screen name="property/[id]" />
            <Stack.Screen name="broker/[id]" />
            <Stack.Screen name="brokers" />
            <Stack.Screen name="service/[id]" />
            <Stack.Screen name="projects" />
            <Stack.Screen name="project/[id]" />
            <Stack.Screen name="destinations" />
            <Stack.Screen name="destinations/[slug]" />
            <Stack.Screen name="listings" />
            <Stack.Screen name="broker-listings/[id]" />
            <Stack.Screen name="wedding-venues/[slug]" />
            <Stack.Screen name="venue/[id]" />
            <Stack.Screen
              name="venue/enquire/[id]"
              options={{ presentation: "transparentModal", animation: "fade" }}
            />
            <Stack.Screen name="venue/enquiry-sent" />
            <Stack.Screen
              name="photos"
              options={{ presentation: "fullScreenModal", animation: "fade" }}
            />
            <Stack.Screen name="services/booking-sent" />
            <Stack.Screen name="post-property" options={{ presentation: "fullScreenModal" }} />
            <Stack.Screen name="edit-property/[id]" />
            <Stack.Screen name="subscription" />
            <Stack.Screen name="dealer-settings" />
            <Stack.Screen name="dealer-preferences" />
            <Stack.Screen name="dealer-drafts" />
            <Stack.Screen name="dealer-register" />
            <Stack.Screen name="dealer-pending" />
            <Stack.Screen name="dealer-kyc" />
            <Stack.Screen name="my-visits" />
            <Stack.Screen name="my-inquiries" />
            <Stack.Screen name="my-listings" />
            <Stack.Screen name="shortlist" />
            <Stack.Screen name="my-service-bookings" />
            <Stack.Screen name="dealer-projects" />
            <Stack.Screen name="post-project" options={{ presentation: "fullScreenModal" }} />
            <Stack.Screen name="edit-project/[id]" />
            <Stack.Screen name="manage-visits" />
            <Stack.Screen name="settings/index" />
            <Stack.Screen name="settings/profile" />
            <Stack.Screen name="settings/password" />
            <Stack.Screen name="services/register" />
            <Stack.Screen name="services/manage" />
            <Stack.Screen name="services/dashboard" />
            <Stack.Screen name="services/bookings" />
            <Stack.Screen name="services/booking/[id]" />
            <Stack.Screen name="services/availability" />
            <Stack.Screen name="services/catalog" />
            <Stack.Screen name="services/customers" />
            <Stack.Screen name="services/notifications" />
            <Stack.Screen name="services/settings" />
          </Stack.Protected>
        </Stack>
      </AuthGateProvider>
      <StatusBar style="dark" />
      {Platform.OS === "android" ? <NavigationBar style="dark" /> : null}
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.surface }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <AppAlertProvider>
            <ToastProvider>
              <AppProvider>
                <ShortlistProvider>
                  <RootLayoutNav />
                </ShortlistProvider>
              </AppProvider>
            </ToastProvider>
          </AppAlertProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
