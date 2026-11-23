import Link from "next/link";

const FOOTER_FONT = "Georgia, 'Times New Roman', serif";

const FOOTER_LINKS = [
  { label: "Privacy Policy", href: "/privacy-policy/" },
  { label: "Terms of Service", href: "/terms-of-service/" },
  { label: "Disclaimer", href: "/disclaimer/" },
  { label: "Contact Us", href: "/contact/" },
];

const LINK_CLASS =
  "underline decoration-[#C94A3A]/40 underline-offset-4 transition-colors hover:text-[#8A2E22] hover:decoration-[#8A2E22] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8A2E22]";

export function SiteFooter() {
  return (
    <footer
      className="h-[130px] w-full border-t border-[#C94A3A] bg-[#A9D4B3] px-4 py-5 text-center sm:px-6 sm:py-6"
      style={{ fontFamily: FOOTER_FONT }}
    >
      <div className="mt-6 flex w-full max-w-[1106px] flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[11px] uppercase leading-relaxed tracking-[0.1em] text-[#2C4433] sm:text-xs">
        <span>&copy; 2026 karmarahasya.com</span>

        {FOOTER_LINKS.map((link) => (
          <span key={link.href} className="flex items-center gap-x-3">
            <span aria-hidden="true" className="text-[#2C4433]/50">
              |
            </span>
            <Link href={link.href} className={LINK_CLASS}>
              {link.label}
            </Link>
          </span>
        ))}
      </div>
    </footer>
  );
}
