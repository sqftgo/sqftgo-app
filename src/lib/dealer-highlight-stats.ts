import type { DirectoryProfile } from "@/data/types";

export type DealerHighlightStat = {
  label: string;
  value: string;
  star?: boolean;
};

function yearsValue(experience?: string): string {
  return experience?.replace(/\s*(years?|yrs?)\s*/i, "").trim() ?? "";
}

/** Stats with real values only — never 0 or "—". */
export function dealerHighlightStats(profile: Pick<
  DirectoryProfile,
  "rating" | "reviewsCount" | "experience" | "listingsCount" | "teamSize"
>): DealerHighlightStat[] {
  const reviews = profile.reviewsCount ?? 0;
  const years = yearsValue(profile.experience);
  const stats: DealerHighlightStat[] = [];
  if (profile.rating && reviews > 0) {
    stats.push({
      label: `${reviews} review${reviews === 1 ? "" : "s"}`,
      value: profile.rating.toFixed(1),
      star: true,
    });
  }
  if (years) stats.push({ label: "Years", value: years });
  if (profile.listingsCount) stats.push({ label: "Listings", value: String(profile.listingsCount) });
  if (profile.teamSize) stats.push({ label: "Team", value: String(profile.teamSize) });
  return stats;
}
