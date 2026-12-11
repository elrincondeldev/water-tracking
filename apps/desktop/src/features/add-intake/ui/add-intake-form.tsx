import { Button } from "@gota/ui";
import { type FormEvent, useState } from "react";
import { apiClient, useApiMutation } from "@/shared/api";
import { formatMl } from "@/shared/lib";
import { Chip, TextField } from "@/shared/ui";

const PRESETS_ML = [150, 250, 330, 500, 750];

function todayAt(time: string): string {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

export function AddIntakeForm() {
  const [volume, setVolume] = useState("250");
  const [time, setTime] = useState("");
  const add = useApiMutation(apiClient.createIntake);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    add.mutate(
      { volume_ml: Number(volume), ...(time ? { occurred_at: todayAt(time) } : {}) },
      { onSuccess: () => setTime("") },
    );
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-1.5">
        {PRESETS_ML.map((preset) => (
          <Chip
            key={preset}
            pressed={volume === String(preset)}
            onClick={() => setVolume(String(preset))}
          >
            {formatMl(preset)}
          </Chip>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <TextField
          label="Amount (ml)"
          type="number"
          inputMode="numeric"
          required
          min={1}
          max={5000}
          value={volume}
          onChange={(e) => setVolume(e.target.value)}
          className="w-28"
        />
        <TextField
          label="Time today"
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="w-32"
        />
        <Button type="submit" disabled={add.isPending || !volume}>
          Add {volume ? formatMl(Number(volume)) : ""}
        </Button>
        {add.isSuccess && !add.isPending && (
          <span className="pb-1.5 text-xs text-muted">Added.</span>
        )}
      </div>
      <p className="text-xs text-muted">Leave the time empty to log it now.</p>
      {add.isError && <p className="text-xs text-danger">{add.error.message}</p>}
    </form>
  );
}
