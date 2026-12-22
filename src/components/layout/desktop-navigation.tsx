"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  BookOpen,
  Calculator,
  ChevronDown,
  Home,
  LayoutGrid,
  type LucideIcon,
} from "lucide-react";
import dynamic from "next/dynamic";
import { CategoryMenu } from "@/components/layout/mega-menu/category-menu";
import { ConverterMenu } from "@/components/layout/mega-menu/converter-menu";
import { NavigationLink } from "@/components/layout/navigation-link";
import { getPublishedDesktopNavItems, isRouteActive } from "@/config/navigation";
import { cn } from "@/lib/utils";
import type { MegaMenuId } from "@/types/navigation";

const CalculatorMenu = dynamic(() =>
  import("@/components/layout/mega-menu/calculator-menu").then((m) => m.CalculatorMenu)
);

const NAV_ICON_MAP: Record<string, { icon: LucideIcon; color: string }> = {
  home: { icon: Home, color: "#2563EB" },
  "all-calculators": { icon: Calculator, color: "#DC2626" },
  categories: { icon: LayoutGrid, color: "#7C3AED" },
  converters: { icon: ArrowLeftRight, color: "#0E7490" },
  formulas: { icon: BookOpen, color: "#15803D" },
};

export function DesktopNavigation() {
  const pathname = usePathname();
  const navItems = getPublishedDesktopNavItems();
  const [openMenu, setOpenMenu] = useState<MegaMenuId | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const triggerRefs = useRef<Partial<Record<MegaMenuId, HTMLButtonElement | null>>>({});

  useEffect(() => {
    if (!openMenu) {
      return;
    }

    function handleClickOutside(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        const closedMenu = openMenu;
        setOpenMenu(null);
        if (closedMenu) {
          triggerRefs.current[closedMenu]?.focus();
        }
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [openMenu]);

  function toggleMenu(menuId: MegaMenuId) {
    setOpenMenu((current) => (current === menuId ? null : menuId));
  }

  return (
    <nav
      ref={navRef}
      aria-label="Primary navigation"
      className="hidden items-center gap-3 lg:flex xl:gap-5"
    >
      {navItems.map((item) => {
        const active = isRouteActive(pathname, item.href);
        const iconEntry = NAV_ICON_MAP[item.id];
        const NavIcon = iconEntry?.icon;

        if (item.kind === "mega-menu" && item.menuId) {
          const menuId = item.menuId;
          const isExpanded = openMenu === menuId;
          const panelId = `mega-menu-${menuId}`;

          return (
            <div key={item.id}>
              <button
                ref={(el) => {
                  triggerRefs.current[menuId] = el;
                }}
                type="button"
                aria-expanded={isExpanded}
                aria-controls={panelId}
                onClick={() => toggleMenu(menuId)}
                className={cn(
                  "inline-flex min-h-[44px] items-center gap-2 rounded-[8px] px-3 text-[15px] font-medium transition-colors duration-150 hover:bg-[var(--color-selected-bg)] hover:text-[var(--color-primary)]",
                  active || isExpanded
                    ? "text-[var(--color-primary)]"
                    : "text-[var(--color-text-primary)]"
                )}
              >
                {NavIcon ? (
                  <NavIcon
                    size={17}
                    strokeWidth={2}
                    aria-hidden="true"
                    style={{ color: iconEntry.color }}
                  />
                ) : null}
                <span>{item.label}</span>
                <ChevronDown
                  size={16}
                  strokeWidth={2}
                  aria-hidden="true"
                  className={cn(
                    "transition-transform duration-150",
                    isExpanded ? "rotate-180" : ""
                  )}
                />
              </button>

              {isExpanded ? (
                <div
                  id={panelId}
                  className="absolute left-0 right-0 top-full z-40 border-b border-[var(--color-border)] bg-[var(--color-surface)]"
                >
                  <div className="mx-auto max-w-[1440px] px-8 py-6">
                    {menuId === "calculators" ? (
                      <CalculatorMenu onNavigate={() => setOpenMenu(null)} />
                    ) : null}
                    {menuId === "categories" ? (
                      <CategoryMenu onNavigate={() => setOpenMenu(null)} />
                    ) : null}
                    {menuId === "converters" ? (
                      <ConverterMenu onNavigate={() => setOpenMenu(null)} />
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>
          );
        }

        return (
          <NavigationLink
            key={item.id}
            href={item.href}
            label={item.label}
            active={active}
            icon={
              NavIcon ? (
                <NavIcon
                  size={17}
                  strokeWidth={2}
                  aria-hidden="true"
                  style={{ color: iconEntry.color }}
                />
              ) : undefined
            }
          />
        );
      })}
    </nav>
  );
}
