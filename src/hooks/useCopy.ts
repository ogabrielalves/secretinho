import { useState } from "react";

const FEEDBACK_MS = 2000;

export function useCopy() {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copy = async (field: string, action: () => Promise<void>) => {
    await action();
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), FEEDBACK_MS);
  };

  return { copiedField, copy };
}
