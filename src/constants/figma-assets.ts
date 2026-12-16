/**
 * Local assets pulled from the SqftGo Figma file (Toba Tech).
 */

export const figmaOnboarding = {
  hero: require("../../assets/images/figma/onboarding/hero.png"),
  heroAlt: require("../../assets/images/figma/onboarding/hero-alt.png"),
  /** "You're set" city hero (Figma Onboarding 4 - Summary). */
  summaryHero: require("../../assets/images/figma/onboarding/summary-hero.png"),
} as const;

export const figmaHome = {
  /** Home/Hero and search — sunset balcony photo. */
  hero: require("../../assets/images/figma/home/hero-sunset.jpg"),
} as const;

export const figmaAuth = {
  cityscape: require("../../assets/images/figma/auth/cityscape.png"),
  cityscapeAlt: require("../../assets/images/figma/auth/cityscape-alt.png"),
} as const;

const city = {
  pushkar: require("../../assets/images/figma/cities/city-01.jpeg"),
  kutch: require("../../assets/images/figma/cities/city-02.jpeg"),
  jaisalmer: require("../../assets/images/figma/cities/city-03.jpeg"),
  ahmedabad: require("../../assets/images/figma/cities/city-04.jpeg"),
  rajsamand: require("../../assets/images/figma/cities/city-05.jpeg"),
  bikaner: require("../../assets/images/figma/cities/city-06.jpeg"),
  jaipur: require("../../assets/images/figma/cities/city-07.jpeg"),
  anand: require("../../assets/images/figma/cities/city-08.jpeg"),
  udaipur: require("../../assets/images/figma/cities/city-09.jpeg"),
  pali: require("../../assets/images/figma/cities/city-10.jpeg"),
  gandhinagar: require("../../assets/images/figma/cities/city-11.jpeg"),
  jodhpur: require("../../assets/images/figma/cities/city-12.jpeg"),
} as const;

/**
 * City tile photos exactly as placed in Figma "Onboarding 2 - City" (Kota reuses Jaipur's
 * photo and Surat reuses Jodhpur's there). Cities left out render as navy tiles.
 */
export const figmaCityImages: Record<string, number> = {
  Jaipur: city.jaipur,
  Udaipur: city.udaipur,
  Jodhpur: city.jodhpur,
  Kota: city.jaipur,
  Bikaner: city.bikaner,
  Jaisalmer: city.jaisalmer,
  Rajsamand: city.rajsamand,
  Pali: city.pali,
  Pushkar: city.pushkar,
  Ahmedabad: city.ahmedabad,
  Surat: city.jodhpur,
  Gandhinagar: city.gandhinagar,
  Kutch: city.kutch,
  Anand: city.anand,
};

/** Photos Figma shows zoomed to their top part (the lower part of the file is blank). */
const CROP_TOP = new Set(["Gandhinagar", "Kutch", "Anand"]);

export function figmaCityImage(name: string): number | undefined {
  return figmaCityImages[name];
}

export function figmaCityCropTop(name: string): boolean {
  return CROP_TOP.has(name);
}
