/**
 * Local assets pulled from the SqftGo Figma file (Toba Tech).
 * City order matches Figma "Onboarding 2 - City" grid (first 12 tiles).
 */

export const figmaOnboarding = {
  hero: require("../../assets/images/figma/onboarding/hero.png"),
  heroAlt: require("../../assets/images/figma/onboarding/hero-alt.png"),
} as const;

export const figmaAuth = {
  cityscape: require("../../assets/images/figma/auth/cityscape.png"),
  cityscapeAlt: require("../../assets/images/figma/auth/cityscape-alt.png"),
} as const;

const CITY_FILES = [
  require("../../assets/images/figma/cities/city-01.jpeg"),
  require("../../assets/images/figma/cities/city-02.jpeg"),
  require("../../assets/images/figma/cities/city-03.jpeg"),
  require("../../assets/images/figma/cities/city-04.jpeg"),
  require("../../assets/images/figma/cities/city-05.jpeg"),
  require("../../assets/images/figma/cities/city-06.jpeg"),
  require("../../assets/images/figma/cities/city-07.jpeg"),
  require("../../assets/images/figma/cities/city-08.jpeg"),
  require("../../assets/images/figma/cities/city-09.jpeg"),
  require("../../assets/images/figma/cities/city-10.jpeg"),
  require("../../assets/images/figma/cities/city-11.jpeg"),
  require("../../assets/images/figma/cities/city-12.jpeg"),
] as const;

/** Figma city tile order for onboarding. */
export const FIGMA_CITY_ORDER = [
  "Jaipur",
  "Udaipur",
  "Jodhpur",
  "Kota",
  "Bikaner",
  "Jaisalmer",
  "Rajsamand",
  "Pali",
  "Pushkar",
  "Alwar",
  "Ahmedabad",
  "Surat",
] as const;

export const figmaCityImages: Record<string, number> = Object.fromEntries(
  FIGMA_CITY_ORDER.map((name, i) => [name, CITY_FILES[i]]),
);

export function figmaCityImage(name: string): number | undefined {
  return figmaCityImages[name];
}
