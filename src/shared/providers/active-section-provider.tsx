"use client";

import * as React from "react";

interface ActiveSectionContextValue {
  /** Empty string means the top of the home page (HOME). */
  activeSection: string;
  setActiveSection: (section: string) => void;
}

const ActiveSectionContext = React.createContext<ActiveSectionContextValue | null>(null);

export function ActiveSectionProvider({ children }: { children: React.ReactNode }) {
  const [activeSection, setActiveSection] = React.useState("");

  const value = React.useMemo(
    () => ({ activeSection, setActiveSection }),
    [activeSection],
  );

  return (
    <ActiveSectionContext.Provider value={value}>
      {children}
    </ActiveSectionContext.Provider>
  );
}

export function useActiveSection() {
  const context = React.useContext(ActiveSectionContext);

  if (!context) {
    throw new Error("useActiveSection must be used within an ActiveSectionProvider");
  }

  return context;
}
