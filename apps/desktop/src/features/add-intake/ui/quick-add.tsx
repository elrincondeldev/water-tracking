import type { Intake } from "@gota/contracts";
import { cx } from "@gota/ui";
import { useEffect, useState } from "react";
import { apiClient, useApiMutation } from "@/shared/api";
import { formatMl } from "@/shared/lib";
import { Chip, PlusIcon } from "@/shared/ui";

const UNDO_FOR_MS = 6_000;

export function QuickAdd({
  presets_ml = [150, 250, 500],
  className,
}: {
  presets_ml?: number[];
  className?: string;
}) {
  const [added, setAdded] = useState<Intake | null>(null);
  const add = useApiMutation(apiClient.createIntake);
  const undo = useApiMutation(apiClient.deleteIntake);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(null), UNDO_FOR_MS);
    return () => clearTimeout(timer);
  }, [added]);

  return (
    <div className={cx("flex flex-wrap items-center gap-1.5", className)}>
      {presets_ml.map((volume_ml) => (
        <Chip
          key={volume_ml}
          disabled={add.isPending}
          aria-label={`Add ${formatMl(volume_ml)}`}
          onClick={() => add.mutate({ volume_ml }, { onSuccess: setAdded })}
        >
          <PlusIcon className="size-3" />
          {formatMl(volume_ml)}
        </Chip>
      ))}
      <span aria-live="polite" className="text-xs text-muted">
        {added && (
          <>
            Added {formatMl(added.volume_ml)} ·{" "}
            <button
              type="button"
              className="font-medium text-accent-strong hover:underline"
              disabled={undo.isPending}
              onClick={() => undo.mutate(added.id, { onSuccess: () => setAdded(null) })}
            >
              Undo
            </button>
          </>
        )}
        {add.isError && <span className="text-danger">{add.error.message}</span>}
      </span>
    </div>
  );
}
