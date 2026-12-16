import { useCallback, useEffect, useState } from "react";
import { vaultApi } from "../api/vault";
import type { Overview } from "../types/vault";

export function useOverview() {
  const [overview, setOverview] = useState<Overview | null>(null);

  const refresh = useCallback(async () => {
    setOverview(await vaultApi.getOverview());
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { overview, refresh };
}
