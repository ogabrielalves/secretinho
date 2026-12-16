import { useEffect } from "react";

const IDLE_LIMIT_MS = 5 * 60 * 1000;
const CHECK_INTERVAL_MS = 5000;
const ACTIVITY_EVENTS = ["mousemove", "mousedown", "keydown", "wheel"] as const;

export function useIdleLock(isActive: boolean, onIdle: () => void) {
  useEffect(() => {
    if (!isActive) return;
    let lastActivity = Date.now();
    const registerActivity = () => {
      lastActivity = Date.now();
    };
    ACTIVITY_EVENTS.forEach((name) => window.addEventListener(name, registerActivity));
    const timer = setInterval(() => {
      if (Date.now() - lastActivity >= IDLE_LIMIT_MS) onIdle();
    }, CHECK_INTERVAL_MS);
    return () => {
      clearInterval(timer);
      ACTIVITY_EVENTS.forEach((name) => window.removeEventListener(name, registerActivity));
    };
  }, [isActive, onIdle]);
}
