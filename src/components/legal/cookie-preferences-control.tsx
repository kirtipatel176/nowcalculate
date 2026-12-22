"use client";

import { useState } from "react";
import { useAdvertisingPreference } from "@/components/adsense";
import { LEGACY_STORAGE_KEYS, STORAGE_KEYS, getUserPreferences, updateUserPreferences } from "@/lib/storage/browser-storage";

export function CookiePreferencesControl() {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const advertising = useAdvertisingPreference();

  function changeAdvertising(enabled: boolean) {
    updateUserPreferences({ advertising: enabled });
    if ((getUserPreferences().advertising === true) !== enabled) {
      setStatusMessage("Could not save this choice. Check your browser storage settings.");
      return;
    }
    if (enabled) {
      window.dispatchEvent(new Event("advertising-change"));
      return;
    }
    // Reload to unload any previously executed Google scripts.
    window.location.reload();
  }

  function clearAllLocalStorage() {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.favorites);
      window.localStorage.removeItem(STORAGE_KEYS.recent);
      window.localStorage.removeItem(STORAGE_KEYS.preferences);
      window.localStorage.removeItem(LEGACY_STORAGE_KEYS.favorites);
      window.localStorage.removeItem(LEGACY_STORAGE_KEYS.recent);
      window.localStorage.removeItem(LEGACY_STORAGE_KEYS.preferences);
      if (advertising) window.location.reload();
      setStatusMessage("Cleared saved calculators, recent history, and preferences from this browser.");
    } catch {
      setStatusMessage("Unable to access browser local storage in this browsing mode.");
    }
  }

  return (
    <div className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-page-bg)] p-4 space-y-2.5">
      <p className="text-[14px] font-semibold text-[var(--color-heading)]">
        Manage Browser Storage
      </p>
      <p className="text-[13.5px] text-[var(--color-text-secondary)]">
        You can clear optional browser local storage (saved favorites, recent tools, and
        preferences) at any time below.
      </p>
      <label className="flex min-h-[44px] items-center gap-3 text-sm">
        <input type="checkbox" disabled={advertising === null} checked={advertising === true} onChange={(event) => changeAdvertising(event.target.checked)} />
        Allow Google AdSense to use cookies for ad delivery, personalization and measurement.
        Turning ads off reloads the page.
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={clearAllLocalStorage}
          className="inline-flex min-h-[44px] items-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-[14px] font-medium text-[var(--color-heading)] hover:bg-[var(--color-selected-bg)] hover:text-[var(--color-primary)]"
        >
          Clear browser local storage
        </button>
        {statusMessage ? (
          <p role="status" className="text-[13px] font-medium text-[#15803D]">
            {statusMessage}
          </p>
        ) : null}
      </div>
    </div>
  );
}
