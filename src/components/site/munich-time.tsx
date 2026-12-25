"use client";

import { useSyncExternalStore } from "react";

const format = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });

function subscribe(listener: () => void) {
  const id = setInterval(listener, 10_000);
  return () => clearInterval(id);
}

/** "It is 16:42 in Munich." Rendered only in the browser, where the clock is right. */
export function MunichTime() {
  const time = useSyncExternalStore(subscribe, () => format.format(new Date()), () => null);
  return time ? <>It is {time} in Munich.</> : null;
}
