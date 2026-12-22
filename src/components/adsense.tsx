"use client";

import { useSyncExternalStore } from "react";
import { getUserPreferences, STORAGE_KEYS } from "@/lib/storage/browser-storage";

function subscribe(onChange: () => void) {
  function sync(event: StorageEvent) {
    if (event.key === null || event.key === STORAGE_KEYS.preferences) onChange();
  }
  window.addEventListener("storage", sync);
  window.addEventListener("advertising-change", onChange);
  return () => {
    window.removeEventListener("storage", sync);
    window.removeEventListener("advertising-change", onChange);
  };
}

export function useAdvertisingPreference() {
  return useSyncExternalStore(subscribe, () => getUserPreferences().advertising === true, () => null);
}

export function AdSense({ client }: { client: string }) {
  const allowed = useAdvertisingPreference();
  if (!allowed) return null;

  return (
    <script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`}
      crossOrigin="anonymous"
    />
  );
}
