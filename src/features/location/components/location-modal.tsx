"use client";

import { useEffect } from "react";
import { Button } from "@/components";
import { useDeliveryLocation } from "@/features/location/context/location-provider";
import { LocationConfirmationCard } from "./location-confirmation-card";
import { LocationSelector } from "./location-selector";

export interface LocationModalProps {
  eligibleShopCount: number;
}

export function LocationModal({ eligibleShopCount }: LocationModalProps) {
  const {
    isModalOpen,
    closeLocationModal,
    selectedLocation,
    updateStreetDetails,
  } = useDeliveryLocation();

  useEffect(() => {
    if (!isModalOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeLocationModal();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeLocationModal, isModalOpen]);

  if (!isModalOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qb-location-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        className="fixed inset-0"
        aria-hidden="true"
        onClick={closeLocationModal}
      />

      <div className="relative z-10 max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-border bg-canvas p-5 shadow-elevated sm:rounded-3xl sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2
              id="qb-location-modal-title"
              className="font-display text-xl font-bold text-ink"
            >
              Delivery location & coverage
            </h2>
            <p className="text-sm text-ink-muted">
              Update your street address, GPS area, or neighborhood locality.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={closeLocationModal}
            aria-label="Close delivery location dialog"
          >
            Close
          </Button>
        </div>

        <div className="space-y-4">
          <LocationConfirmationCard
            location={selectedLocation}
            eligibleShopCount={eligibleShopCount}
            onUpdateStreetDetails={updateStreetDetails}
            compact
          />

          <LocationSelector onResolved={closeLocationModal} />
        </div>
      </div>
    </div>
  );
}
