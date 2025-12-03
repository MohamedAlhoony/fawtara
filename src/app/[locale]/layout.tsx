"use client";
import { CacheProvider } from "@emotion/react";
import createEmotionCache from "@/utils/rtl-cache";
import { NextIntlClientProvider } from "next-intl";
import en from "../../../public/locales/en/common.json";
import ar from "../../../public/locales/ar/common.json";
import { useParams } from "next/navigation";
import ThemeContextProvider from "../../lib/providers/ThemeProvider";
import ReactQueryProvider from "../../lib/providers/ReactQueryProvider";
import { AppWrapperProvidor } from "../../lib/providers/AppProvider";
import { ToastProvider } from "@/lib/providers/ToastProvider";
import { AuthProvider } from "@/lib/providers/AuthProvider";
import "../globals.css";
import { UserProvider } from "@/lib/providers/UserProvider";
const locales = {
  en,
  ar,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { locale } = useParams<{ locale: "ar" | "en" }>();
  const messages = locales[locale] || locales.en;
  const isRtl = locale === "ar";
  const emotionCache = createEmotionCache(isRtl);
  return (
    <div>
      <ReactQueryProvider>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ThemeContextProvider>
            <AuthProvider>
              <AppWrapperProvidor>
                <ToastProvider>
                  <UserProvider>
                    <CacheProvider value={emotionCache}>
                      {children}
                    </CacheProvider>
                  </UserProvider>
                </ToastProvider>
              </AppWrapperProvidor>
            </AuthProvider>
          </ThemeContextProvider>
        </NextIntlClientProvider>
      </ReactQueryProvider>
    </div>
  );
}
