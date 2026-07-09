"use client";

import { ThemeProvider as NextThemes } from "next-themes";
import { SessionProvider } from "next-auth/react";
import type { ReactNode } from "react";
import { QueryProvider } from "./query-provider";
import { ToastProvider } from "@/components/ui/toast";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <QueryProvider>
        <NextThemes attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <ToastProvider>{children}</ToastProvider>
        </NextThemes>
      </QueryProvider>
    </SessionProvider>
  );
}
