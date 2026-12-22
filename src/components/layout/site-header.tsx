import Link from "next/link";
import { BrandLogo } from "@/components/brand/brand-logo";
import { DesktopNavigation } from "@/components/layout/desktop-navigation";
import { HeaderActions } from "@/components/layout/header-actions";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import { Container } from "@/components/shared/container";
import { SITE_CONFIG } from "@/config/site";

export function SiteHeader() {
  return (
    <header className="@container/site-header sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
      <Container>
        <div className="flex h-[54px] items-center justify-between gap-3 md:h-[58px] lg:h-[60px]">
          <Link
            href="/"
            aria-label={`${SITE_CONFIG.name} home`}
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-[8px] pr-1"
          >
            <BrandLogo variant="full" />
          </Link>

          <div className="hidden min-w-0 items-center @min-[1024px]/site-header:flex">
            <DesktopNavigation />
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <HeaderActions />
            <MobileNavigation />
          </div>
        </div>
      </Container>
    </header>
  );
}
