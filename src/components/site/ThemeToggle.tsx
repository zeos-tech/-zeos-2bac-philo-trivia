"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import type { Locale } from "@/i18n/locales";
import { SITE_CONTENT } from "@/i18n/site-content";

export type Theme = "system" | "light" | "dark";

const STORAGE_KEY = "zeos-theme";
const ORDER: Theme[] = ["system", "light", "dark"];
const LIGHT = "#f6f1e7";
const DARK = "#14120f";

const listeners = new Set<() => void>();

function read(): Theme {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
}

/** The theme is a `color-scheme` on <html>; the CSS resolves the tokens. */
function apply(theme: Theme) {
  const root = document.documentElement;
  if (theme === "system") root.style.removeProperty("color-scheme");
  else root.style.colorScheme = theme;

  document
    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    .forEach((meta) => {
      const media = meta.getAttribute("media") ?? "";
      const color =
        theme === "system"
          ? media.includes("dark")
            ? DARK
            : LIGHT
          : theme === "dark"
            ? DARK
            : LIGHT;
      meta.setAttribute("content", color);
    });
}

function write(theme: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage can be unavailable; the choice still applies to this page.
  }
  apply(theme);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/**
 * Three states, not two: the default follows the device, and a student who
 * revises at night can pin the theme without changing their phone settings.
 */
export function ThemeToggle({ locale }: { locale: Locale }) {
  const copy = SITE_CONTENT[locale].chrome.theme;
  const theme = useSyncExternalStore<Theme>(subscribe, read, () => "system");

  const Icon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;
  const label = `${copy.label}: ${copy[theme]}`;

  return (
    <button
      type="button"
      onClick={() => {
        const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length];
        write(next);
      }}
      aria-label={label}
      title={label}
      className="rounded-lg p-2 text-ink-3 transition-colors hover:bg-well hover:text-ink"
    >
      <Icon aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
    </button>
  );
}
