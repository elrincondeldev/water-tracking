import { Button } from "@gota/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { serverInfoKey, useServerInfo } from "@/entities/server";
import { native, type ServerInfo } from "@/shared/api";
import { CopyButton, inputClass, Row, Section } from "@/shared/ui";

const MIN_TOKEN_LENGTH = 16;

function maskToken(token: string): string {
  return `${"•".repeat(12)}${token.slice(-4)}`;
}

function useTokenMutation<T>(mutationFn: (value: T) => Promise<ServerInfo>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (info) => {
      queryClient.setQueryData(serverInfoKey, info);
      return queryClient.invalidateQueries();
    },
  });
}

function ChangeToken({ onDone }: { onDone: () => void }) {
  const [token, setToken] = useState("");
  const save = useTokenMutation(native.setDeviceToken);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate(token.trim(), { onSuccess: onDone });
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-2 px-4 py-3">
      <p className="text-xs text-muted">
        Paste the token your coaster already uses and it keeps syncing without changes.
      </p>
      <div className="flex gap-2">
        <input
          aria-label="Device token"
          placeholder="Device token"
          spellCheck={false}
          autoComplete="off"
          minLength={MIN_TOKEN_LENGTH}
          required
          value={token}
          onChange={(e) => setToken(e.target.value)}
          className={`${inputClass} flex-1 font-mono text-xs`}
        />
        <Button type="submit" disabled={save.isPending}>
          Use token
        </Button>
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
      {save.isError && <p className="text-xs text-danger">{save.error.message}</p>}
    </form>
  );
}

function RegenerateToken({ onDone }: { onDone: () => void }) {
  const regenerate = useTokenMutation(native.regenerateDeviceToken);
  return (
    <div className="flex flex-col gap-2 px-4 py-3">
      <p className="text-xs text-muted">
        The coaster stops syncing until you give it the new token. Nothing is lost: it keeps its
        readings and sends them once it has the token.
      </p>
      <div className="flex gap-2">
        <Button
          variant="danger"
          disabled={regenerate.isPending}
          onClick={() => regenerate.mutate(undefined, { onSuccess: onDone })}
        >
          Generate new token
        </Button>
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
      {regenerate.isError && <p className="text-xs text-danger">{regenerate.error.message}</p>}
    </div>
  );
}

export function NodeConnection() {
  const info = useServerInfo();
  const [revealed, setRevealed] = useState(false);
  const [mode, setMode] = useState<"view" | "change" | "regenerate">("view");

  if (!info.data) {
    return (
      <Section title="Connect the coaster">
        <p className="text-muted">
          {info.isError
            ? "Connection details are only available in the Water Tracking app."
            : "Loading…"}
        </p>
      </Section>
    );
  }

  const { managed, lan_ip, port, device_token } = info.data;
  const address = lan_ip ? `http://${lan_ip}:${port}` : null;
  const commands = [
    `set api.url ${address ?? `http://<this-mac>:${port}`}`,
    `set api.token ${device_token ?? "<token from .env>"}`,
    "reboot",
  ].join("\n");

  return (
    <Section
      flush
      title="Connect the coaster"
      description={
        managed
          ? "The coaster sends its readings to this Mac. Set these on it once, from the serial console."
          : "Development build: the API runs from `pnpm dev` and reads its token from .env."
      }
    >
      <Row label="Server address" hint={address ? undefined : "This Mac isn't on a network."}>
        {address && (
          <>
            <span className="font-mono text-xs select-text">{address}</span>
            <CopyButton value={address} variant="ghost" />
          </>
        )}
      </Row>
      {device_token && (
        <Row label="Device token">
          <span className="font-mono text-xs select-text">
            {revealed ? device_token : maskToken(device_token)}
          </span>
          <Button variant="ghost" onClick={() => setRevealed(!revealed)}>
            {revealed ? "Hide" : "Show"}
          </Button>
          <CopyButton value={device_token} variant="ghost" />
        </Row>
      )}
      <div className="flex flex-col gap-2 px-4 py-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted">Serial console (115200 baud)</span>
          <CopyButton value={commands} label="Copy commands" variant="ghost" />
        </div>
        <pre className="overflow-x-auto rounded-lg bg-sunken px-3 py-2.5 font-mono text-xs leading-5 select-text">
          {revealed || !device_token
            ? commands
            : commands.replace(device_token, maskToken(device_token))}
        </pre>
        <p className="text-xs text-muted">
          Give this Mac a fixed address on your router so the coaster always finds it. If macOS asks
          whether “gota-node” may accept incoming connections, allow it.
        </p>
      </div>
      {managed &&
        (mode === "change" ? (
          <ChangeToken onDone={() => setMode("view")} />
        ) : mode === "regenerate" ? (
          <RegenerateToken onDone={() => setMode("view")} />
        ) : (
          <div className="flex gap-2 px-4 py-3">
            <Button variant="secondary" onClick={() => setMode("change")}>
              Use existing token…
            </Button>
            <Button variant="ghost" onClick={() => setMode("regenerate")}>
              Generate new token…
            </Button>
          </div>
        ))}
    </Section>
  );
}
