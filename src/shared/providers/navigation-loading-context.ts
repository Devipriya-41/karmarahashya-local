"use client";

import * as React from "react";

export type NavigationLoadingContextValue = {
  setSuspenseLoading: (active: boolean) => void;
  visible: boolean;
  revealing: boolean;
};

export const NavigationLoadingContext =
  React.createContext<NavigationLoadingContextValue | null>(null);

export function useNavigationLoadingContext() {
  const context = React.useContext(NavigationLoadingContext);
  if (!context) {
    throw new Error(
      "useNavigationLoadingContext must be used within NavigationLoadingProvider"
    );
  }
  return context;
}
