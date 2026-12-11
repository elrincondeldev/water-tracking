import { cx } from "@gota/ui";

export type StatusTone = "ok" | "idle" | "error";

const TONES: Record<StatusTone, string> = {
  ok: "bg-accent shadow-[0_0_0_3px] shadow-accent/20",
  idle: "bg-muted/50",
  error: "bg-danger",
};

export function StatusDot({ tone, className }: { tone: StatusTone; className?: string }) {
  return (
    <span
      aria-hidden
      className={cx("inline-block size-2 shrink-0 rounded-full", TONES[tone], className)}
    />
  );
}
