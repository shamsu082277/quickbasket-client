"use client";

import { useState, type FormEvent } from "react";
import { Badge, Button, Input } from "@/components";
import type { DeliveryZone } from "@/types";

export interface LocationSelectorFormProps {
  zones: DeliveryZone[];
  selectedZone: DeliveryZone;
  customAddress: string;
  eligibleShopCount: number;
  onSelectZone: (zone: DeliveryZone, addressLabel?: string) => void;
}

export function LocationSelectorForm({
  zones,
  selectedZone,
  customAddress,
  eligibleShopCount,
  onSelectZone,
}: LocationSelectorFormProps) {
  const [query, setQuery] = useState(customAddress);
  const [validationMessage, setValidationMessage] = useState<string | null>(
    null,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();

    if (!trimmed) {
      setValidationMessage(
        "Enter a street address or 5-digit postal code, or pick a neighborhood below.",
      );
      return;
    }

    setValidationMessage(null);
    const normalized = trimmed.toLowerCase();
    const matchedZone =
      zones.find(
        (zone) =>
          normalized.includes(zone.postalCode.toLowerCase()) ||
          normalized.includes(zone.label.toLowerCase()) ||
          normalized.includes(zone.label.split(" ")[0].toLowerCase()),
      ) ?? zones[0];

    onSelectZone(matchedZone, trimmed);
  }

  function handleDetectArea() {
    setValidationMessage(null);
    const defaultZone = zones[0];
    setQuery(`${defaultZone.label}, ${defaultZone.postalCode}`);
    onSelectZone(defaultZone, `${defaultZone.label}, ${defaultZone.postalCode}`);
  }

  function handlePresetClick(zone: DeliveryZone) {
    setValidationMessage(null);
    const label = `${zone.label}, ${zone.postalCode}`;
    setQuery(label);
    onSelectZone(zone, label);
  }

  return (
    <div
      id="location-finder"
      className="rounded-2xl border border-border-strong/80 bg-surface p-4 shadow-card sm:p-5"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-primary-ink">
          Step 1 • Set your delivery block
        </span>
        <button
          type="button"
          onClick={handleDetectArea}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary-hover cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md px-1.5 py-0.5"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v3" />
            <path d="M12 19v3" />
            <path d="M2 12h3" />
            <path d="M19 12h3" />
          </svg>
          Use my neighborhood
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2.5 sm:flex-row sm:items-start"
      >
        <div className="flex-1">
          <Input
            type="text"
            inputSize="lg"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              if (validationMessage) setValidationMessage(null);
            }}
            aria-label="Enter street address or postal code"
            placeholder="Street address or postal code (e.g. 98103)"
            error={validationMessage ?? undefined}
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
          className="shrink-0 sm:px-6"
          rightIcon={
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          }
        >
          Check nearby shops
        </Button>
      </form>

      <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs font-medium text-ink-subtle">
          Quick areas:
        </span>
        {zones.map((zone) => {
          const isActive = zone.id === selectedZone.id;
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => handlePresetClick(zone)}
              className={
                isActive
                  ? "rounded-full border border-primary/30 bg-primary-soft px-3 py-1 text-xs font-semibold text-primary-ink transition-colors cursor-pointer"
                  : "rounded-full border border-border bg-surface-muted/70 px-3 py-1 text-xs font-medium text-ink-muted hover:border-border-strong hover:text-ink transition-colors cursor-pointer"
              }
            >
              {zone.label} ({zone.postalCode})
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/15 bg-primary-soft/55 px-3.5 py-2.5 text-xs">
        <div className="flex items-center gap-2 text-primary-ink">
          <span
            className="h-2 w-2 shrink-0 rounded-full bg-primary"
            aria-hidden="true"
          />
          <span>
            Delivering to{" "}
            <strong className="font-semibold">
              {customAddress || `${selectedZone.label}, ${selectedZone.postalCode}`}
            </strong>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="primary" size="sm">
            {eligibleShopCount} eligible shops
          </Badge>
          <Badge variant="accent" size="sm">
            {selectedZone.etaWindow}
          </Badge>
        </div>
      </div>
    </div>
  );
}
