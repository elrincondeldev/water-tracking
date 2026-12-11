import { Button, type ButtonVariant } from "@gota/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { native } from "@/shared/api";
import { RefreshIcon } from "@/shared/ui";

export function RestartServerButton({ variant = "secondary" }: { variant?: ButtonVariant }) {
  const queryClient = useQueryClient();
  const restart = useMutation({
    mutationFn: native.restartServer,
    onSettled: () => queryClient.invalidateQueries(),
  });
  return (
    <Button variant={variant} disabled={restart.isPending} onClick={() => restart.mutate()}>
      <RefreshIcon className="size-3.5" />
      {restart.isPending ? "Restarting…" : "Restart server"}
    </Button>
  );
}
