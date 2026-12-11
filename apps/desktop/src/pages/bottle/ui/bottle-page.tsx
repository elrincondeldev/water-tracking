import { useBottle } from "@/entities/bottle";
import { useDevice } from "@/entities/device";
import { isDrink, useHistory } from "@/entities/intake";
import { useTodaySummary } from "@/entities/summary";
import { NewBottleForm } from "@/features/reset-bottle";
import { formatDay, formatGrams, formatMl, todayIn } from "@/shared/lib";
import { BottleIcon, PageHeader, Row, Section } from "@/shared/ui";

export function BottlePage() {
  const bottle = useBottle();
  const summary = useTodaySummary();
  const device = useDevice();
  const timezone = summary.data?.timezone ?? "UTC";
  const startDay = bottle.data && todayIn(timezone, new Date(bottle.data.started_at));
  const sinceStart = useHistory(startDay, summary.data?.date);
  const fromBottle = (sinceStart.data?.intakes ?? []).filter(
    (i) => i.bottle_id === bottle.data?.id,
  );
  const drunk_ml = fromBottle.filter(isDrink).reduce((sum, i) => sum + i.volume_ml, 0);
  const refills = fromBottle.filter((i) => i.kind === "refill").length;
  const name = bottle.data?.name ?? (bottle.data ? `Bottle ${bottle.data.id}` : "");

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Bottle" subtitle="The bottle on your coaster, and starting a new one." />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <Section flush title="Current bottle">
          {bottle.data ? (
            <>
              <div className="flex items-center gap-3 px-4 py-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-accent-soft text-accent-strong">
                  <BottleIcon className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold">{name}</p>
                  <p className="text-xs text-muted">
                    Counting since{" "}
                    {startDay && formatDay(startDay, { day: "numeric", month: "long" })}
                  </p>
                </div>
              </div>
              <Row label="Drunk from it">{formatMl(drunk_ml)}</Row>
              <Row label="Refills">{refills}</Row>
              <Row label="Baseline" hint="Sips are measured from this weight.">
                {bottle.data.baseline_g === null
                  ? "Waiting for the bottle"
                  : formatGrams(bottle.data.baseline_g)}
              </Row>
              <Row label="On the coaster now">
                {summary.data?.bottle_weight_g == null
                  ? "Empty"
                  : formatGrams(summary.data.bottle_weight_g)}
              </Row>
              {bottle.data.capacity_ml !== null && (
                <Row label="Capacity">{formatMl(bottle.data.capacity_ml)}</Row>
              )}
            </>
          ) : (
            <p className="px-4 py-6 text-muted">
              {bottle.isError ? "Can't load the bottle." : "Loading…"}
            </p>
          )}
        </Section>

        <Section
          title="Start a new bottle"
          description="Switching bottles? Start counting again so sips are measured against the new one."
        >
          <NewBottleForm
            currentName={bottle.data ? name : null}
            coaster={{
              online: device.data?.online ?? false,
              weight_g: summary.data?.bottle_weight_g ?? null,
            }}
          />
        </Section>
      </div>
    </div>
  );
}
