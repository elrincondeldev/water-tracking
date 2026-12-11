import { subscribeToStream } from "@gota/api-client";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { deviceKey } from "@/entities/device";
import { serverInfoKey, setConnected } from "@/entities/server";
import { todaySummaryKey } from "@/entities/summary";
import { API_URL } from "@/shared/api";

const PUSHED = new Set<unknown>([todaySummaryKey[0], deviceKey[0], serverInfoKey[0]]);

export function useLiveUpdates() {
  const queryClient = useQueryClient();

  useEffect(
    () =>
      subscribeToStream(
        {
          onEvent: (event) => {
            if (event.type === "device") queryClient.setQueryData(deviceKey, event.data);
            if (event.type === "summary") {
              queryClient.setQueryData(todaySummaryKey, event.data);
              void queryClient.invalidateQueries({
                predicate: ({ queryKey }) => !PUSHED.has(queryKey[0]),
              });
            }
          },
          onConnectionChange: (isConnected) => {
            setConnected(isConnected);
            if (isConnected) void queryClient.invalidateQueries();
          },
        },
        { baseUrl: API_URL },
      ),
    [queryClient],
  );
}
