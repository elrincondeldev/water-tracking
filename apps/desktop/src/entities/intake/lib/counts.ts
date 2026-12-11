import type { Intake } from "@gota/contracts";

export function isDrink(intake: Intake): boolean {
  return intake.kind !== "refill" && intake.status === "counted";
}
