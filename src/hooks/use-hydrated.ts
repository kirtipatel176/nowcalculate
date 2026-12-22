"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const client = () => true;
const server = () => false;

// A prerendered control should only accept edits once React can handle them.
export function useHydrated() {
  return useSyncExternalStore(subscribe, client, server);
}
