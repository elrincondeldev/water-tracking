import type { HistoryBucket } from "@gota/contracts";
import { cx } from "@gota/ui";
import { formatMl } from "@/shared/lib";

export function HistoryChart({
  buckets,
  selected,
  onSelect,
  shortLabel,
  longLabel,
}: {
  buckets: HistoryBucket[];
  selected: string | undefined;
  onSelect: (start: string) => void;
  shortLabel: (bucket: HistoryBucket) => string;
  longLabel: (bucket: HistoryBucket) => string;
}) {
  const scale = Math.max(1, ...buckets.flatMap((b) => [b.total_ml, b.goal_ml])) * 1.12;
  const height = (ml: number) => `${(ml / scale) * 100}%`;

  return (
    <figure>
      <div className="flex h-56 items-end gap-1.5">
        {buckets.map((bucket) => {
          const isSelected = bucket.start === selected;
          const met = bucket.goal_ml > 0 && bucket.total_ml >= bucket.goal_ml;
          return (
            <button
              key={bucket.start}
              type="button"
              aria-pressed={isSelected}
              aria-label={`${longLabel(bucket)}: ${formatMl(bucket.total_ml)} of ${formatMl(bucket.goal_ml)}`}
              onClick={() => onSelect(bucket.start)}
              className={cx(
                "group relative flex h-full flex-1 items-end justify-center rounded-md transition-colors",
                "focus-visible:outline-2 focus-visible:outline-accent",
                isSelected ? "bg-accent/[0.07]" : "hover:bg-text/[0.03]",
              )}
            >
              {bucket.goal_ml > 0 && (
                <span
                  aria-hidden
                  className="absolute inset-x-0 border-t border-dashed border-muted/50"
                  style={{ bottom: height(bucket.goal_ml) }}
                />
              )}
              <span
                aria-hidden
                className={cx(
                  "w-full max-w-7 rounded-t-md transition-[height] duration-500 ease-out motion-reduce:transition-none",
                  met ? "bg-accent" : "bg-accent/45",
                  isSelected && "ring-2 ring-accent/40 ring-offset-1 ring-offset-raised",
                )}
                style={{ height: bucket.total_ml === 0 ? "2px" : height(bucket.total_ml) }}
              />
              <span
                aria-hidden
                className="pointer-events-none absolute -top-7 z-10 rounded-md bg-text px-2 py-1 text-xs whitespace-nowrap text-surface opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                {formatMl(bucket.total_ml)}
              </span>
            </button>
          );
        })}
      </div>
      <div aria-hidden className="mt-2 flex gap-1.5">
        {buckets.map((bucket) => (
          <span
            key={bucket.start}
            className={cx(
              "flex-1 text-center text-xs tabular-nums",
              bucket.start === selected ? "font-medium text-text" : "text-muted",
            )}
          >
            {shortLabel(bucket)}
          </span>
        ))}
      </div>
      <figcaption className="mt-3 flex items-center gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-sm bg-accent" /> Goal met
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-sm bg-accent/45" /> Below goal
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="w-4 border-t border-dashed border-muted" /> Goal
        </span>
      </figcaption>
      <table className="sr-only">
        <caption>Water drunk per period</caption>
        <thead>
          <tr>
            <th scope="col">Period</th>
            <th scope="col">Drunk</th>
            <th scope="col">Goal</th>
          </tr>
        </thead>
        <tbody>
          {buckets.map((bucket) => (
            <tr key={bucket.start}>
              <th scope="row">{longLabel(bucket)}</th>
              <td>{formatMl(bucket.total_ml)}</td>
              <td>{formatMl(bucket.goal_ml)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
