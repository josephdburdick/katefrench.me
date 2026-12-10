import { useSyncExternalStore } from "react"

const query = "(display-mode: standalone)"

function subscribe(onChange: () => void) {
  const media = window.matchMedia(query)
  media.addEventListener("change", onChange)
  return () => media.removeEventListener("change", onChange)
}

function getSnapshot() {
  // iOS Safari reports a home-screen launch only through navigator.standalone.
  const nav = navigator as Navigator & { standalone?: boolean }
  return window.matchMedia(query).matches || nav.standalone === true
}

/** True when the site runs as an installed app (opened from the home screen), not in a browser tab. */
export function useStandalone() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}
