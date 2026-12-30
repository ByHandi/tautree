"use client";

import { PropsWithChildren } from "react";

import { Toaster } from "../ui/sonner";

import { ThemeProvider } from "./theme-provider";

function Providers({ children }: PropsWithChildren) {
  return (
    <ThemeProvider>
      {children}
      {/* `--toast-bottom` is set where a tab bar covers the bottom of the screen (globals.css). */}
      <Toaster
        position="bottom-right"
        offset={{ bottom: "var(--toast-bottom, 24px)" }}
        mobileOffset={{ bottom: "var(--toast-bottom, 16px)" }}
      />
    </ThemeProvider>
  );
}

export default Providers;
