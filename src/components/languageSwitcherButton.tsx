"use client";

import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { Button } from "@mui/material";
import { useTranslations } from "next-intl";

export default function LanguageSwitcher({ color }: { color?: string }) {
  const pathname = usePathname(); // e.g., /en/about
  const router = useRouter();
  const searchParams = useSearchParams(); // Retrieve current query parameters
  const t = useTranslations("app");
  const params = useParams();
  const { locale } = params; // e.g., 'en' or 'ar'

  const changeLanguage = (newLocale: "en" | "ar") => {
    const segments = pathname.split("/");
    segments[1] = newLocale; // Replace the locale in the URL
    const newPath = segments.join("/");

    // Append query parameters to the new URL
    const queryString = searchParams.toString();
    const newUrl = queryString ? `${newPath}?${queryString}` : newPath;

    router.push(newUrl);
  };

  return (
    <Button
      sx={{ color: color ?? undefined }}
      variant="text"
      onClick={() => changeLanguage(locale === "en" ? "ar" : "en")}
    >
      {t("login.localeButton")}
    </Button>
  );
}
