import { useEffect, useState } from "react";

const PERIOD_SECONDS = 30;
const TICK_MS = 250;

const secondsLeftNow = () => PERIOD_SECONDS - (Math.floor(Date.now() / 1000) % PERIOD_SECONDS);

export function useCountdown() {
  const [secondsLeft, setSecondsLeft] = useState(secondsLeftNow);

  useEffect(() => {
    const timer = setInterval(() => setSecondsLeft(secondsLeftNow()), TICK_MS);
    return () => clearInterval(timer);
  }, []);

  return secondsLeft;
}
