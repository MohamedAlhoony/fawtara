"use client";
import React from "react";
import { Tajawal } from "next/font/google";
import { usePathname } from "next/navigation";
import Script from "next/script";
const tajawal = Tajawal({
  subsets: ["arabic"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-tajawal",
});

function layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname(); // Get the current pathname
  const locale = pathname.split("/")[1]; // Extract the locale from the URL (e.g., "en" or "ar")
  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={tajawal.variable}
    >
      <body>
        <Script
          src="https://www.google.com/recaptcha/api.js"
          strategy="lazyOnload"
        />
        {children}
      </body>
    </html>
  );
}

export default layout;
