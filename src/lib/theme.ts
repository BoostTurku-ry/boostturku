export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "boost-theme";

/**
 * Runs inline in <head> before first paint, so there's no flash of the wrong theme.
 * A theme picked with the toggle wins; otherwise the site follows the device's
 * light/dark setting, and keeps following it if that changes while the page is open.
 */
export const themeInitScript = `(function(){var m=window.matchMedia("(prefers-color-scheme: dark)");function saved(){try{return localStorage.getItem("${THEME_STORAGE_KEY}")}catch(e){return null}}function apply(){var t=saved();document.documentElement.setAttribute("data-theme",t==="dark"||t==="light"?t:m.matches?"dark":"light")}apply();m.addEventListener("change",apply)})()`;

export function getTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

export function applyTheme(theme: Theme, persist = true) {
  document.documentElement.setAttribute("data-theme", theme);
  if (!persist) return;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage unavailable (private mode etc.) — theme still applies for this visit.
  }
}
