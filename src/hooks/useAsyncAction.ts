import { useCallback, useState } from "react";

export function useAsyncAction() {
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  const run = useCallback(async (action: () => Promise<unknown>) => {
    setError("");
    setIsBusy(true);
    try {
      await action();
      return true;
    } catch (reason) {
      setError(String(reason));
      return false;
    } finally {
      setIsBusy(false);
    }
  }, []);

  const clearError = useCallback(() => setError(""), []);

  return { error, isBusy, run, clearError };
}
