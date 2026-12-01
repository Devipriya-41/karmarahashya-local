import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/shared/providers/theme-provider";
import { ActiveSectionProvider } from "@/shared/providers/active-section-provider";
import {
  NavigationLoadingOverlay,
  NavigationLoadingProvider,
} from "@/shared/providers/navigation-loading-provider";
import { TooltipProvider } from "@/shared/ui/tooltip";
import { Header } from "@/shared/layout/header";
import { SiteFooter } from "@/shared/layout/site-footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KarmaRahasya | Next.js Shadcn RAG Boilerplate",
  description:
    "Production-ready boilerplate for Next.js 16, TypeScript, Tailwind CSS, Shadcn UI, Drizzle ORM, PostgreSQL with pgvector, and full RAG pipeline.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <NavigationLoadingProvider>
          <NavigationLoadingOverlay />
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <ActiveSectionProvider>
              <TooltipProvider>
                <Header />
                <main className="flex-1">{children}</main>
                <SiteFooter />
              </TooltipProvider>
            </ActiveSectionProvider>
          </ThemeProvider>
        </NavigationLoadingProvider>
      </body>
    </html>
  );
}
