"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Badge, Button, Input } from "@/components";
import { cn } from "@/lib";
import { useDeliveryLocation } from "@/features/location/context/location-provider";
import type { LocalityType, LocationErrorCode } from "@/types";

const LOCALITY_TABS: Array<{ id: LocalityType | "all"; label: string }> = [
  { id: "all", label: "All areas" },
  { id: "city", label: "City" },
  { id: "town", label: "Town" },
  { id: "village", label: "Village" },
  { id: "rural", label: "Rural area" },
];

const ERROR_TITLES: Record<LocationErrorCode, string> = {
  PERMISSION_DENIED: "Location permission denied",
  POSITION_UNAVAILABLE: "Current location unavailable",
  TIMEOUT: "Location request timed out",
  GEOLOCATION_UNSUPPORTED: "Geolocation unavailable",
  INVALID_ADDRESS: "Check your address entry",
  NO_NEARBY_SERVICE: "No nearby delivery service yet",
  UNKNOWN: "Unable to resolve location",
};

export interface LocationSelectorProps {
  onResolved?: () => void;
  showConfirmationSummary?: boolean;
}

export function LocationSelector({
  onResolved,
}: LocationSelectorProps) {
  const {
    zones,
    selectedLocation,
    status,
    errorCode,
    errorMessage,
    clearLocationError,
    detectCurrentLocation,
    submitManualAddress,
    selectLocality,
  } = useDeliveryLocation();

  const [manualQuery, setManualQuery] = useState("");
  const [localityFilter, setLocalityFilter] = useState<LocalityType | "all">(
    "all",
  );
  const [streetDetails, setStreetDetails] = useState("");

  const isLoading = status === "loading";

  const filteredZones = useMemo(() => {
    if (localityFilter === "all") return zones;
    return zones.filter((zone) => zone.localityType === localityFilter);
  }, [localityFilter, zones]);

  async function handleGeolocation() {
    const result = await detectCurrentLocation();
    if (result.ok) {
      onResolved?.();
    }
  }

  async function handleManualSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const preferredType =
      localityFilter === "all" ? undefined : localityFilter;
    const result = await submitManualAddress(manualQuery, preferredType);
    if (result.ok) {
      onResolved?.();
    }
  }

  async function handleLocalitySelect(zoneId: string) {
    const result = await selectLocality(zoneId, streetDetails);
    if (result.ok) {
      onResolved?.();
    }
  }

  return (
    <div id="location-finder" className="space-y-4">
      {/* 1. Browser Geolocation + Manual Entry Card */}
      <div className="rounded-2xl border border-border-strong/80 bg-surface p-4 shadow-card sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-primary-ink">
            Step 1 • Set your delivery location
          </span>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            isLoading={isLoading}
            onClick={handleGeolocation}
            leftIcon={
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3.5 w-3.5 text-primary"
              >
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v3" />
                <path d="M12 19v3" />
                <path d="M2 12h3" />
                <path d="M19 12h3" />
              </svg>
            }
          >
            {isLoading ? "Detecting location..." : "Use current location"}
          </Button>
        </div>

        <form
          onSubmit={handleManualSubmit}
          className="flex flex-col gap-2.5 sm:flex-row sm:items-start"
        >
          <div className="flex-1">
            <Input
              type="text"
              inputSize="lg"
              value={manualQuery}
              onChange={(event) => {
                setManualQuery(event.target.value);
                if (errorCode) clearLocationError();
              }}
              disabled={isLoading}
              aria-label="Manually enter street address or postal code"
              placeholder="Enter an address or postcode (e.g. House 12, Road 4, Dhanmondi, Dhaka or 1205)"
              leftElement={
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4.5 w-4.5 text-primary"
                >
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              }
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            className="shrink-0 sm:px-6"
          >
            Confirm address
          </Button>
        </form>

        {/* Loading feedback banner */}
        {isLoading && (
          <div
            role="status"
            aria-live="polite"
            className="mt-3 flex items-center gap-2.5 rounded-xl border border-primary/20 bg-primary-soft/50 px-3.5 py-2.5 text-xs font-medium text-primary-ink"
          >
            <span
              aria-hidden="true"
              className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary border-t-transparent"
            />
            <span>Checking nearby neighborhood shops and delivery coverage...</span>
          </div>
        )}

        {/* Distinct error states: Permission denied, Unavailable, Invalid address, No nearby service */}
        {errorCode && errorMessage && !isLoading && (
          <div
            role="alert"
            className={cn(
              "mt-3 rounded-xl border px-3.5 py-3 text-xs",
              errorCode === "NO_NEARBY_SERVICE"
                ? "border-warning/40 bg-warning-soft/55 text-warning"
                : "border-danger/35 bg-danger-soft/55 text-danger",
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <p className="font-display text-xs font-bold">
                  {ERROR_TITLES[errorCode]}
                </p>
                <p className="leading-relaxed">{errorMessage}</p>
              </div>
              <button
                type="button"
                onClick={clearLocationError}
                className="shrink-0 rounded-md px-2 py-0.5 font-semibold underline-offset-2 hover:underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* 2. Select City, Town, Village, or Rural Area */}
        <div className="mt-4 border-t border-border/70 pt-4">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs font-semibold text-ink">
              Or choose your city, town, village, or rural area:
            </span>

            <div
              role="tablist"
              aria-label="Filter localities by area type"
              className="flex flex-wrap gap-1.5"
            >
              {LOCALITY_TABS.map((tab) => {
                const isActive = localityFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setLocalityFilter(tab.id)}
                    className={cn(
                      "rounded-full px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                      isActive
                        ? "bg-primary text-canvas"
                        : "border border-border bg-surface-muted/70 text-ink-muted hover:text-ink",
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3">
            <Input
              inputSize="sm"
              value={streetDetails}
              onChange={(event) => setStreetDetails(event.target.value)}
              disabled={isLoading}
              aria-label="Optional street, house number, or rural landmark"
              placeholder="Optional: add street, house number, or landmark before picking an area..."
            />
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {filteredZones.map((zone) => {
              const isSelected = selectedLocation.zone?.id === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleLocalitySelect(zone.id)}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer disabled:opacity-60",
                    isSelected
                      ? "border-primary bg-primary-soft/55"
                      : "border-border bg-canvas hover:border-border-strong hover:bg-surface",
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate font-display text-xs font-semibold text-ink sm:text-sm">
                        {zone.label}
                      </span>
                      <span className="text-[11px] font-mono text-ink-subtle">
                        {zone.postalCode}
                      </span>
                    </div>
                    <p className="truncate text-[11px] text-ink-muted capitalize">
                      {zone.localityType} • {zone.city}
                    </p>
                  </div>

                  <Badge
                    variant={zone.serviceable ? "primary" : "warning"}
                    size="sm"
                  >
                    {zone.serviceable ? zone.etaWindow : "No service"}
                  </Badge>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
