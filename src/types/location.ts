import type { Coordinates } from "./common";

export type LocalityType = "city" | "town" | "village" | "rural";

export type LocationSource =
  | "geolocation"
  | "manual"
  | "locality-select"
  | "preset";

export type LocationErrorCode =
  | "PERMISSION_DENIED"
  | "POSITION_UNAVAILABLE"
  | "TIMEOUT"
  | "GEOLOCATION_UNSUPPORTED"
  | "INVALID_ADDRESS"
  | "NO_NEARBY_SERVICE"
  | "UNKNOWN";

export interface DeliveryZone {
  id: string;
  label: string;
  postalCode: string;
  city: string;
  localityType: LocalityType;
  etaWindow: string;
  summary: string;
  serviceable: boolean;
  coordinates: Coordinates;
  radiusKm: number;
}

export interface SelectedDeliveryLocation {
  displayAddress: string;
  streetLine?: string;
  postalCode?: string;
  localityType: LocalityType;
  localityName: string;
  source: LocationSource;
  isVerifiedStreetAddress: boolean;
  coordinates?: Coordinates;
  zone: DeliveryZone | null;
  serviceable: boolean;
  updatedAt: string;
}

export type LocationLookupResult =
  | {
      ok: true;
      location: SelectedDeliveryLocation;
    }
  | {
      ok: false;
      code: LocationErrorCode;
      message: string;
      candidateLocation?: SelectedDeliveryLocation;
    };
