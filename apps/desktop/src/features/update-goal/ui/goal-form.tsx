import { Button } from "@gota/ui";
import { type FormEvent, useState } from "react";
import { apiClient, useApiMutation } from "@/shared/api";
import { formatMl } from "@/shared/lib";
import { Chip, TextField } from "@/shared/ui";

const PRESETS_ML = [1500, 2000, 2500, 3000];

export function GoalForm({ dailyMl }: { dailyMl: number }) {
  const [value, setValue] = useState(String(dailyMl));
  const save = useApiMutation(apiClient.putGoal);
  const dirty = Number(value) !== dailyMl;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate({ daily_ml: Number(value) });
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-1.5">
        {PRESETS_ML.map((preset) => (
          <Chip
            key={preset}
            pressed={value === String(preset)}
            onClick={() => setValue(String(preset))}
          >
            {formatMl(preset)}
          </Chip>
        ))}
      </div>
      <div className="flex items-end gap-3">
        <TextField
          label="Daily goal (ml)"
          type="number"
          inputMode="numeric"
          required
          min={250}
          max={10000}
          step={50}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="w-32"
        />
        <Button type="submit" disabled={save.isPending || !dirty}>
          Save goal
        </Button>
      </div>
      <p className="text-xs text-muted">
        {save.isSuccess && !dirty
          ? "Saved. It applies from today; past days keep their goal."
          : "Changes apply from today; past days keep their goal."}
      </p>
      {save.isError && <p className="text-xs text-danger">{save.error.message}</p>}
    </form>
  );
}
