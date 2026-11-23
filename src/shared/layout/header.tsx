"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import {
  BIRTH_CHART_ITEMS,
  BirthChartDropdown,
  type BirthChartMenuItem,
} from "@/features/birth-chart/components/birth-chart-dropdown";
import { useActiveSection } from "@/shared/providers/active-section-provider";

interface NavItem {
  label: string;
  href: string;
  hasDropdown?: boolean;
  items?: BirthChartMenuItem[];
}

const NAV_ITEMS: NavItem[] = [
  { label: "HOME", href: "/" },
  {
    label: "BIRTH CHART",
    href: "#birth-chart",
    hasDropdown: true,
    items: BIRTH_CHART_ITEMS,
  },
  { label: "MUHŪRTA", href: "#muhurta", hasDropdown: true },
  { label: "COMPATIBILITY", href: "#compatibility" },
  { label: "GOCARA PHALA", href: "#gocara-phala", hasDropdown: true },
  { label: "NUMEROLOGY", href: "#numerology" },
  { label: "BLOG", href: "#blog" },
];

const NAV_FONT_FAMILY = "Georgia, 'Times New Roman', serif";
const NAV_FONT_SIZE = "clamp(10px, 1vw, 15px)";
const ACCENT_GRADIENT =
  "linear-gradient(90deg, #C83B25 0%, #C83B25 20%, #D9A94F 20%, #D9A94F 40%, #EAE3D8 40%, #EAE3D8 60%, #D9A94F 60%, #D9A94F 80%, #C83B25 80%, #C83B25 100%)";

const NAV_ITEM_CLASS =
  "inline-flex items-center gap-1 whitespace-nowrap py-1 text-[#30231E] transition-colors hover:text-[#C83B25] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9A94F]";

export function Header() {
  const pathname = usePathname();
  const { activeSection } = useActiveSection();
  const isHomeActive = pathname !== "/" || activeSection === "";
  const isNavItemActive = (item: NavItem) => item.href === "/" && isHomeActive;

  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [isBirthChartOpen, setIsBirthChartOpen] = React.useState(false);
  const [mobileDropdown, setMobileDropdown] = React.useState<string | null>(null);
  const headerRef = React.useRef<HTMLElement>(null);
  const menuButtonRef = React.useRef<HTMLButtonElement>(null);
  const birthChartTriggerRef = React.useRef<HTMLButtonElement>(null);
  const firstMobileLinkRef = React.useRef<HTMLAnchorElement>(null);

  const closeMenu = React.useCallback(() => {
    setIsMenuOpen(false);
    setMobileDropdown(null);
    menuButtonRef.current?.focus();
  }, []);

  React.useEffect(() => {
    if (!isMenuOpen) return;

    firstMobileLinkRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false);
        setMobileDropdown(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isMenuOpen, closeMenu]);

  React.useEffect(() => {
    if (!isBirthChartOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsBirthChartOpen(false);
        birthChartTriggerRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isBirthChartOpen]);

  React.useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 768px)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsMenuOpen(false);
        setMobileDropdown(null);
      }
    };

    desktopQuery.addEventListener("change", handleChange);
    return () => desktopQuery.removeEventListener("change", handleChange);
  }, []);

  const renderLabel = (item: NavItem, isActive: boolean) => (
    <span className={isActive ? "relative inline-flex pb-1" : "inline-flex"}>
      {item.label}
      {isActive ? (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-px bg-[#C83B25]"
        />
      ) : null}
    </span>
  );

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 w-full border-b border-[#EAE3D8] bg-white"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[3px]"
        style={{ backgroundImage: ACCENT_GRADIENT }}
      />

      <div className="mx-auto flex h-[72px] w-full max-w-[1500px] items-center justify-between gap-4 px-5 sm:px-8 md:h-[84px] lg:h-[92px] lg:px-10">
        <Link href="/" className="flex shrink-0 items-center" aria-label="Karma Rahasya home">
          <Image
            src="/logo/logo-horizontal-dark.svg"
            alt="Karma Rahasya"
            width={2351}
            height={583}
            priority
            draggable={false}
            className="h-auto w-[158px] select-none md:w-[176px] lg:w-[260px]"
          />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden min-w-0 items-center gap-x-2.5 md:flex lg:gap-x-6 xl:gap-x-8"
          style={{
            fontFamily: NAV_FONT_FAMILY,
            fontSize: NAV_FONT_SIZE,
            letterSpacing: "0.09em",
          }}
        >
          {NAV_ITEMS.map((item) => {
            if (item.items) {
              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => setIsBirthChartOpen(true)}
                  onMouseLeave={() => setIsBirthChartOpen(false)}
                >
                  <button
                    ref={birthChartTriggerRef}
                    type="button"
                    aria-expanded={isBirthChartOpen}
                    aria-controls="birth-chart-dropdown"
                    onClick={() => setIsBirthChartOpen((open) => !open)}
                    className={`${NAV_ITEM_CLASS} cursor-pointer`}
                  >
                    {renderLabel(item, isNavItemActive(item))}
                    <ChevronDown
                      className={`size-3 shrink-0 transition-transform duration-150 ${
                        isBirthChartOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <BirthChartDropdown
                    open={isBirthChartOpen}
                    onNavigate={() => setIsBirthChartOpen(false)}
                  />
                </div>
              );
            }

            const isActive = isNavItemActive(item);

            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={NAV_ITEM_CLASS}
              >
                {renderLabel(item, isActive)}
                {item.hasDropdown ? (
                  <ChevronDown className="size-3 shrink-0" aria-hidden="true" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <button
          ref={menuButtonRef}
          type="button"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-[#EAE3D8] text-[#30231E] transition-colors hover:border-[#D9A94F] hover:text-[#C83B25] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F] md:hidden"
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? (
            <X className="size-5" aria-hidden="true" />
          ) : (
            <Menu className="size-5" aria-hidden="true" />
          )}
        </button>
      </div>

      <div
        id="mobile-navigation"
        className={`absolute inset-x-0 top-full border-b border-[#EAE3D8] bg-white shadow-[0_18px_30px_-24px_rgba(48,35,30,0.45)] md:hidden ${
          isMenuOpen ? "block" : "hidden"
        }`}
      >
        <nav
          aria-label="Mobile navigation"
          className="mx-auto w-full max-w-[1500px] px-5 pb-5 pt-1 sm:px-8"
          style={{
            fontFamily: NAV_FONT_FAMILY,
            fontSize: "14px",
            letterSpacing: "0.08em",
          }}
        >
          <ul className="flex flex-col">
            {NAV_ITEMS.map((item, index) => {
              if (item.items) {
                const isExpanded = mobileDropdown === item.label;

                return (
                  <li key={item.label} className="border-b border-[#EAE3D8] last:border-b-0">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      aria-controls="mobile-birth-chart-menu"
                      onClick={() =>
                        setMobileDropdown((current) =>
                          current === item.label ? null : item.label
                        )
                      }
                      className="flex w-full cursor-pointer items-center justify-between py-3 text-left text-[#30231E] transition-colors hover:text-[#C83B25] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]"
                    >
                      {renderLabel(item, isNavItemActive(item))}
                      <ChevronDown
                        className={`size-4 shrink-0 transition-transform duration-150 ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    <ul
                      id="mobile-birth-chart-menu"
                      className={`pb-2 pl-4 ${isExpanded ? "block" : "hidden"}`}
                    >
                      {item.items.map((child) => (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            onClick={closeMenu}
                            className="block py-2 pr-2 text-[#30231E] transition-colors hover:text-[#C83B25] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]"
                          >
                            <span className="block text-[15px] leading-snug">
                              {child.title}
                            </span>
                            <span className="mt-0.5 block text-[13px] leading-snug text-[#8E8682]">
                              {child.description}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              }

              const isActive = isNavItemActive(item);

              return (
                <li key={item.label} className="border-b border-[#EAE3D8] last:border-b-0">
                  <Link
                    ref={index === 0 ? firstMobileLinkRef : undefined}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={closeMenu}
                    className="flex items-center justify-between py-3 text-[#30231E] transition-colors hover:text-[#C83B25] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]"
                  >
                    {renderLabel(item, isActive)}
                    {item.hasDropdown ? (
                      <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
