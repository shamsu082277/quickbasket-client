"use client";

import { useState, type FormEvent } from "react";
import { Badge, Button, Card, Input } from "@/components";
import type { LocalityType, SelectedDeliveryLocation } from "@/types";

const LOCALITY_LABEL: Record<LocalityType, string> = {
  city: "City",
  town: "Town",
  village: "Village",
  rural: "Rural area",
};

export interface LocationConfirmationCardProps {
  location: SelectedDeliveryLocation;
  eligibleShopCount: number;
  onChangeLocation?: () => void;
  onUpdateStreetDetails?: (streetLine: string) => boolean;
  compact?: boolean;
}

export function LocationConfirmationCard({
  location,
  eligibleShopCount,
  onChangeLocation,
  onUpdateStreetDetails,
  compact = false,
}: LocationConfirmationCardProps) {
  const [streetDraft, setStreetDraft] = useState(location.streetLine ?? "");
  const [streetError, setStreetError] = useState<string | null>(null);
  const [isEditingStreet, setIsEditingStreet] = useState(false);

  function handleSaveStreet(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!onUpdateStreetDetails) return;
    const trimmed = streetDraft.trim();
    if (trimmed.length < 4) {
      setStreetError(
        "Enter at least 4 characters (e.g. “House 12, Road 4, Dhanmondi”).",
      );
      return;
    }
    const ok = onUpdateStreetDetails(trimmed);
    if (ok) {
      setStreetError(null);
      setIsEditingStreet(false);
    }
  }

  return (
    <Card
      variant="default"
      padding={compact ? "sm" : "md"}
      className={
        location.serviceable
          ? "border-primary/25 bg-surface shadow-xs"
          : "border-warning/40 bg-warning-soft/35 shadow-xs"
      }
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge
              variant={location.serviceable ? "primary" : "warning"}
              size="sm"
            >
              {location.serviceable
                ? `Delivering • ${location.zone?.etaWindow ?? "Local window"}`
                : "No nearby service"}
            </Badge>
            <Badge variant="outline" size="sm">
              {LOCALITY_LABEL[location.localityType]}
            </Badge>
            {location.source === "geolocation" &&
              !location.isVerifiedStreetAddress && (
                <Badge variant="accent" size="sm">
                  GPS approx. (street unverified)
                </Badge>
              )}
          </div>

          <div className="space-y-0.5">
            <p className="text-xs font-medium text-ink-subtle">
              Selected delivery location
            </p>
            <p className="font-display text-sm font-bold text-ink sm:text-base">
              {location.displayAddress}
            </p>
          </div>

          {location.serviceable ? (
            <p className="text-xs text-ink-muted">
              <strong className="font-semibold text-primary-ink">
                {eligibleShopCount} nearby{" "}
                {eligibleShopCount === 1 ? "shop" : "shops"}
              </strong>{" "}
              delivering to {location.localityName}
              {location.postalCode ? ` (${location.postalCode})` : ""}.
            </p>
          ) : (
            <p className="text-xs leading-relaxed text-warning">
              No QuickBasket partner stores currently serve this area. Switch to
              a nearby supported city, town, village, or rural route to browse
              eligible shops.
            </p>
          )}
        </div>

        {onChangeLocation && (
          <Button
            variant={location.serviceable ? "outline" : "accent"}
            size="sm"
            onClick={onChangeLocation}
            className="shrink-0 self-start"
          >
            Change location
          </Button>
        )}
      </div>

      {location.serviceable &&
        !location.isVerifiedStreetAddress &&
        onUpdateStreetDetails && (
          <div className="mt-3 border-t border-border/70 pt-3">
            {!isEditingStreet ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-ink-muted">
                  {location.source === "geolocation"
                    ? "GPS provides approximate coordinates, not a verified street address."
                    : "Area selected — add your street & house number for accurate drop-off."}
                </span>
                <button
                  type="button"
                  onClick={() => setIsEditingStreet(true)}
                  className="font-semibold text-primary-ink hover:underline cursor-pointer"
                >
                  + Add street details
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSaveStreet}
                className="flex flex-col gap-2 sm:flex-row sm:items-start"
              >
                <div className="flex-1">
                  <Input
                    inputSize="sm"
                    value={streetDraft}
                    onChange={(event) => {
                      setStreetDraft(event.target.value);
                      if (streetError) setStreetError(null);
                    }}
                    aria-label="Street address and unit number"
                    placeholder="Street, house/apt number, or landmark..."
                    error={streetError ?? undefined}
                  />
                </div>
                <div className="flex gap-1.5">
                  <Button type="submit" size="sm" variant="primary">
                    Save street
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setIsEditingStreet(false);
                      setStreetError(null);
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </div>
        )}
    </Card>
  );
}
