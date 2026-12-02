import { Clock3 } from "lucide-react";

import { Tooltip } from "../ui/tooltip.js";
import { cn } from "../../lib/cn.js";
import type { ItineraryLeg } from "../../lib/api.js";

/**
 * The scheduled frequency of a ride.
 *
 * The chip is deliberately wordless: the colour carries the band and the
 * number carries the wait. Pointing at it opens the service window, so the
 * rider can see why a corridor is marked rare or frequent without putting
 * another sentence in the leg row.
 */
export function ServiceChip({ leg }: { leg: ItineraryLeg }) {
  if (leg.kind !== "ride") return null;

  if (leg.outsideService) {
    return (
      <span className="m3-bs m3-num inline-flex items-center gap-1 rounded-full bg-m3-error-container px-2 py-0.5 font-medium text-m3-on-error-container">
        <Clock3 aria-hidden className="size-3" />
        Tidak beroperasi
      </span>
    );
  }

  const min = leg.headwayMinMinutes ?? null;
  const max = leg.headwayMaxMinutes ?? null;
  if (min === null || max === null) {
    return <span className="m3-bs text-m3-on-surface-variant">Jadwal belum diketahui</span>;
  }

  const median = leg.waitMinutes > 0 ? leg.waitMinutes * 2 : (min + max) / 2;
  const band =
    median <= 5
      ? "very-frequent"
      : median <= 10
        ? "frequent"
        : median <= 15
          ? "regular"
          : median <= 25
            ? "infrequent"
            : "rare";
  const range =
    Math.round(min) === Math.round(max)
      ? `${Math.round(median)} min`
      : `${Math.round(min)}-${Math.round(max)} min`;
  const tone =
    band === "very-frequent" || band === "frequent"
      ? "bg-m3-ok-container text-m3-on-ok-container"
      : band === "regular"
        ? "bg-m3-secondary-container text-m3-on-secondary-container"
        : band === "infrequent"
          ? "bg-m3-tertiary-container text-m3-on-tertiary-container"
          : "bg-m3-error-container text-m3-on-error-container";
  const description =
    band === "rare"
      ? "Layanan jarang"
      : band === "infrequent"
        ? "Layanan tidak sering"
        : band === "regular"
          ? "Layanan reguler"
          : "Layanan sering";

  return (
    <Tooltip
      variant="panel"
      label={
        <div>
          <p className="text-[12px] font-semibold leading-[1.35] text-ink-3">
            Jendela layanan
          </p>
          <p className="mt-1 text-[13px] font-medium text-ink">
            Setiap {range}
            {leg.serviceDetail ? ` · ${leg.serviceDetail}` : ""}
          </p>
          <p className="mt-1 text-[12px] text-ink-3">
            Layanan terjadwal, bukan kedatangan langsung. Warna chip menandai seberapa sering layanan berjalan.
          </p>
        </div>
      }
    >
      <span
        tabIndex={0}
        aria-label={`${description}, every ${range}. ${leg.serviceDetail ?? ""}`}
        className={cn(
          "m3-bs m3-num inline-flex cursor-help items-center gap-1 rounded-full px-2 py-0.5 font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-m3-primary",
          tone,
        )}
      >
        <Clock3 aria-hidden className="size-3" />
        {range}
      </span>
    </Tooltip>
  );
}
