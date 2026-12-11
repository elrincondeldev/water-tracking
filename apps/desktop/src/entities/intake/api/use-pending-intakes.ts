import { addDays } from "@/shared/lib";
import { useHistory } from "./use-history";

export const REVIEW_WINDOW_DAYS = 30;

export function usePendingIntakes(today: string | undefined) {
  const history = useHistory(today && addDays(today, -(REVIEW_WINDOW_DAYS - 1)), today);
  return (history.data?.intakes ?? []).filter((i) => i.status === "pending").toReversed();
}
