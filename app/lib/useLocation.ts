"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

export function useOrigin() {
  return useSyncExternalStore(subscribe, () => window.location.origin, () => "");
}

export function useRoomParam() {
  return useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get("room") ?? "",
    () => "",
  );
}
