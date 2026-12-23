"use client";

import { useSyncExternalStore } from "react";

type Theme = "light" | "dark" | "system";
const key = "dm-theme";
const event = "dm-theme-change";
let memoryPreference: Theme = "system";

function preference(): Theme {
  try {
    const value = localStorage.getItem(key);
    return value === "light" || value === "dark" ? value : "system";
  } catch {}
  return memoryPreference;
}

function applyTheme() {
  const value = preference();
  const dark = value === "dark" || (value === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

function subscribe(callback: () => void) {
  const media = matchMedia("(prefers-color-scheme: dark)");
  function update() {
    applyTheme();
    callback();
  }
  media.addEventListener("change", update);
  window.addEventListener("storage", update);
  window.addEventListener(event, update);
  return () => {
    media.removeEventListener("change", update);
    window.removeEventListener("storage", update);
    window.removeEventListener(event, update);
  };
}

export function ThemeToggle({ labeled = false }: { labeled?: boolean }) {
  const value = useSyncExternalStore(subscribe, preference, () => "system" as Theme);
  return (
    <label className="theme-control" title="Color theme">
      <svg className="theme-symbol" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <g className="sun-rays"><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" /></g>
        <circle className="sun-disc" cx="12" cy="12" r="5" />
        <path className="moon-disc" d="M20 15A9 9 0 0 1 9 4a8.6 8.6 0 1 0 11 11Z" />
      </svg>
      {labeled && <span>Appearance</span>}
      <select aria-label="Color theme" value={value} onChange={(e) => {
        memoryPreference = e.target.value as Theme;
        try { localStorage.setItem(key, memoryPreference); } catch {}
        window.dispatchEvent(new Event(event));
      }}>
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
  );
}
