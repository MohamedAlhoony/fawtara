// lib/createEmotionCache.ts
'use client";';
import createCache from "@emotion/cache";
import rtlPlugin from "stylis-plugin-rtl";
import { prefixer } from "stylis";

export default function createEmotionCache(isRtl = false) {
  return createCache({
    key: isRtl ? "mui-rtl" : "mui",
    stylisPlugins: isRtl ? [prefixer, rtlPlugin] : [],
  });
}
