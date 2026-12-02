import { useQuery } from "@tanstack/react-query";
import { Clock3, MapPin, Network, Users } from "lucide-react";
import { createPortal } from "react-dom";

import { api } from "../../lib/api.js";

/**
 * The card that tells what a stop is.
 *
 * The list names a stop; this card says what kind of place it is, which
 * lines stand there and what can be reached on foot from it. It opens
 * when the reader points at a name, because that is the moment the
 * reader is wondering what the name means.
 */
export function StopPopover({
  stationId,
  name,
  anchor,
}: {
  stationId: string | null;
  /** The name as the list writes it. */
  name: string;
  /** Where the name stands on the screen. */
  anchor: DOMRect | null;
}) {
  const detail = useQuery({
    queryKey: ["station", stationId],
    queryFn: ({ signal }) => api.station(stationId ?? "", signal),
    enabled: stationId !== null,
    staleTime: 300_000,
    retry: false,
  });
  const departures = useQuery({
    queryKey: ["departures", stationId],
    queryFn: ({ signal }) => api.departures(stationId ?? "", undefined, signal),
    enabled: stationId !== null,
    staleTime: 60_000,
    retry: false,
  });

  if (!stationId || !anchor) return null;

  const place = detail.data;
  const lines = place?.lines ?? [];
  const interchange = place?.interchangeWith ?? [];

  // The card stands beside the name. When there is no room beside it,
  // it stands below it.
  const width = 288;
  const beside = window.innerWidth - anchor.right > width + 24;
  const left = beside ? anchor.right + 12 : Math.max(12, Math.min(anchor.left, window.innerWidth - width - 12));
  const topCandidate = beside ? anchor.top : anchor.bottom + 8;
  const top = Math.max(12, Math.min(topCandidate, window.innerHeight - 380));

  return createPortal(
    <div
      role="dialog"
      aria-label={`Details for ${name}`}
      style={{ left: `${left}px`, top: `${top}px`, width: `${width}px` }}
      className="m3-card m3-card--elevated m3-card--radius-lgi fade-in fixed z-50 grid gap-2"
    >
      <p className="m3-tm text-m3-on-surface">{name}</p>

      {place ? (
        <>
          <p className="m3-bs flex items-center gap-2 text-m3-on-surface-variant">
            {place.stationType === "stasiun" ? (
              <Network aria-hidden className="size-4 shrink-0" />
            ) : (
              <MapPin aria-hidden className="size-4 shrink-0" />
            )}
            <span className="truncate">
              {place.stationType === "stasiun" ? "Stasiun" : "Halte"}
              {place.area ? ` · ${place.area}` : ""}
            </span>
          </p>

          {place.description ? (
            <p className="m3-bs leading-[1.45] text-m3-on-surface-variant">{place.description}</p>
          ) : null}

          {lines.length > 0 ? (
            <p className="flex flex-wrap items-center gap-1">
              {lines.slice(0, 8).map((line) => (
                <span
                  key={line.id}
                  className="m3-bs m3-num inline-flex h-6 items-center rounded-full bg-m3-surface-high px-2 font-medium text-m3-on-surface"
                >
                  {line.code}
                </span>
              ))}
              {lines.length > 8 ? (
                <span className="m3-bs text-m3-on-surface-variant">+{lines.length - 8}</span>
              ) : null}
            </p>
          ) : null}

          {departures.data && departures.data.lines.length > 0 ? (
            <div className="mt-2 border-t border-m3-outline-variant pt-2">
              <p className="m3-bs flex items-center gap-2 font-medium text-m3-on-surface-variant">
                <Clock3 aria-hidden className="size-3.5" />
                Jadwal keberangkatan
              </p>
              <ul className="mt-2 grid gap-2">
                {departures.data.lines.slice(0, 6).map((row) => (
                  <li key={`${row.lineId}-${row.direction}`} className="flex items-baseline gap-2">
                    <span className="m3-bs m3-num w-10 shrink-0 rounded-full bg-m3-surface-high px-1 py-px text-center font-semibold text-m3-on-surface-variant">
                      {row.code}
                    </span>
                    <span className="m3-bs min-w-0 flex-1 truncate text-m3-on-surface-variant">
                      {row.headsign ?? row.name}
                    </span>
                    <span className="m3-bs m3-num shrink-0 text-m3-on-surface-variant">
                      {row.headwayMinMinutes === null
                        ? "tidak diketahui"
                        : `~${Math.round(row.headwayMinMinutes)} min`}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="m3-bs mt-1 text-m3-on-surface-variant">
                Berdasarkan jadwal, bukan kedatangan live.
              </p>
            </div>
          ) : null}

          {interchange.length > 0 ? (
            <p className="m3-bs flex items-start gap-2 leading-[1.45] text-m3-on-surface-variant">
              <Users aria-hidden className="mt-0.5 size-4 shrink-0" />
              <span className="min-w-0">
                Terhubung dengan {interchange.map((other) => other.name).join(", ")}
              </span>
            </p>
          ) : null}
        </>
      ) : detail.isError ? (
        <p className="m3-bs text-m3-on-surface-variant">Detail tempat tidak bisa dimuat.</p>
      ) : (
        <p className="m3-bs text-m3-on-surface-variant">Memuat detail...</p>
      )}
    </div>,
    document.body,
  );
}
