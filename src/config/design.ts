export const DESIGN_TOKENS = {
  colors: {
    primary: "#2563EB",
    primaryHover: "#1D4ED8",
    pageBackground: "#F4F5FA",
    cardSurface: "#FFFFFF",
    primaryText: "#20212B",
    secondaryText: "#626575",
    border: "#D6D8E2",
    selectedBackground: "#EAF1FF",
    deepNavy: "#14213D",
    error: "#DC2626",
    success: "#15803D",
    warning: "#B45309",
    disabled: "#94A3B8",
    lightRedBackground: "#FEE2E2",
  },
  layout: {
    maxContentWidth: 1440,
    breakpoints: {
      mobileMax: 767,
      tabletMin: 768,
      tabletMax: 1199,
      desktopMin: 1200,
    },
    containerPadding: {
      desktop: 32,
      tablet: 24,
      mobile: 16,
    },
    cardGap: {
      desktop: 16,
      tablet: 12,
      mobile: 10,
    },
    sectionSpacing: {
      desktop: 40,
      tablet: 32,
      mobile: 24,
    },
    headerHeight: {
      desktop: 64,
      tablet: 60,
      mobile: 56,
    },
  },
  icon: {
    containerSize: 52,
    containerRadius: 10,
    iconSize: 28,
    strokeWidth: 2,
  },
  card: {
    borderRadius: 10,
    desktopPadding: 16,
    mobilePadding: 14,
    iconTextGap: 16,
    minDesktopHeight: 100,
    transitionMs: 150,
  },
} as const;

export type DesignColorToken = keyof typeof DESIGN_TOKENS.colors;
