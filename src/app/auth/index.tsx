import { Image } from "expo-image";
import { handleClientError } from "@/lib/handle-client-error";
import { Redirect, useLocalSearchParams, useRouter, type Href } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppHeader } from "@/components/ds/AppHeader";
import { CityField } from "@/components/ds/CityField";

import { Button } from "@/components/ds/Button";
import { KeyboardScrollProvider } from "@/components/ds/keyboard-scroll";
import { SegmentedControl } from "@/components/ds/SegmentedControl";
import { TextField } from "@/components/ds/TextField";
import { appAlert } from "@/components/ui/app-alert";
import { MapPin } from "@/components/ui/icons";
import { figmaOnboarding } from "@/constants/figma-assets";
import { useApp } from "@/context/AppContext";
import { useCities } from "@/hooks/use-cities";
import { useEnsureInputVisible } from "@/hooks/use-ensure-input-visible";
import { userFacingError } from "@/lib/errors";
import type { ScrollViewInstance, TextInputInstance } from "@/lib/rn-instances";
import { COUNTRY_CODES, formatMobile, nationalDigits, validateMobile } from "@/lib/phone";
import type { AuthPortal } from "@/lib/service-access";
import { colors, fonts, radius, spacing, touchTarget, type } from "@/theme/tokens";

type Mode = "sign-in" | "sign-up";
type LoginType = AuthPortal;
type SignInChannel = "email" | "mobile";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE_LENGTH = 6;

function modeFromParam(raw?: string | string[]): Mode {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value === "sign-up" ? "sign-up" : "sign-in";
}

function paramFlag(raw?: string | string[]): boolean {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value === "1" || value === "true";
}

export default function AuthScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: string | string[]; lockAuth?: string | string[] }>();
  const { cities } = useCities();
  const {
    isLoggedIn,
    userRole,
    signIn,
    signUp,
    signInWithGoogle,
    sendAuthMobileOtp,
    verifyRegisterMobileOtp,
    signInWithMobile,
    preferredRole,
    setPreferredRole,
    hasCompletedOnboarding,
    landingHref,
    selectedCity,
    setSelectedCity,
    isApiMode,
  } = useApp();

  const lockAuth = paramFlag(params.lockAuth);
  const lockedMode = lockAuth ? modeFromParam(params.mode) : null;

  const [mode, setMode] = useState<Mode>(() => lockedMode ?? modeFromParam(params.mode));
  const [loginType, setLoginType] = useState<LoginType>(
    preferredRole === "broker" ? "dealer" : "user",
  );
  const [signInChannel, setSignInChannel] = useState<SignInChannel>("email");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [countryCode, setCountryCode] = useState("91");
  const [mobile, setMobile] = useState("");
  const [code, setCode] = useState("");
  const [registerOtpStep, setRegisterOtpStep] = useState(false);
  const [mobileOtpSent, setMobileOtpSent] = useState(false);
  const [claimToken, setClaimToken] = useState<string | null>(null);
  const [previewCode, setPreviewCode] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);
  const otpInputRef = useRef<TextInputInstance | null>(null);
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const { ensureVisible, onScroll, scrollEventThrottle } = useEnsureInputVisible(scrollRef);
  /** Prevents double OTP verify from auto-submit + button press. */
  const otpVerifyLock = useRef(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    mobile?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"form" | "google" | "otp-send" | "otp-verify" | null>(null);

  const isSignUp = mode === "sign-up";
  const isDealer = loginType === "dealer";
  const showSignInChannelToggle = !isSignUp && loginType !== "provider";
  const useMobileSignIn = !isSignUp && signInChannel === "mobile" && loginType !== "provider";

  const cityId = useMemo(() => {
    const match = cities.find((c) => c.name.toLowerCase() === selectedCity?.trim().toLowerCase());
    return match?.id;
  }, [cities, selectedCity]);

  const country = COUNTRY_CODES.find((item) => item.code === countryCode) ?? COUNTRY_CODES[0];

  useEffect(() => {
    if (lockAuth && lockedMode) {
      setMode(lockedMode);
      return;
    }
    setMode(modeFromParam(params.mode));
  }, [params.mode, lockAuth, lockedMode]);

  useEffect(() => {
    if (lockAuth && hasCompletedOnboarding) {
      setLoginType(preferredRole === "broker" ? "dealer" : "user");
    }
  }, [lockAuth, hasCompletedOnboarding, preferredRole]);

  const hideModePicker = lockAuth && lockedMode !== null;
  const hideRolePicker = lockAuth && hasCompletedOnboarding;
  /** Onboarding→auth keeps back to edit slides; post–sign-out sign-in is a root screen (no back). */
  const showAuthBack = lockAuth || !hasCompletedOnboarding;

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => setSecondsLeft((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const copy = useMemo(() => {
    const city = selectedCity?.trim() || "your city";
    if (loginType === "provider") {
      return {
        title: "Service provider sign in",
        subtitle: `Open your ${city} dashboard if this account is an approved service provider.`,
        cta: "Sign in as provider",
      };
    }
    if (isSignUp) {
      return {
        title: isDealer ? "Create dealer account" : "Create your account",
        subtitle: isDealer
          ? `List properties and manage leads in ${city}.`
          : `Save homes, book visits, and talk to dealers in ${city}.`,
        cta: isDealer ? "Create dealer account" : "Create customer account",
      };
    }
    if (useMobileSignIn) {
      return {
        title: "Sign in with mobile",
        subtitle: `We'll send a one-time code on WhatsApp to sign you in.`,
        cta: mobileOtpSent ? "Verify and sign in" : "Send WhatsApp code",
      };
    }
    return {
      title: "Welcome back",
      subtitle: isDealer
        ? `Sign in to manage your ${city} listings and leads.`
        : `Sign in to see saved homes and visits in ${city}.`,
      cta: isDealer ? "Sign in as dealer" : "Sign in",
    };
  }, [isDealer, isSignUp, loginType, selectedCity, useMobileSignIn, mobileOtpSent]);

  const close = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/onboarding" as Href);
  };

  const resetOtpState = () => {
    otpVerifyLock.current = false;
    setRegisterOtpStep(false);
    setMobileOtpSent(false);
    setCode("");
    setPreviewCode(null);
    setSecondsLeft(0);
    setClaimToken(null);
    setFormError(null);
  };

  const selectMode = (next: Mode) => {
    setMode(next);
    setErrors({});
    setPassword("");
    setConfirmPassword("");
    resetOtpState();
    setSignInChannel("email");
  };

  const selectLoginType = (next: LoginType) => {
    setLoginType(next);
    if (next !== "provider") setPreferredRole(next === "dealer" ? "broker" : "user");
    setErrors({});
    resetOtpState();
    if (next === "provider") setSignInChannel("email");
  };

  const validateEmailForm = () => {
    const next: typeof errors = {};
    if (isSignUp && name.trim().length < 2) next.name = "Enter your full name.";
    if (!EMAIL_RE.test(email.trim())) next.email = "Enter a valid email address.";
    if (password.length < 8) next.password = "Use at least 8 characters.";
    if (isSignUp && password !== confirmPassword) {
      next.confirmPassword = "Passwords do not match.";
    }
    if (isSignUp) {
      const mobileProblem = validateMobile(countryCode, mobile);
      if (mobileProblem) next.mobile = mobileProblem;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const sendRegisterOtp = async () => {
    const mobileProblem = validateMobile(countryCode, mobile);
    if (mobileProblem) {
      setErrors((e) => ({ ...e, mobile: mobileProblem }));
      return;
    }
    setBusy("otp-send");
    setFormError(null);
    try {
      const result = await sendAuthMobileOtp({
        purpose: "register",
        countryCode,
        mobileNumber: mobile,
      });
      if (!result.ok) {
        if (result.resendAfterSeconds) setSecondsLeft(result.resendAfterSeconds);
        setFormError(userFacingError(result.message, "Couldn't send the code. Please try again."));
        return;
      }
      setRegisterOtpStep(true);
      setPreviewCode(result.previewCode ?? null);
      setSecondsLeft(result.resendAfterSeconds);
      requestAnimationFrame(() => otpInputRef.current?.focus());
    } finally {
      setBusy(null);
    }
  };

  const sendLoginOtp = async () => {
    const mobileProblem = validateMobile(countryCode, mobile);
    if (mobileProblem) {
      setFormError(mobileProblem);
      return;
    }
    setBusy("otp-send");
    setFormError(null);
    try {
      const result = await sendAuthMobileOtp({
        purpose: "login",
        countryCode,
        mobileNumber: mobile,
      });
      if (!result.ok) {
        if (result.resendAfterSeconds) setSecondsLeft(result.resendAfterSeconds);
        setFormError(userFacingError(result.message, "Couldn't send the code. Please try again."));
        return;
      }
      setMobileOtpSent(true);
      setCode("");
      setPreviewCode(result.previewCode ?? null);
      setSecondsLeft(result.resendAfterSeconds);
      requestAnimationFrame(() => otpInputRef.current?.focus());
    } finally {
      setBusy(null);
    }
  };

  const completeSignUp = async (token: string) => {
    setBusy("form");
    try {
      const result = await signUp({
        email: email.trim(),
        password,
        name: name.trim(),
        intent: isDealer ? "dealer" : "user",
        countryCode,
        mobileNumber: nationalDigits(countryCode, mobile),
        mobileClaimToken: token,
        cityId,
      });
      if (!result.ok) {
        handleClientError(result.message, { title: "Couldn't create account" });
        return;
      }
      if (isDealer) {
        router.replace("/dealer-register" as Href);
      }
    } catch (error) {
      handleClientError(error, { title: "Couldn't create account", fallback: "Please try again." });
    } finally {
      setBusy(null);
    }
  };

  const verifyRegisterOtp = async (nextCode = code) => {
    if (nextCode.length !== CODE_LENGTH) {
      setFormError("Enter the 6-digit code.");
      return;
    }
    if (otpVerifyLock.current || busy) return;
    otpVerifyLock.current = true;
    setBusy("otp-verify");
    setFormError(null);
    try {
      const result = await verifyRegisterMobileOtp({
        countryCode,
        mobileNumber: mobile,
        code: nextCode,
      });
      if (!result.ok) {
        setFormError(userFacingError(result.message, "Couldn't verify the code. Please try again."));
        return;
      }
      setClaimToken(result.claimToken);
      await completeSignUp(result.claimToken);
    } finally {
      otpVerifyLock.current = false;
      setBusy(null);
    }
  };

  const verifyLoginOtp = async (nextCode = code) => {
    if (nextCode.length !== CODE_LENGTH) {
      setFormError("Enter the 6-digit code.");
      return;
    }
    if (otpVerifyLock.current || busy) return;
    otpVerifyLock.current = true;
    setBusy("otp-verify");
    setFormError(null);
    try {
      const result = await signInWithMobile(
        { countryCode, mobileNumber: mobile, code: nextCode },
        loginType,
      );
      if (!result.ok) {
        handleClientError(result.message, { title: "Couldn't sign in" });
      }
    } catch (error) {
      handleClientError(error, { title: "Couldn't sign in", fallback: "Please try again." });
    } finally {
      otpVerifyLock.current = false;
      setBusy(null);
    }
  };

  const handleSubmit = async () => {
    if (busy) return;

    if (useMobileSignIn) {
      if (mobileOtpSent) {
        await verifyLoginOtp();
      } else {
        await sendLoginOtp();
      }
      return;
    }

    if (isSignUp && registerOtpStep) {
      await verifyRegisterOtp();
      return;
    }

    if (!validateEmailForm()) return;

    if (isSignUp && !claimToken) {
      await sendRegisterOtp();
      return;
    }

    setBusy("form");
    setFormError(null);
    try {
      if (isSignUp) {
        const token = claimToken;
        if (!token) {
          await sendRegisterOtp();
          return;
        }
        await completeSignUp(token);
        return;
      }

      const result = await signIn(email.trim(), password, loginType);
      if (!result.ok) {
        const title =
          result.code === "admin_unsupported" ? "Use the SqftGo website" : "Couldn't sign in";
        handleClientError(result.message ?? "Please try again.", { title });
      }
    } catch (error) {
      handleClientError(error, {
        title: isSignUp ? "Couldn't create account" : "Couldn't sign in",
        fallback: "Please try again.",
      });
    } finally {
      setBusy(null);
    }
  };

  const handleGoogle = async () => {
    if (isSignUp && isDealer) {
      appAlert(
        "Email signup required",
        "Dealer accounts need email signup so we can set up your listing workspace. Use Create dealer account below.",
      );
      return;
    }
    setBusy("google");
    setFormError(null);
    try {
      const result = await signInWithGoogle(loginType);
      if (!result.ok) {
        if (!result.cancelled) {
          handleClientError(result.message, { title: "Google sign-in failed" });
        }
      }
    } catch (error) {
      handleClientError(error, { title: "Google sign-in failed", fallback: "Please try again." });
    } finally {
      setBusy(null);
    }
  };

  const handleForgot = () => {
    router.push({ pathname: "/auth/forgot-password", params: { email: email.trim() } } as unknown as Href);
  };

  const showGoogle = isApiMode && !(isSignUp && (isDealer || loginType === "provider"));
  const providerSignup = isSignUp && loginType === "provider";
  const showOtpCells = (isSignUp && registerOtpStep) || (useMobileSignIn && mobileOtpSent);
  const busyAny = busy !== null;

  if (isLoggedIn) {
    return (
      <Redirect href={(landingHref ?? (userRole === "broker" ? "/(dealer)" : "/(tabs)")) as Href} />
    );
  }

  const otpSubtitle = showOtpCells
    ? `Enter the WhatsApp code sent to ${formatMobile(countryCode, mobile)}.`
    : null;

  return (
    <SafeAreaView edges={["bottom"]} style={styles.root}>
      <AppHeader type="brand" onBack={showAuthBack ? close : undefined} />
      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <KeyboardScrollProvider ensureVisible={ensureVisible}>
        <ScrollView
          ref={scrollRef}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          onScroll={onScroll}
          scrollEventThrottle={scrollEventThrottle}
        >
          <View style={styles.hero}>
            <Image
              source={figmaOnboarding.summaryHero}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              accessibilityLabel=""
            />
            {selectedCity ? (
              <View style={styles.cityChip}>
                <MapPin size={20} color={colors.primary} />
                <Text style={styles.cityChipText}>{selectedCity}</Text>
              </View>
            ) : null}
          </View>

          {hideModePicker ? null : (
            <SegmentedControl
              segments={[
                { value: "sign-in", label: "Sign in" },
                { value: "sign-up", label: "Create account" },
              ]}
              value={mode}
              onChange={selectMode}
            />
          )}

          <View style={styles.headingBlock}>
            <Text style={styles.title}>{copy.title}</Text>
            <Text style={styles.subtitle}>
              {otpSubtitle ?? copy.subtitle}
            </Text>
          </View>

          {hideRolePicker ? null : (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>I am a</Text>
              <SegmentedControl
                segments={[
                  { value: "user", label: "Customer" },
                  { value: "dealer", label: "Dealer" },
                  { value: "provider", label: "Provider" },
                ]}
                value={loginType}
                onChange={selectLoginType}
              />
            </View>
          )}

          {showSignInChannelToggle ? (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Sign in with</Text>
              <SegmentedControl
                segments={[
                  { value: "email", label: "Email" },
                  { value: "mobile", label: "Mobile OTP" },
                ]}
                value={signInChannel}
                onChange={(v) => {
                  setSignInChannel(v as SignInChannel);
                  resetOtpState();
                  setFormError(null);
                }}
              />
            </View>
          ) : null}

          {providerSignup ? (
            <Text style={styles.helperNote}>
              Service provider access is approved on an existing account. Switch to Sign in and use the email on your approved profile.
            </Text>
          ) : null}

          {providerSignup ? null : showOtpCells ? (
            <View style={styles.form}>
              <Pressable
                onPress={() => otpInputRef.current?.focus()}
                accessibilityRole="button"
                accessibilityLabel="Verification code"
              >
                <View style={styles.codeRow}>
                  {Array.from({ length: CODE_LENGTH }, (_, index) => {
                    const active = index === code.length;
                    return (
                      <View
                        key={index}
                        style={[
                          styles.codeCell,
                          active && styles.codeCellActive,
                          code[index] ? styles.codeCellFilled : null,
                        ]}
                      >
                        <Text style={styles.codeDigit}>{code[index] ?? ""}</Text>
                      </View>
                    );
                  })}
                </View>
                <TextInput
                  ref={otpInputRef}
                  value={code}
                  onChangeText={(value) => {
                    const next = value.replace(/\D/g, "").slice(0, CODE_LENGTH);
                    setCode(next);
                    if (formError) setFormError(null);
                    if (next.length === CODE_LENGTH) {
                      void (isSignUp ? verifyRegisterOtp(next) : verifyLoginOtp(next));
                    }
                  }}
                  onFocus={ensureVisible}
                  keyboardType="number-pad"
                  textContentType="oneTimeCode"
                  autoComplete="sms-otp"
                  maxLength={CODE_LENGTH}
                  style={styles.hiddenInput}
                  editable={!busyAny}
                />
              </Pressable>
              {previewCode ? (
                <Text style={styles.preview}>Offline preview code {previewCode}</Text>
              ) : null}
              <Pressable
                onPress={() =>
                  void (isSignUp
                    ? sendRegisterOtp()
                    : sendLoginOtp())
                }
                disabled={secondsLeft > 0 || busyAny}
                accessibilityRole="button"
                style={styles.resend}
              >
                <Text
                  style={[
                    styles.resendText,
                    (secondsLeft > 0 || busyAny) && styles.resendDisabled,
                  ]}
                >
                  {secondsLeft > 0 ? `Resend WhatsApp code in ${secondsLeft}s` : "Resend WhatsApp code"}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  if (isSignUp) {
                    setRegisterOtpStep(false);
                  } else {
                    setMobileOtpSent(false);
                  }
                  setCode("");
                  setPreviewCode(null);
                  setFormError(null);
                }}
                accessibilityRole="button"
              >
                <Text style={styles.changeNumber}>Use a different number</Text>
              </Pressable>
            </View>
          ) : useMobileSignIn ? (
            <View style={styles.form}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>
                  Mobile number <Text style={styles.required}>*</Text>
                </Text>
                <View style={styles.phoneBox}>
                  <Pressable
                    onPress={() => setPickerOpen(true)}
                    accessibilityRole="button"
                    accessibilityLabel={`Country code +${country.code}, ${country.label}`}
                    hitSlop={8}
                    disabled={busyAny}
                  >
                    <Text style={styles.countryText}>+{country.code}</Text>
                  </Pressable>
                  <View style={styles.phoneDivider} />
                  <TextInput
                    value={mobile}
                    onChangeText={(value) => {
                      setMobile(value.replace(/[^\d\s]/g, ""));
                      if (formError) setFormError(null);
                    }}
                    onFocus={ensureVisible}
                    placeholder={country.code === "91" ? "98765 43210" : "Mobile number"}
                    placeholderTextColor={colors.placeholder}
                    keyboardType="phone-pad"
                    autoComplete="tel"
                    style={styles.phoneInput}
                    editable={!busyAny}
                    accessibilityLabel="Mobile number"
                  />
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.form}>
              {isSignUp && !registerOtpStep ? (
                <TextField
                  label="Full name"
                  value={name}
                  onChangeText={(v) => {
                    setName(v);
                    if (errors.name) setErrors((e) => ({ ...e, name: undefined }));
                  }}
                  placeholder="Your name"
                  autoCapitalize="words"
                  autoComplete="name"
                  textContentType="name"
                  error={errors.name}
                  editable={!busyAny}
                  required
                />
              ) : null}
              {!registerOtpStep ? (
                <>
                  <TextField
                    label="Email"
                    value={email}
                    onChangeText={(v) => {
                      setEmail(v);
                      if (errors.email) setErrors((e) => ({ ...e, email: undefined }));
                    }}
                    placeholder="name@example.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    textContentType="emailAddress"
                    error={errors.email}
                    editable={!busyAny}
                    required
                  />
                  {isSignUp ? (
                    <>
                      <View style={styles.field}>
                        <Text style={styles.fieldLabel}>Mobile number</Text>
                        <View style={[styles.phoneBox, errors.mobile ? styles.phoneBoxError : null]}>
                          <Pressable
                            onPress={() => setPickerOpen(true)}
                            accessibilityRole="button"
                            accessibilityLabel={`Country code +${country.code}, ${country.label}`}
                            hitSlop={8}
                            disabled={busyAny}
                          >
                            <Text style={styles.countryText}>+{country.code}</Text>
                          </Pressable>
                          <View style={styles.phoneDivider} />
                          <TextInput
                            value={mobile}
                            onChangeText={(value) => {
                              setMobile(value.replace(/[^\d\s]/g, ""));
                              if (errors.mobile) setErrors((e) => ({ ...e, mobile: undefined }));
                            }}
                            onFocus={ensureVisible}
                            placeholder={country.code === "91" ? "98765 43210" : "Mobile number"}
                            placeholderTextColor={colors.placeholder}
                            keyboardType="phone-pad"
                            autoComplete="tel"
                            style={styles.phoneInput}
                            editable={!busyAny}
                            accessibilityLabel="Mobile number"
                          />
                        </View>
                        {errors.mobile ? (
                          <Text style={styles.fieldError}>{errors.mobile}</Text>
                        ) : (
                          <Text style={styles.fieldHint}>
                            We&apos;ll send a WhatsApp code to verify this number.
                          </Text>
                        )}
                      </View>
                      <CityField
                        value={selectedCity ?? ""}
                        onChange={(city) => setSelectedCity(city)}
                        required
                      />
                    </>
                  ) : null}
                  <TextField
                    label="Password"
                    value={password}
                    onChangeText={(v) => {
                      setPassword(v);
                      if (errors.password) setErrors((e) => ({ ...e, password: undefined }));
                    }}
                    placeholder={isSignUp ? "At least 8 characters" : "Your password"}
                    password
                    autoCapitalize="none"
                    autoComplete={isSignUp ? "new-password" : "current-password"}
                    textContentType={isSignUp ? "newPassword" : "password"}
                    error={errors.password}
                    editable={!busyAny}
                    required
                    returnKeyType={isSignUp ? "next" : "go"}
                    onSubmitEditing={() => {
                      if (!isSignUp) void handleSubmit();
                    }}
                  />
                  {isSignUp ? (
                    <TextField
                      label="Confirm password"
                      value={confirmPassword}
                      onChangeText={(v) => {
                        setConfirmPassword(v);
                        if (errors.confirmPassword) {
                          setErrors((e) => ({ ...e, confirmPassword: undefined }));
                        }
                      }}
                      placeholder="Re-enter password"
                      password
                      autoCapitalize="none"
                      autoComplete="new-password"
                      textContentType="newPassword"
                      error={errors.confirmPassword}
                      editable={!busyAny}
                      required
                      returnKeyType="go"
                      onSubmitEditing={() => void handleSubmit()}
                    />
                  ) : (
                    <Pressable
                      onPress={handleForgot}
                      hitSlop={8}
                      disabled={busyAny}
                      accessibilityRole="button"
                      style={styles.forgotBtn}
                    >
                      <Text style={styles.link}>Forgot password?</Text>
                    </Pressable>
                  )}
                </>
              ) : null}
            </View>
          )}

          {formError ? <Text style={styles.formError}>{formError}</Text> : null}

          {providerSignup ? (
            <Button label="Go to sign in" onPress={() => selectMode("sign-in")} fullWidth />
          ) : (
            <Button
              label={copy.cta}
              loading={busy === "form" || busy === "otp-send" || busy === "otp-verify"}
              disabled={busy === "google"}
              onPress={() => void handleSubmit()}
              fullWidth
            />
          )}

          {showGoogle && !useMobileSignIn && !registerOtpStep ? (
            <Button
              label="Continue with Google"
              variant="secondary"
              size="lg"
              loading={busy === "google"}
              disabled={busyAny && busy !== "google"}
              onPress={() => void handleGoogle()}
              fullWidth
            />
          ) : null}

          {isSignUp && isDealer ? (
            <Text style={styles.helperNote}>
              After signup you&apos;ll complete your dealer profile for {selectedCity || "your city"}.
            </Text>
          ) : null}

          <Text style={styles.terms}>
            By continuing you agree to our{" "}
            <Text style={styles.termsLink} onPress={() => router.push("/legal/terms" as Href)}>
              Terms
            </Text>{" "}
            and{" "}
            <Text style={styles.termsLink} onPress={() => router.push("/legal/privacy" as Href)}>
              Privacy Policy
            </Text>
            .
          </Text>
        </ScrollView>
        </KeyboardScrollProvider>
      </KeyboardAvoidingView>

      <Modal
        visible={pickerOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setPickerOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setPickerOpen(false)}>
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <Text style={styles.modalTitle}>Country code</Text>
            {COUNTRY_CODES.map((item) => {
              const selected = item.code === countryCode;
              return (
                <Pressable
                  key={item.code}
                  onPress={() => {
                    setCountryCode(item.code);
                    setPickerOpen(false);
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[styles.countryOption, selected && styles.countryOptionActive]}
                >
                  <Text style={styles.countryOptionCode}>+{item.code}</Text>
                  <Text style={styles.countryOptionLabel}>{item.label}</Text>
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing["3xl"],
    gap: spacing.xl,
  },
  hero: {
    height: 120,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    overflow: "hidden",
    backgroundColor: colors.surfaceSubtle,
  },
  headingBlock: { gap: spacing.sm },
  title: { ...type.hero, color: colors.ink },
  subtitle: { ...type.body, color: colors.inkMuted },
  cityChip: {
    position: "absolute",
    left: spacing.md,
    bottom: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  cityChipText: { ...type.labelS, color: colors.ink },
  section: { gap: spacing.sm },
  sectionLabel: { ...type.labelM, color: colors.inkSecondary },
  form: { gap: spacing.lg },
  field: { gap: spacing.sm },
  fieldLabel: { ...type.labelM, color: colors.inkSecondary },
  required: { color: colors.accent },
  fieldError: { ...type.caption, color: colors.danger },
  fieldHint: { ...type.caption, color: colors.placeholder },
  phoneBox: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  phoneBoxError: { borderColor: colors.danger },
  countryText: { ...type.body, color: colors.inkSecondary },
  phoneDivider: { width: 1, height: 24, backgroundColor: colors.border },
  phoneInput: { flex: 1, ...type.body, color: colors.ink, paddingVertical: 0, height: "100%" },
  codeRow: { flexDirection: "row", justifyContent: "space-between", gap: spacing.sm },
  codeCell: {
    flex: 1,
    aspectRatio: 0.82,
    maxHeight: 64,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  codeCellActive: { borderColor: colors.primary },
  codeCellFilled: { backgroundColor: colors.primarySoft, borderColor: colors.primaryBorder },
  codeDigit: { ...type.title, color: colors.ink },
  hiddenInput: { position: "absolute", opacity: 0, height: 1, width: 1 },
  preview: { ...type.caption, color: colors.inkSecondary, textAlign: "center" },
  resend: { alignSelf: "center" },
  resendText: {
    ...type.label,
    color: colors.accent,
    fontFamily: fonts.sansSemiBold,
    fontWeight: "600",
  },
  resendDisabled: { color: colors.inkMuted },
  changeNumber: { ...type.label, color: colors.primary, textAlign: "center" },
  formError: { ...type.body, color: colors.danger, textAlign: "center" },
  forgotBtn: { alignSelf: "flex-end" },
  link: { ...type.labelM, color: colors.accent },
  helperNote: {
    ...type.caption,
    color: colors.inkMuted,
    textAlign: "center",
    marginTop: -spacing.sm,
  },
  terms: {
    ...type.caption,
    color: colors.inkMuted,
    textAlign: "center",
    marginTop: "auto",
  },
  termsLink: { color: colors.primary },
  modalBackdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: colors.overlay },
  modalSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  modalTitle: { ...type.title, color: colors.ink, marginBottom: spacing.sm },
  countryOption: {
    minHeight: touchTarget,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  countryOptionActive: { backgroundColor: colors.primarySoft },
  countryOptionCode: {
    width: 56,
    ...type.label,
    color: colors.ink,
    fontFamily: fonts.sansSemiBold,
    fontWeight: "600",
  },
  countryOptionLabel: { ...type.body, color: colors.ink },
});