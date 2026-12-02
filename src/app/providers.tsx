"use client";

import { ThemeProvider } from "next-themes";

import { PushNotificationProvider } from "@/components/push/notification-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      enableSystem
      defaultTheme="dark"
      disableTransitionOnChange
    >
      <PushNotificationProvider>
        <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
        <Toaster position="bottom-right" richColors closeButton />
      </PushNotificationProvider>
    </ThemeProvider>
  );
}

