import { MOCK_DELIVERY_ZONES } from "@/data";
import type {
  Coordinates,
  DeliveryZone,
  LocalityType,
  LocationErrorCode,
  LocationLookupResult,
  SelectedDeliveryLocation,
} from "@/types";

const EARTH_RADIUS_KM = 6371;
const SIMULATED_LOOKUP_DELAY_MS = 240;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Computes great-circle distance between two coordinates in kilometers.
 */
export function calculateDistanceKm(a: Coordinates, b: Coordinates): number {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);

  const h =
    sinLat * sinLat +
    Math.cos(toRadians(a.lat)) *
      Math.cos(toRadians(b.lat)) *
      sinLng *
      sinLng;

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

function isPlausibleAddressInput(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length < 4) return false;
  if (!/[a-zA-Z0-9]/.test(trimmed)) return false;

  // Reject bare symbols or short random characters with no address structure.
  const hasInvalidCharsOnly = /^[^a-zA-Z0-9]+$/.test(trimmed);
  if (hasInvalidCharsOnly) return false;

  const isBangladeshPostcode = /^\d{4}$/.test(trimmed);
  if (isBangladeshPostcode) return true;

  // Require at least one letter and either multiple words or a street number.
  const hasLetters = /[a-zA-Z]{2,}/.test(trimmed);
  const hasStructure = /\s/.test(trimmed) || /\d/.test(trimmed);
  return hasLetters && (hasStructure || trimmed.length >= 6);
}

function extractPostalCode(raw: string): string | undefined {
  const match = raw.match(/\b\d{4}\b/);
  return match?.[0];
}

function findMatchingZone(
  rawQuery: string,
  preferredLocalityType?: LocalityType,
): DeliveryZone | undefined {
  const normalized = rawQuery.trim().toLowerCase();
  const postalCode = extractPostalCode(normalized);

  if (postalCode) {
    const byPostal = MOCK_DELIVERY_ZONES.find(
      (zone) => zone.postalCode === postalCode,
    );
    if (byPostal) return byPostal;
    return undefined;
  }

  const byText = MOCK_DELIVERY_ZONES.find(
    (zone) =>
      normalized.includes(zone.label.toLowerCase()) ||
      normalized.includes(zone.city.toLowerCase()) ||
      normalized.includes(zone.label.split(" ")[0].toLowerCase()),
  );
  if (byText) return byText;

  if (preferredLocalityType) {
    return MOCK_DELIVERY_ZONES.find(
      (zone) => zone.localityType === preferredLocalityType && zone.serviceable,
    );
  }

  return undefined;
}

/**
 * Fetches all supported and upcoming delivery zones.
 * Replace mock data with `apiRequest<DeliveryZone[]>("/locations/zones")`
 * when backend endpoints are connected.
 */
export async function getDeliveryZones(): Promise<DeliveryZone[]> {
  return MOCK_DELIVERY_ZONES;
}

/**
 * Returns the initial default delivery location before a user customizes it.
 */
export function getDefaultDeliveryLocation(): SelectedDeliveryLocation {
  const defaultZone = MOCK_DELIVERY_ZONES[0];
  return {
    displayAddress: `${defaultZone.label}, ${defaultZone.postalCode}`,
    postalCode: defaultZone.postalCode,
    localityType: defaultZone.localityType,
    localityName: defaultZone.label,
    source: "preset",
    isVerifiedStreetAddress: false,
    coordinates: defaultZone.coordinates,
    zone: defaultZone,
    serviceable: defaultZone.serviceable,
    updatedAt: "2026-12-18T00:00:00.000Z",
  };
}

export type BrowserGeolocationResult =
  | { ok: true; coordinates: Coordinates }
  | { ok: false; code: LocationErrorCode; message: string };

/**
 * Requests current GPS coordinates via the browser Geolocation API.
 * Note: Raw coordinates only represent an approximate position and do NOT
 * constitute a verified street address.
 */
export async function getBrowserCoordinates(): Promise<BrowserGeolocationResult> {
  if (typeof window === "undefined" || !("geolocation" in navigator)) {
    return {
      ok: false,
      code: "GEOLOCATION_UNSUPPORTED",
      message:
        "Browser geolocation is not supported on this device. Please enter your address or pick your area manually.",
    };
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          ok: true,
          coordinates: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          },
        });
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          resolve({
            ok: false,
            code: "PERMISSION_DENIED",
            message:
              "Location permission was denied. Allow location access in your browser settings or select your area manually below.",
          });
          return;
        }

        if (error.code === error.TIMEOUT) {
          resolve({
            ok: false,
            code: "TIMEOUT",
            message:
              "Detecting your location timed out. Please try again or enter your delivery area manually.",
          });
          return;
        }

        resolve({
          ok: false,
          code: "POSITION_UNAVAILABLE",
          message:
            "Your current location is currently unavailable from your device. Enter your street address or select a locality below.",
        });
      },
      {
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 60000,
      },
    );
  });
}

/**
 * Matches browser GPS coordinates against mock hyperlocal service zones.
 * Explicitly marks `isVerifiedStreetAddress: false` because raw coordinates
 * must not be treated as a verified street address.
 */
export async function resolveGeolocationCoordinates(
  coordinates: Coordinates,
): Promise<LocationLookupResult> {
  await delay(SIMULATED_LOOKUP_DELAY_MS);

  let nearestZone = MOCK_DELIVERY_ZONES[0];
  let shortestDistance = Infinity;

  for (const zone of MOCK_DELIVERY_ZONES) {
    const distance = calculateDistanceKm(coordinates, zone.coordinates);
    if (distance < shortestDistance) {
      shortestDistance = distance;
      nearestZone = zone;
    }
  }

  const approxDisplay = `Approximate GPS area (${coordinates.lat.toFixed(4)}, ${coordinates.lng.toFixed(4)})`;
  const withinRadius = shortestDistance <= nearestZone.radiusKm;

  if (!withinRadius || !nearestZone.serviceable) {
    return {
      ok: false,
      code: "NO_NEARBY_SERVICE",
      message: `No QuickBasket partner shops currently deliver to your detected GPS coordinates (${coordinates.lat.toFixed(3)}, ${coordinates.lng.toFixed(3)}). Select a serviceable city, town, village, or rural route below.`,
      candidateLocation: {
        displayAddress: approxDisplay,
        localityType: "city",
        localityName: "Outside active delivery zones",
        source: "geolocation",
        isVerifiedStreetAddress: false,
        coordinates,
        zone: null,
        serviceable: false,
        updatedAt: new Date().toISOString(),
      },
    };
  }

  return {
    ok: true,
    location: {
      displayAddress: `${approxDisplay} • Near ${nearestZone.label}`,
      postalCode: nearestZone.postalCode,
      localityType: nearestZone.localityType,
      localityName: nearestZone.label,
      source: "geolocation",
      isVerifiedStreetAddress: false,
      coordinates,
      zone: nearestZone,
      serviceable: true,
      updatedAt: new Date().toISOString(),
    },
  };
}

export interface ManualLocationInput {
  address: string;
  localityType?: LocalityType;
}

/**
 * Validates and resolves a manually typed street address or postal code.
 */
export async function resolveManualLocation(
  input: ManualLocationInput,
): Promise<LocationLookupResult> {
  await delay(SIMULATED_LOOKUP_DELAY_MS);

  const trimmed = input.address.trim();
  if (!isPlausibleAddressInput(trimmed)) {
    return {
      ok: false,
      code: "INVALID_ADDRESS",
      message:
        "Enter a Bangladeshi address (for example, House 12, Road 4, Dhanmondi, Dhaka) or a 4-digit postcode such as 1205.",
    };
  }

  const postalCode = extractPostalCode(trimmed);
  const matchedZone = findMatchingZone(trimmed, input.localityType);

  if (!matchedZone) {
    return {
      ok: false,
      code: "NO_NEARBY_SERVICE",
      message: postalCode
        ? `No nearby shops deliver to postcode ${postalCode} yet. Try Narsingdi (1600), Dhaka (1205), Gazipur (1710), or another supported area.`
        : `We couldn’t match “${trimmed}” to an active delivery area. Include a Bangladeshi city or 4-digit postcode (for example, 1205), or choose from our supported areas.`,
      candidateLocation: {
        displayAddress: trimmed,
        streetLine: trimmed,
        postalCode,
        localityType: input.localityType ?? "city",
        localityName: postalCode ? `Area ${postalCode}` : trimmed,
        source: "manual",
        isVerifiedStreetAddress: !/^\d{4}$/.test(trimmed),
        zone: null,
        serviceable: false,
        updatedAt: new Date().toISOString(),
      },
    };
  }

  if (!matchedZone.serviceable) {
    return {
      ok: false,
      code: "NO_NEARBY_SERVICE",
      message: `${matchedZone.label} (${matchedZone.postalCode}) does not have active QuickBasket shop coverage yet.`,
      candidateLocation: {
        displayAddress: trimmed,
        streetLine: trimmed,
        postalCode: matchedZone.postalCode,
        localityType: matchedZone.localityType,
        localityName: matchedZone.label,
        source: "manual",
        isVerifiedStreetAddress: !/^\d{4}$/.test(trimmed),
        coordinates: matchedZone.coordinates,
        zone: matchedZone,
        serviceable: false,
        updatedAt: new Date().toISOString(),
      },
    };
  }

  const isPostalOnly = /^\d{4}$/.test(trimmed);
  return {
    ok: true,
    location: {
      displayAddress: isPostalOnly
        ? `${matchedZone.label}, ${matchedZone.postalCode}`
        : trimmed,
      streetLine: isPostalOnly ? undefined : trimmed,
      postalCode: matchedZone.postalCode,
      localityType: matchedZone.localityType,
      localityName: matchedZone.label,
      source: "manual",
      isVerifiedStreetAddress: !isPostalOnly,
      coordinates: matchedZone.coordinates,
      zone: matchedZone,
      serviceable: true,
      updatedAt: new Date().toISOString(),
    },
  };
}

export interface LocalitySelectionInput {
  zoneId: string;
  streetDetails?: string;
}

/**
 * Resolves selecting a city, town, village, or rural area from structured options.
 */
export async function resolveLocalitySelection(
  input: LocalitySelectionInput,
): Promise<LocationLookupResult> {
  await delay(140);

  const zone = MOCK_DELIVERY_ZONES.find((item) => item.id === input.zoneId);
  if (!zone) {
    return {
      ok: false,
      code: "INVALID_ADDRESS",
      message: "The selected neighborhood or rural area was not found.",
    };
  }

  const trimmedStreet = input.streetDetails?.trim();
  if (trimmedStreet && trimmedStreet.length < 4) {
    return {
      ok: false,
      code: "INVALID_ADDRESS",
      message:
        "Street or landmark details must be at least 4 characters long, or leave blank to use the area selection.",
    };
  }

  const displayAddress = trimmedStreet
    ? `${trimmedStreet}, ${zone.label} (${zone.postalCode})`
    : `${zone.label}, ${zone.city} ${zone.postalCode}`;

  if (!zone.serviceable) {
    return {
      ok: false,
      code: "NO_NEARBY_SERVICE",
      message: `No nearby partner shops currently deliver to ${zone.label} (${zone.localityType}). Choose another nearby city, town, village, or rural route.`,
      candidateLocation: {
        displayAddress,
        streetLine: trimmedStreet,
        postalCode: zone.postalCode,
        localityType: zone.localityType,
        localityName: zone.label,
        source: "locality-select",
        isVerifiedStreetAddress: Boolean(trimmedStreet),
        coordinates: zone.coordinates,
        zone,
        serviceable: false,
        updatedAt: new Date().toISOString(),
      },
    };
  }

  return {
    ok: true,
    location: {
      displayAddress,
      streetLine: trimmedStreet,
      postalCode: zone.postalCode,
      localityType: zone.localityType,
      localityName: zone.label,
      source: "locality-select",
      isVerifiedStreetAddress: Boolean(trimmedStreet),
      coordinates: zone.coordinates,
      zone,
      serviceable: true,
      updatedAt: new Date().toISOString(),
    },
  };
}
