import React from "react";

import { AppLoadingScreen } from "@/components/ui/app-loading-screen";

/** Session restore / auth check — same branded loading surface as cold start. */
export function AuthLoadingScreen() {
  return <AppLoadingScreen message="Loading your account…" fontsReady />;
}
