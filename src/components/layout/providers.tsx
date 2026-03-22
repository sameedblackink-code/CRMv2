"use client";

import { SessionProvider } from "next-auth/react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { Toaster } from "sonner";

import { ConfirmDialogProvider } from "@/components/providers/confirm-dialog-provider";

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>
            <SessionProvider basePath="/digicrm/api/auth">
                <ConfirmDialogProvider>
                    {children}
                    <Toaster position="top-right" richColors closeButton />
                </ConfirmDialogProvider>
            </SessionProvider>
        </NextThemesProvider>
    );
}


