import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";
import { QueryClient } from "@tanstack/react-query";

const KEEP_FOR_MS = 7 * 24 * 60 * 60_000;

export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, gcTime: KEEP_FOR_MS } },
});

// Each window persists its own cache so the two don't overwrite each other.
export function persistOptionsFor(label: string) {
  const persister = createSyncStoragePersister({
    storage: localStorage,
    key: `gota.queries.${label}`,
  });
  return { persister, maxAge: KEEP_FOR_MS };
}
