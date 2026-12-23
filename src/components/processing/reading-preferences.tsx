"use client";

import { useSyncExternalStore } from "react";

export type ReadingPreferences = {
  surface: string;
  font: string;
  size: string;
  spacing: string;
  width: string;
  focus: string;
};
const defaults: ReadingPreferences = { surface: "system", font: "serif", size: "18", spacing: "1.75", width: "940", focus: "off" };
const key = "dm-reading-preferences";
const event = "dm-reading-change";
function snapshot() {
  try { return localStorage.getItem(key) || ""; } catch { return ""; }
}
function subscribe(update: () => void) {
  window.addEventListener(event, update);
  window.addEventListener("storage", update);
  return () => {
    window.removeEventListener(event, update);
    window.removeEventListener("storage", update);
  };
}
export function useReadingPreferences() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "");
  let preferences = defaults;
  try { preferences = { ...defaults, ...JSON.parse(raw || "{}") }; } catch {}
  function update(field: keyof ReadingPreferences, value: string) {
    try { localStorage.setItem(key, JSON.stringify({ ...preferences, [field]: value })); } catch {}
    window.dispatchEvent(new Event(event));
  }
  return { preferences, update };
}
export function ReadingMenu({ preferences, update }: {
  preferences: ReadingPreferences;
  update: (key: keyof ReadingPreferences, value: string) => void;
}) {
  const fields: { key: keyof ReadingPreferences; label: string; options: [string,string][] }[] = [
    { key: "surface", label: "Paper", options: [["system","App theme"],["light","Light"],["sepia","Sepia"],["dark","Dark"]] },
    { key: "font", label: "Typeface", options: [["serif","Serif"],["sans","Sans serif"]] },
    { key: "size", label: "Text size", options: [["16","Small"],["18","Medium"],["21","Large"],["24","Extra large"]] },
    { key: "spacing", label: "Line spacing", options: [["1.45","Compact"],["1.75","Comfortable"],["2.1","Spacious"]] },
    { key: "width", label: "Text width", options: [["680","Narrow"],["940","Standard"],["1200","Wide"]] },
    { key: "focus", label: "Focus mode", options: [["off","Off"],["on","On"]] },
  ];
  return <details className="reading-menu">
    <summary>Reading preferences</summary>
    <div>{fields.map(({key, label, options}) => <label key={key}>{label}
      <select value={preferences[key]} onChange={(e) => update(key, e.target.value)}>
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </label>)}</div>
  </details>;
}
