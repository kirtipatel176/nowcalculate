import type {
  ConverterCategoryItem,
  DiscoverLinkItem,
  NavigationRouteItem,
  SupportedLanguage,
} from "@/types/navigation";

/**
 * Centralized navigation registry shared across desktop and mobile navigation.
 * Only implemented routes are marked "published".
 */
export const NAVIGATION_ITEMS: readonly NavigationRouteItem[] = [
  {
    id: "home",
    label: "Home",
    href: "/",
    status: "published",
    kind: "link",
    showInDesktopCenter: true,
    showInMobileDrawer: true,
    mobileGroup: "primary",
  },
  {
    id: "all-calculators",
    label: "All Calculators",
    href: "/calculators",
    status: "published",
    kind: "mega-menu",
    menuId: "calculators",
    showInDesktopCenter: true,
    showInMobileDrawer: true,
    mobileGroup: "primary",
  },
  {
    id: "categories",
    label: "Categories",
    href: "/categories",
    status: "published",
    kind: "mega-menu",
    menuId: "categories",
    showInDesktopCenter: true,
    showInMobileDrawer: true,
    mobileGroup: "primary",
  },
  {
    id: "converters",
    label: "Converters",
    href: "/converters",
    status: "published",
    kind: "mega-menu",
    menuId: "converters",
    showInDesktopCenter: true,
    showInMobileDrawer: true,
    mobileGroup: "primary",
  },
  {
    id: "formulas",
    label: "Formulas",
    href: "/formulas",
    status: "published",
    kind: "link",
    showInDesktopCenter: true,
    showInMobileDrawer: true,
    mobileGroup: "directory",
  },
  {
    id: "countries",
    label: "Country Calculators",
    href: "/countries",
    status: "draft",
    kind: "link",
    showInDesktopCenter: false,
    showInMobileDrawer: true,
    mobileGroup: "directory",
  },
  {
    id: "favorites",
    label: "Saved Calculators",
    href: "/favorites",
    status: "published",
    kind: "link",
    showInDesktopCenter: false,
    showInMobileDrawer: true,
    mobileGroup: "personal",
  },
  {
    id: "recent",
    label: "Recently Used",
    href: "/recent",
    status: "published",
    kind: "link",
    showInDesktopCenter: false,
    showInMobileDrawer: true,
    mobileGroup: "personal",
  },
  {
    id: "search",
    label: "Search",
    href: "/search",
    status: "draft",
    kind: "link",
    showInDesktopCenter: false,
    showInMobileDrawer: false,
  },
] as const;

export const CALCULATOR_DISCOVER_LINKS: readonly DiscoverLinkItem[] = [
  {
    id: "browse-all",
    label: "Browse all calculators",
    description: "Complete directory of published calculation tools.",
    href: "/calculators",
    status: "published",
  },
  {
    id: "popular",
    label: "Popular calculators",
    description: "Most frequently used financial, math, and health tools.",
    href: "/popular",
    status: "published",
  },
  {
    id: "recent",
    label: "Recently used calculators",
    description: "Tools you opened recently in this browser.",
    href: "/recent",
    status: "published",
  },
  {
    id: "favorites",
    label: "Saved calculators",
    description: "Your bookmarked calculators stored locally.",
    href: "/favorites",
    status: "published",
  },
  {
    id: "new",
    label: "Newly added calculators",
    description: "Recently published and reviewed calculators.",
    href: "/new",
    status: "draft",
  },
  {
    id: "alphabetical",
    label: "Alphabetical directory",
    description: "Browse every published calculator from A to Z.",
    href: "/calculators#alphabetical",
    status: "published",
  },
] as const;

export const QUICK_ACCESS_CALCULATOR_IDS: readonly string[] = [
  "online-timer",
  "word-counter",
  "basic-calculator",
  "scientific-calculator",
  "age-calculator",
  "percentage-calculator",
  "emi-calculator",
  "bmi-calculator",
] as const;

export const CONVERTER_CATEGORIES: readonly ConverterCategoryItem[] = [
  {
    slug: "length",
    name: "Length (cm, in, ft, m, km, mi)",
    shortDescription: "Centimeters, inches, feet, meters, kilometers, and miles.",
    icon: "arrow-left-right",
    iconColor: "#0E7490",
    href: "/converters/feet-to-meters",
    status: "published",
  },
  {
    slug: "weight-and-mass",
    name: "Weight and mass",
    shortDescription: "Kilograms, pounds, ounces, and grams.",
    icon: "arrow-left-right",
    iconColor: "#0E7490",
    href: "/converters/kg-to-lbs",
    status: "published",
  },
  {
    slug: "temperature",
    name: "Temperature",
    shortDescription: "Celsius, Fahrenheit, and Kelvin conversions.",
    icon: "arrow-left-right",
    iconColor: "#DC2626",
    href: "/converters/celsius-to-fahrenheit",
    status: "published",
  },
  {
    slug: "volume",
    name: "Volume",
    shortDescription: "Liters, milliliters, US gallons, and Imperial gallons.",
    icon: "arrow-left-right",
    iconColor: "#2563EB",
    href: "/converters/liters-to-gallons",
    status: "published",
  },
  {
    slug: "time",
    name: "Time",
    shortDescription: "Hours, minutes, seconds, and days.",
    icon: "calendar-days",
    iconColor: "#DB2777",
    href: "/converters/hours-to-minutes",
    status: "published",
  },
  {
    slug: "digital-storage",
    name: "Digital storage",
    shortDescription: "Decimal MB/GB and binary MiB/GiB storage units.",
    icon: "code-xml",
    iconColor: "#334155",
    href: "/converters/mb-to-gb",
    status: "published",
  },
  {
    slug: "area",
    name: "Area",
    shortDescription: "Square meters, square feet, acres, and hectares.",
    icon: "arrow-left-right",
    iconColor: "#0E7490",
    href: "/converters/area",
    status: "draft",
  },
  {
    slug: "speed",
    name: "Speed",
    shortDescription: "km/h, mph, m/s, and knots.",
    icon: "arrow-left-right",
    iconColor: "#0E7490",
    href: "/converters/speed",
    status: "draft",
  },
  {
    slug: "pressure",
    name: "Pressure",
    shortDescription: "Pascal, bar, psi, and atmospheres.",
    icon: "cog",
    iconColor: "#475569",
    href: "/converters/pressure",
    status: "draft",
  },
  {
    slug: "energy",
    name: "Energy",
    shortDescription: "Joules, calories, kilowatt-hours, and BTU.",
    icon: "zap",
    iconColor: "#B45309",
    href: "/converters/energy",
    status: "draft",
  },
  {
    slug: "power",
    name: "Power",
    shortDescription: "Watts, kilowatts, and horsepower.",
    icon: "zap",
    iconColor: "#B45309",
    href: "/converters/power",
    status: "draft",
  },
  {
    slug: "currency",
    name: "Currency",
    shortDescription: "Reference currency conversions.",
    icon: "wallet",
    iconColor: "#2563EB",
    href: "/converters/currency",
    status: "draft",
  },
] as const;

/**
 * Only English is implemented in this release. Additional languages remain unpublished
 * until localized routes and translations are implemented.
 */
export const SUPPORTED_LANGUAGES: readonly SupportedLanguage[] = [
  {
    code: "en",
    label: "English",
    nativeLabel: "English",
    status: "published",
  },
] as const;

export function getPublishedDesktopNavItems(): NavigationRouteItem[] {
  return NAVIGATION_ITEMS.filter((item) => item.status === "published" && item.showInDesktopCenter);
}

export function getPublishedMobileNavItems(): NavigationRouteItem[] {
  return NAVIGATION_ITEMS.filter((item) => item.status === "published" && item.showInMobileDrawer);
}

export function getPublishedDiscoverLinks(): DiscoverLinkItem[] {
  return CALCULATOR_DISCOVER_LINKS.filter((item) => item.status === "published");
}

export function getPublishedConverterCategories(): ConverterCategoryItem[] {
  return CONVERTER_CATEGORIES.filter((item) => item.status === "published");
}

export function getPublishedLanguages(): SupportedLanguage[] {
  return SUPPORTED_LANGUAGES.filter((lang) => lang.status === "published");
}

export function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
