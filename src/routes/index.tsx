import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useMemo, useState } from "react";

import { RouteMap } from "@/components/RouteMap";
import { DepartureCard } from "@/features/trips/DepartureCard";
import { TripDialog } from "@/features/trips/TripDialog";
import { CITIES, countProblems, getBusesForRoute } from "@/features/trips/data";
import type { Bus } from "@/features/trips/types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "UniTransport — Live buses in Tunisia" },
      {
        name: "description",
        content: "See available buses, live delays and alternatives when something goes wrong.",
      },
      { property: "og:title", content: "UniTransport — Live buses in Tunisia" },
      {
        property: "og:description",
        content: "Available buses, delays and smart alternatives across Tunisia.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [from, setFrom] = useState("Tunis");
  const [to, setTo] = useState("Sousse");
  const [selectedBus, setSelectedBus] = useState<Bus | null>(null);

  // A destination must always be different from the selected departure city.
  const destinationCities = useMemo(
    () => CITIES.filter((city) => city !== from),
    [from],
  );

  const handleFromChange = useCallback(
    (nextFrom: string) => {
      setFrom(nextFrom);
      // If the new departure was the current destination, move the destination
      // to the previous departure (which is guaranteed to be a different city).
      if (nextFrom === to) setTo(from);
    },
    [from, to],
  );

  const list = useMemo(() => getBusesForRoute(from, to), [from, to]);
  const problems = countProblems(list);
  const closeDialog = useCallback(() => setSelectedBus(null), []);
  const openTrip = useCallback((bus: Bus) => setSelectedBus(bus), []);

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-3xl px-5 pb-16 pt-8">
          <div className="flex items-center gap-2 text-sm font-semibold tracking-widest uppercase opacity-80">
            <span className="inline-block h-2 w-2 rounded-full bg-accent animate-pulse" /> Live ·
            Tunisie
          </div>
          <div className="mt-3 flex items-center gap-3">
            <img
              src="/logo.png"
              alt=""
              className="h-12 w-12 shrink-0 rounded-xl shadow-sm"
            />
            <h1 className="font-display text-4xl sm:text-5xl">UniTransport</h1>
          </div>
          <p className="mt-2 max-w-md opacity-85">
            Find your bus, see delays live, and get a plan B when things go wrong.
          </p>
        </div>
      </header>

      <main className="mx-auto -mt-10 max-w-3xl px-5 pb-16">
        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-3 rounded-2xl bg-card p-4 shadow-lg border">
          <label className="text-xs font-medium text-muted-foreground">
            From
            <select
              aria-label="From"
              value={from}
              onChange={(event) => handleFromChange(event.target.value)}
              className="mt-1 w-full rounded-lg border bg-background px-3 py-2 text-base text-foreground"
            >
              {CITIES.map((city) => (
                <option key={city}>{city}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            aria-label="Swap"
            onClick={() => {
              setFrom(to);
              setTo(from);
            }}
            className="mb-1 rounded-full bg-secondary px-3 py-2 text-secondary-foreground"
          >
            ⇄
          </button>
          <label className="text-xs font-medium text-muted-foreground">
            To
            <select
              aria-label="To"
              value={to}
              onChange={(event) => setTo(event.target.value)}
              className="mt-1 w-full rounded-lg border bg-background px-3 py-2 text-base text-foreground"
            >
              {destinationCities.map((city) => (
                <option key={city}>{city}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-5">
          <RouteMap from={from} to={to} />
          <p className="mt-1 text-xs text-muted-foreground">
            Google Maps directions · {from} → {to}
          </p>
        </div>

        {problems > 0 && (
          <div className="mt-5 rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm">
            ⚠️ <b>{problems}</b> trip{problems > 1 ? "s" : ""} on this route{" "}
            {problems > 1 ? "have" : "has"} problems. Tap one to see alternatives.
          </div>
        )}

        <h2 className="mt-8 mb-3 text-lg font-semibold">Available departures</h2>
        {list.length === 0 && (
          <p className="rounded-xl border bg-card p-6 text-muted-foreground">
            No buses on this route right now. Try Tunis → Sousse, Sfax or Nabeul.
          </p>
        )}
        <ul className="space-y-3">
          {list.map((bus) => (
            <DepartureCard key={bus.id} bus={bus} onSelect={openTrip} />
          ))}
        </ul>
      </main>

      {selectedBus && <TripDialog bus={selectedBus} onClose={closeDialog} />}
    </div>
  );
}
