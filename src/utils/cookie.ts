// src/utils/cookie.ts
import Cookies from "js-cookie";

// Set a cookie
export const setCookie = (
  name: string,
  value: string,
  options?: Cookies.CookieAttributes
) => {
  Cookies.set(name, value, options);
};

// Get a cookie
export const getCookie = (name: string) => {
  return Cookies.get(name);
};

// Delete a cookie
export const deleteCookie = (name: string) => {
  Cookies.remove(name);
};
