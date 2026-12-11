import { Button } from "@gota/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, type ReactNode, useState } from "react";
import { apiClient } from "@/shared/api";
import { formatGrams, formatMl } from "@/shared/lib";
import { Chip, StatusDot, TextField } from "@/shared/ui";

const CAPACITIES_ML = [500, 750, 1000, 1500];

type CoasterReading = { online: boolean; weight_g: number | null };

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent-strong">
        {n}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2 pt-0.5">
        <p className="font-medium">{title}</p>
        {children}
      </div>
    </li>
  );
}

function CoasterReadout({ online, weight_g }: CoasterReading) {
  if (!online) {
    return (
      <p className="flex items-center gap-2 text-xs text-muted">
        <StatusDot tone="idle" /> The coaster is offline. You can still start: counting begins with
        its next reading.
      </p>
    );
  }
  return weight_g === null ? (
    <p className="flex items-center gap-2 text-xs text-muted">
      <StatusDot tone="idle" /> The coaster is empty. Counting starts when you put the bottle down.
    </p>
  ) : (
    <p className="flex items-center gap-2 text-xs">
      <StatusDot tone="ok" />
      <span>
        Bottle detected · <span className="font-medium tabular-nums">{formatGrams(weight_g)}</span>
      </span>
    </p>
  );
}

export function NewBottleForm({
  currentName,
  coaster,
}: {
  currentName: string | null;
  coaster: CoasterReading;
}) {
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState("");
  const reset = useMutation({
    mutationFn: apiClient.resetBottle,
    onSuccess: () => {
      setConfirming(false);
      setName("");
      setCapacity("");
      void queryClient.invalidateQueries();
    },
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!confirming) return setConfirming(true);
    reset.mutate({
      ...(name.trim() ? { name: name.trim() } : {}),
      ...(capacity ? { capacity_ml: Number(capacity) } : {}),
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <ol className="flex flex-col gap-4">
        <Step n={1} title="Put the new bottle on the coaster">
          <CoasterReadout {...coaster} />
        </Step>
        <Step n={2} title="Describe it (optional)">
          <div className="flex flex-wrap items-end gap-3">
            <TextField
              label="Name"
              placeholder="Blue steel bottle"
              value={name}
              maxLength={40}
              onChange={(e) => setName(e.target.value)}
              className="w-52"
            />
            <TextField
              label="Capacity (ml)"
              type="number"
              inputMode="numeric"
              min={50}
              max={5000}
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              className="w-28"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CAPACITIES_ML.map((ml) => (
              <Chip
                key={ml}
                pressed={capacity === String(ml)}
                onClick={() => setCapacity(capacity === String(ml) ? "" : String(ml))}
              >
                {formatMl(ml)}
              </Chip>
            ))}
          </div>
        </Step>
      </ol>

      <div className="flex flex-col gap-2 border-t border-line pt-4">
        {confirming && (
          <p className="text-xs text-muted">
            {currentName ? `“${currentName}” stops counting` : "The current bottle stops counting"}{" "}
            and this one takes over from its current weight. Your history is kept.
          </p>
        )}
        {reset.isError && <p className="text-xs text-danger">{reset.error.message}</p>}
        {reset.isSuccess && !confirming && (
          <p className="text-xs text-accent-strong">New bottle started.</p>
        )}
        <div className="flex gap-2">
          <Button type="submit" disabled={reset.isPending}>
            {confirming ? "Yes, start counting" : "Start new bottle"}
          </Button>
          {confirming && (
            <Button variant="ghost" onClick={() => setConfirming(false)}>
              Cancel
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
