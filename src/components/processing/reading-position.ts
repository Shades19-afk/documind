"use client";

import { useSyncExternalStore } from "react";

const changeEvent = "dm-reading-position";
const key = (userId: string) => `dm-reading-position:${userId}`;

export function saveReadingPosition(userId: string, documentId: string, percent: number) {
  const next = JSON.stringify({ documentId, percent: Math.round(percent) });
  try {
    if (localStorage.getItem(key(userId)) === next) return;
    localStorage.setItem(key(userId), next);
    window.dispatchEvent(new Event(changeEvent));
  } catch {}
}

function subscribe(update: () => void) {
  window.addEventListener(changeEvent, update);
  window.addEventListener("storage", update);
  return () => {
    window.removeEventListener(changeEvent, update);
    window.removeEventListener("storage", update);
  };
}

export function useReadingPosition(userId?: string) {
  const raw = useSyncExternalStore(subscribe, () => {
    try { return userId ? localStorage.getItem(key(userId)) ?? "" : ""; } catch { return ""; }
  }, () => "");
  try { return JSON.parse(raw) as { documentId: string; percent: number }; } catch { return null; }
}

export function getSavedReadingPosition(userId: string) {
  try {
    return JSON.parse(localStorage.getItem(key(userId)) ?? "null") as { documentId: string; percent: number } | null;
  } catch { return null; }
}
