import type { Intake } from "@gota/contracts";
import { Button } from "@gota/ui";
import { type FormEvent, useState } from "react";
import { apiClient, useApiMutation } from "@/shared/api";
import { inputClass } from "@/shared/ui";

export function EditIntakeActions({ intake }: { intake: Intake }) {
  const [editing, setEditing] = useState(false);
  const [volume, setVolume] = useState(String(intake.volume_ml));
  const update = useApiMutation((body: Parameters<typeof apiClient.updateIntake>[1]) =>
    apiClient.updateIntake(intake.id, body),
  );
  const remove = useApiMutation(() => apiClient.deleteIntake(intake.id));
  const busy = update.isPending || remove.isPending;

  if (intake.status === "discarded") {
    return (
      <Button
        variant="ghost"
        className="h-7"
        disabled={busy}
        onClick={() => update.mutate({ status: "counted" })}
      >
        Restore
      </Button>
    );
  }

  if (editing) {
    const save = (event: FormEvent) => {
      event.preventDefault();
      update.mutate({ volume_ml: Number(volume) }, { onSuccess: () => setEditing(false) });
    };
    return (
      <form onSubmit={save} className="flex items-center gap-1">
        <input
          aria-label="Amount in ml"
          type="number"
          inputMode="numeric"
          min={1}
          max={5000}
          required
          // biome-ignore lint/a11y/noAutofocus: the field appears because the user asked to edit
          autoFocus
          value={volume}
          onChange={(e) => setVolume(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && setEditing(false)}
          className={`${inputClass} h-7 w-20`}
        />
        <Button type="submit" variant="secondary" className="h-7" disabled={busy}>
          Save
        </Button>
        <Button variant="ghost" className="h-7" onClick={() => setEditing(false)}>
          Cancel
        </Button>
      </form>
    );
  }

  return (
    <>
      <Button variant="ghost" className="h-7" disabled={busy} onClick={() => setEditing(true)}>
        Edit
      </Button>
      <Button variant="ghost" className="h-7" disabled={busy} onClick={() => remove.mutate()}>
        Delete
      </Button>
    </>
  );
}
