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
import {
  MUHURTA_ITEMS,
  MuhurtaDropdown,
} from "@/shared/layout/muhurta-dropdown";

interface NavItem {
  label: string;
  href: string;
  hasDropdown?: boolean;
  dropdownId?: string;
  items?: BirthChartMenuItem[];
}

const GOCARA_ITEMS: BirthChartMenuItem[] = [
  {
    title: "Guru Gocara (Jupiter Transit)",
    description: "Jupiter’s transit through the signs",
    href: "/tools/guru-gocara/",
  },
  {
    title: "Surya Sankranti",
    description: "The Sun’s entry into each sign",
    href: "/tools/surya-sankranti/",
  },
  {
    title: "Rāhu–Ketu Gocara (Rāhu–Ketu Transit)",
    description: "The nodes’ transit through the signs",
    href: "/tools/rahu-ketu-gocara/",
  },
];

const NAV_ITEMS: NavItem[] = [
  { label: "HOME", href: "/" },
  {
    label: "BIRTH CHART",
    href: "#birth-chart",
    hasDropdown: true,
    dropdownId: "birth-chart",
    items: BIRTH_CHART_ITEMS,
  },
  {
    label: "MUHŪRTA",
    href: "#muhurta",
    hasDropdown: true,
    dropdownId: "muhurta",
    items: MUHURTA_ITEMS,
  },
  { label: "COMPATIBILITY", href: "/tools/marriage-compatibility" },
  {
    label: "GOCARA PHALA",
    href: "#gocara-phala",
    hasDropdown: true,
    dropdownId: "gocara-phala",
    items: GOCARA_ITEMS,
  },
  { label: "NUMEROLOGY", href: "/tools/numerology/" },
  { label: "BLOG", href: "/blog" },
];

const NAV_FONT_FAMILY = "Georgia, 'Times New Roman', serif";
const NAV_FONT_SIZE = "clamp(10px, 1vw, 15px)";
const ACCENT_GRADIENT =
  "linear-gradient(90deg, #C83B25 0%, #C83B25 20%, #D9A94F 20%, #D9A94F 40%, #EAE3D8 40%, #EAE3D8 60%, #D9A94F 60%, #D9A94F 80%, #C83B25 80%, #C83B25 100%)";

const NAV_ITEM_CLASS =
  "inline-flex items-center gap-1 whitespace-nowrap py-1 text-[#30231E] transition-colors hover:text-[#C83B25] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9A94F]";

function normalizePathname(pathname: string) {
  const path = pathname.split(/[?#]/)[0] ?? "";
  const withLeadingSlash = path.startsWith("/") ? path : `/${path}`;
  return withLeadingSlash.length > 1
    ? withLeadingSlash.replace(/\/+$/, "")
    : "/";
}

function isRouteActive(pathname: string, href: string) {
  if (!href || href.startsWith("#")) return false;

  const current = normalizePathname(pathname);
  const target = normalizePathname(href);

  if (target === "/") return current === "/";
  return current === target || current.startsWith(`${target}/`);
}

function isNavItemActive(item: NavItem, pathname: string) {
  const hasActiveChild =
    item.items?.some((child) => isRouteActive(pathname, child.href)) ?? false;
  return hasActiveChild || isRouteActive(pathname, item.href);
}

function getActiveNavItem(pathname: string) {
  return NAV_ITEMS.find((item) => isNavItemActive(item, pathname)) ?? null;
}

const UNDERLINE_TRANSITION =
  "left 300ms ease, width 300ms ease, top 300ms ease, opacity 200ms ease";
const UNDERLINE_FADE_TRANSITION = "opacity 200ms ease";

function useAnimatedUnderline(
  containerRef: React.RefObject<HTMLElement | null>,
  activeLabel: string | null,
  enabled = true
) {
  const indicatorRef = React.useRef<HTMLSpanElement>(null);
  const readyRef = React.useRef(false);

  React.useEffect(() => {
    const indicator = indicatorRef.current;
    if (!indicator) return;

    if (!enabled) {
      indicator.style.opacity = "0";
      indicator.style.transition = UNDERLINE_FADE_TRANSITION;
      readyRef.current = false;
      return;
    }

    let frame = 0;
    let readyFrame = 0;

    const measure = () => {
      const container = containerRef.current;
      const label = container?.querySelector<HTMLElement>(
        '[data-nav-active="true"]'
      );

      if (!activeLabel || !container || !label) {
        indicator.style.opacity = "0";
        return;
      }

      const containerRect = container.getBoundingClientRect();
      const labelRect = label.getBoundingClientRect();

      if (containerRect.width === 0 || labelRect.width === 0) {
        indicator.style.opacity = "0";
        return;
      }

      indicator.style.left = `${
        labelRect.left - containerRect.left + labelRect.width / 2
      }px`;
      indicator.style.width = `${labelRect.width}px`;
      indicator.style.top = `${labelRect.bottom - containerRect.top + 4}px`;
      indicator.style.opacity = "1";

      if (!readyRef.current) {
        readyRef.current = true;
        readyFrame = window.requestAnimationFrame(() => {
          if (indicatorRef.current) {
            indicatorRef.current.style.transition = UNDERLINE_TRANSITION;
          }
        });
      }
    };

    const scheduleMeasure = () => {
      if (frame !== 0) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        measure();
      });
    };

    measure();

    window.addEventListener("resize", scheduleMeasure);

    const container = containerRef.current;
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(scheduleMeasure);

    if (observer && container) {
      observer.observe(container);
      const label = container.querySelector<HTMLElement>(
        '[data-nav-active="true"]'
      );
      if (label) observer.observe(label);
    }

    return () => {
      if (frame !== 0) window.cancelAnimationFrame(frame);
      if (readyFrame !== 0) window.cancelAnimationFrame(readyFrame);
      window.removeEventListener("resize", scheduleMeasure);
      observer?.disconnect();
    };
  }, [activeLabel, containerRef, enabled]);

  return indicatorRef;
}

function NavUnderline({
  indicatorRef,
}: {
  indicatorRef: React.RefObject<HTMLSpanElement | null>;
}) {
  return (
    <span
      ref={indicatorRef}
      aria-hidden="true"
      data-nav-underline="true"
      className="pointer-events-none absolute h-px bg-[#C83B25] opacity-0"
      style={{
        transform: "translateX(-50%)",
        transition: UNDERLINE_FADE_TRANSITION,
      }}
    />
  );
}

export function Header() {
  const pathname = usePathname();
  const activeItem = React.useMemo(
    () => getActiveNavItem(pathname),
    [pathname]
  );
  const activeLabel = activeItem?.label ?? null;

  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [lastPathname, setLastPathname] = React.useState(pathname);
  const [openDropdown, setOpenDropdown] = React.useState<string | null>(null);
  const [mobileDropdown, setMobileDropdown] = React.useState<string | null>(null);
  const headerRef = React.useRef<HTMLElement>(null);
  const menuButtonRef = React.useRef<HTMLButtonElement>(null);
  const dropdownTriggerRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const firstMobileLinkRef = React.useRef<HTMLAnchorElement>(null);
  const desktopNavRef = React.useRef<HTMLElement>(null);
  const mobileNavRef = React.useRef<HTMLElement>(null);

  const desktopUnderlineRef = useAnimatedUnderline(
    desktopNavRef,
    activeLabel
  );
  const mobileUnderlineRef = useAnimatedUnderline(
    mobileNavRef,
    activeLabel,
    isMenuOpen
  );

  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpenDropdown(null);
  }

  const closeOpenDropdown = React.useCallback(() => {
    setOpenDropdown(null);
  }, []);

  const closeMenu = React.useCallback(() => {
    setIsMenuOpen(false);
    setMobileDropdown(null);
    closeOpenDropdown();
    menuButtonRef.current?.focus();
  }, [closeOpenDropdown]);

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
    if (!openDropdown) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeOpenDropdown();
        dropdownTriggerRefs.current[openDropdown]?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeOpenDropdown, openDropdown]);

  React.useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 768px)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsMenuOpen(false);
        setMobileDropdown(null);
        closeOpenDropdown();
      }
    };

    desktopQuery.addEventListener("change", handleChange);
    return () => desktopQuery.removeEventListener("change", handleChange);
  }, [closeOpenDropdown]);

  React.useEffect(() => {
    if (!openDropdown) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) {
        closeOpenDropdown();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [closeOpenDropdown, openDropdown]);

  const renderLabel = (item: NavItem, isActive: boolean) => (
    <span
      data-nav-label="true"
      data-nav-active={isActive ? "true" : undefined}
      className="inline-flex"
    >
      {item.label}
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
          ref={desktopNavRef}
          aria-label="Primary navigation"
          className="relative hidden min-w-0 items-center gap-x-2.5 md:flex lg:gap-x-6 xl:gap-x-8"
          style={{
            fontFamily: NAV_FONT_FAMILY,
            fontSize: NAV_FONT_SIZE,
            letterSpacing: "0.09em",
          }}
        >
          <NavUnderline indicatorRef={desktopUnderlineRef} />
          {NAV_ITEMS.map((item) => {
            const isActive = activeItem?.label === item.label;

            if (item.items && item.dropdownId) {
              const dropdownId = item.dropdownId;
              const isOpen = openDropdown === dropdownId;

              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => setOpenDropdown(dropdownId)}
                  onMouseLeave={() =>
                    setOpenDropdown((current) => (current === dropdownId ? null : current))
                  }
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                      setOpenDropdown((current) => (current === dropdownId ? null : current));
                    }
                  }}
                >
                  <button
                    ref={(node) => {
                      dropdownTriggerRefs.current[dropdownId] = node;
                    }}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`${dropdownId}-dropdown`}
                    onClick={() =>
                      setOpenDropdown((current) => (current === dropdownId ? null : dropdownId))
                    }
                    className={`${NAV_ITEM_CLASS} cursor-pointer`}
                  >
                    {renderLabel(item, isActive)}
                    <ChevronDown
                      className={`size-3 shrink-0 transition-transform duration-150 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {dropdownId === "muhurta" ? (
                    <MuhurtaDropdown
                      open={isOpen}
                      onNavigate={closeOpenDropdown}
                    />
                  ) : dropdownId === "gocara-phala" ? (
                    <MuhurtaDropdown
                      open={isOpen}
                      onNavigate={closeOpenDropdown}
                      items={GOCARA_ITEMS}
                      id="gocara-phala-dropdown"
                    />
                  ) : (
                    <BirthChartDropdown
                      open={isOpen}
                      onNavigate={closeOpenDropdown}
                    />
                  )}
                </div>
              );
            }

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
          ref={mobileNavRef}
          aria-label="Mobile navigation"
          className="relative mx-auto w-full max-w-[1500px] px-5 pb-5 pt-1 sm:px-8"
          style={{
            fontFamily: NAV_FONT_FAMILY,
            fontSize: "14px",
            letterSpacing: "0.08em",
          }}
        >
          <NavUnderline indicatorRef={mobileUnderlineRef} />
          <ul className="flex flex-col">
            {NAV_ITEMS.map((item, index) => {
              const isActive = activeItem?.label === item.label;

              if (item.items) {
                const isExpanded = mobileDropdown === item.label;
                const mobileMenuId = `mobile-${item.dropdownId ?? "nav"}-menu`;

                return (
                  <li key={item.label} className="border-b border-[#EAE3D8] last:border-b-0">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      aria-controls={mobileMenuId}
                      onClick={() =>
                        setMobileDropdown((current) =>
                          current === item.label ? null : item.label
                        )
                      }
                      className="flex w-full cursor-pointer items-center justify-between py-3 text-left text-[#30231E] transition-colors hover:text-[#C83B25] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]"
                    >
                      {renderLabel(item, isActive)}
                      <ChevronDown
                        className={`size-4 shrink-0 transition-transform duration-150 ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    <ul
                      id={mobileMenuId}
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
