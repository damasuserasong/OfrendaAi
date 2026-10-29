"use client";

import { useSyncExternalStore } from "react";

function subscribe(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

export function OfflineChip() {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );

  return (
    <p
      role="status"
      className="rounded-full border border-candle/40 bg-night-deep/70 px-4 py-1.5 text-sm text-candle"
    >
      {online
        ? "Local processing: nothing is sent anywhere"
        : "Offline: everything runs on this device"}
    </p>
  );
}
