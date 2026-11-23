"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Menu, X } from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  hasDropdown?: boolean;
  active?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: "HOME", href: "/", active: true },
  { label: "BIRTH CHART", href: "#birth-chart", hasDropdown: true },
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

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const headerRef = React.useRef<HTMLElement>(null);
  const menuButtonRef = React.useRef<HTMLButtonElement>(null);
  const firstMobileLinkRef = React.useRef<HTMLAnchorElement>(null);

  const closeMenu = React.useCallback(() => {
    setIsMenuOpen(false);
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
    const desktopQuery = window.matchMedia("(min-width: 768px)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsMenuOpen(false);
      }
    };

    desktopQuery.addEventListener("change", handleChange);
    return () => desktopQuery.removeEventListener("change", handleChange);
  }, []);

  const renderLabel = (item: NavItem) => (
    <span className={item.active ? "relative inline-flex pb-1" : "inline-flex"}>
      {item.label}
      {item.active ? (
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
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className="inline-flex items-center gap-1 whitespace-nowrap py-1 text-[#30231E] transition-colors hover:text-[#C83B25] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9A94F]"
            >
              {renderLabel(item)}
              {item.hasDropdown ? (
                <ChevronDown className="size-3 shrink-0" aria-hidden="true" />
              ) : null}
            </Link>
          ))}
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
            {NAV_ITEMS.map((item, index) => (
              <li key={item.label} className="border-b border-[#EAE3D8] last:border-b-0">
                <Link
                  ref={index === 0 ? firstMobileLinkRef : undefined}
                  href={item.href}
                  aria-current={item.active ? "page" : undefined}
                  onClick={closeMenu}
                  className="flex items-center justify-between py-3 text-[#30231E] transition-colors hover:text-[#C83B25] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]"
                >
                  {renderLabel(item)}
                  {item.hasDropdown ? (
                    <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
