import type { ToolIconId } from "@/config/icons";
import type { PublicationStatus } from "@/types/calculator";

export type NavItemKind = "link" | "mega-menu";

export type MegaMenuId = "calculators" | "categories" | "converters";

export interface NavigationRouteItem {
  id: string;
  label: string;
  href: string;
  status: PublicationStatus;
  kind: NavItemKind;
  menuId?: MegaMenuId;
  showInDesktopCenter?: boolean;
  showInMobileDrawer?: boolean;
  mobileGroup?: "primary" | "directory" | "personal";
}

export interface DiscoverLinkItem {
  id: string;
  label: string;
  description: string;
  href: string;
  status: PublicationStatus;
}

export interface ConverterCategoryItem {
  slug: string;
  name: string;
  shortDescription: string;
  icon: ToolIconId;
  iconColor: string;
  href: string;
  status: PublicationStatus;
}

export interface SupportedLanguage {
  code: string;
  label: string;
  nativeLabel: string;
  status: PublicationStatus;
}
