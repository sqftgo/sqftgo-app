/**
 * Figma 09 · Sheets & pop-ups — Pop-up · All services / Pop-up · Service · {category}.
 * Keys match catalog `serviceType.name` (case-insensitive lookup).
 */

export type ServiceCategoryCopy = {
  subtitle: string;
  asks: string[];
};

const COPY: Record<string, ServiceCategoryCopy> = {
  "interior decorator": {
    subtitle: "Room design, kitchens and fit-outs",
    asks: ["Full-home interiors", "Kitchen remodel", "Design consultation"],
  },
  architect: {
    subtitle: "Plans, elevations and restoration",
    asks: ["House plans and elevations", "Heritage restoration", "Site consultation"],
  },
  "building contractor": {
    subtitle: "Construction of new homes",
    asks: ["New home construction", "Structural work", "Project supervision"],
  },
  "vastu consultant": {
    subtitle: "Vastu review for homes and plots",
    asks: ["Home Vastu review", "Plot selection advice", "Layout corrections"],
  },
  "home valuation/inspection": {
    subtitle: "Price estimate and condition check",
    asks: ["Market value estimate", "Condition inspection", "Written report"],
  },
  "architect & interior designer": {
    subtitle: "Design from structure to interiors",
    asks: ["Architecture and interiors together", "3D design views", "Execution support"],
  },
  "home shifting/deep cleaning": {
    subtitle: "Move-in shifting and cleaning",
    asks: ["Packing and shifting", "Deep cleaning", "Move-in preparation"],
  },
  "wedding planners": {
    subtitle: "Destination wedding planning",
    asks: ["Venue shortlisting", "Decor and vendors", "Guest coordination"],
  },
  "house services": {
    subtitle: "Repairs and upkeep at home",
    asks: ["Plumbing and electrical", "Painting", "Regular maintenance"],
  },
  "movers & packers": {
    subtitle: "Packing, transport and unloading",
    asks: ["Local moves", "Intercity moves", "Packing material"],
  },
  contractors: {
    subtitle: "Renovation and civil work",
    asks: ["Renovation", "Civil repairs", "Flooring and masonry"],
  },
  "event managers": {
    subtitle: "Event logistics and guests",
    asks: ["Event coordination", "Guest logistics", "Vendor management"],
  },
};

const FALLBACK: ServiceCategoryCopy = {
  subtitle: "Local partners ready to help",
  asks: ["Share your requirement", "Pick a preferred time", "Get a confirmed booking"],
};

export function serviceCategoryCopy(name: string): ServiceCategoryCopy {
  return COPY[name.trim().toLowerCase()] ?? FALLBACK;
}

/** Ordered list used by Pop-up · All services. */
export const ALL_SERVICE_CATEGORY_ORDER = [
  "Interior Decorator",
  "Architect",
  "Building Contractor",
  "Vastu Consultant",
  "Home Valuation/Inspection",
  "Architect & Interior Designer",
  "Home Shifting/Deep Cleaning",
  "Wedding Planners",
  "House Services",
  "Movers & Packers",
  "Contractors",
  "Event Managers",
] as const;
