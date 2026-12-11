import { useQuery } from "@tanstack/react-query";
import { native } from "@/shared/api";

export const serverInfoKey = ["server-info"] as const;

export function useServerInfo() {
  return useQuery({
    queryKey: serverInfoKey,
    queryFn: native.serverInfo,
    staleTime: 5_000,
    retry: false,
  });
}
