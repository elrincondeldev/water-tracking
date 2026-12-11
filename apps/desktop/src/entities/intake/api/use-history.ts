import type { HistoryGranularity } from "@gota/contracts";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/shared/api";

export const historyKey = ["history"] as const;

export function useHistory(
  from: string | undefined,
  to: string | undefined,
  granularity: HistoryGranularity = "day",
  intakes = true,
) {
  return useQuery({
    queryKey: [...historyKey, from, to, granularity, intakes],
    queryFn: () => apiClient.getHistory({ from: from ?? "", to: to ?? "", granularity, intakes }),
    enabled: from !== undefined && to !== undefined,
  });
}
