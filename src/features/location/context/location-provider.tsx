"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { APP_CONFIG } from "@/constants";
import { MOCK_DELIVERY_ZONES } from "@/data";
import { useLocalStorage } from "@/hooks";
import {
  getBrowserCoordinates,
  getDefaultDeliveryLocation,
  resolveGeolocationCoordinates,
  resolveLocalitySelection,
  resolveManualLocation,
} from "@/services";
import type {
  AsyncStatus,
  DeliveryZone,
  LocalityType,
  LocationErrorCode,
  LocationLookupResult,
  SelectedDeliveryLocation,
} from "@/types";

const FALLBACK_LOCATION = getDefaultDeliveryLocation();

export interface LocationContextValue {
  zones: DeliveryZone[];
  selectedLocation: SelectedDeliveryLocation;
  hasCustomLocation: boolean;
  status: AsyncStatus;
  errorCode: LocationErrorCode | null;
  errorMessage: string | null;
  isModalOpen: boolean;
  openLocationModal: () => void;
  closeLocationModal: () => void;
  clearLocationError: () => void;
  detectCurrentLocation: () => Promise<LocationLookupResult>;
  submitManualAddress: (
    address: string,
    localityType?: LocalityType,
  ) => Promise<LocationLookupResult>;
  selectLocality: (
    zoneId: string,
    streetDetails?: string,
  ) => Promise<LocationLookupResult>;
  updateStreetDetails: (streetLine: string) => boolean;
}

const LocationContext = createContext<LocationContextValue | null>(null);

export interface LocationProviderProps {
  children: ReactNode;
  initialZones?: DeliveryZone[];
}

export function LocationProvider({
  children,
  initialZones = MOCK_DELIVERY_ZONES,
}: LocationProviderProps) {
  const [storedLocation, setStoredLocation] =
    useLocalStorage<SelectedDeliveryLocation | null>(
      APP_CONFIG.storageKeys.deliveryLocation,
      null,
    );

  const [status, setStatus] = useState<AsyncStatus>("idle");
  const [errorCode, setErrorCode] = useState<LocationErrorCode | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const selectedLocation = storedLocation ?? FALLBACK_LOCATION;
  const hasCustomLocation = storedLocation !== null;

  const applyLookupResult = useCallback(
    (result: LocationLookupResult): LocationLookupResult => {
      if (result.ok) {
        setStoredLocation(result.location);
        setStatus("success");
        setErrorCode(null);
        setErrorMessage(null);
        return result;
      }

      if (result.code === "NO_NEARBY_SERVICE" && result.candidateLocation) {
        setStoredLocation(result.candidateLocation);
      }

      setStatus("error");
      setErrorCode(result.code);
      setErrorMessage(result.message);
      return result;
    },
    [setStoredLocation],
  );

  const detectCurrentLocation = useCallback(async () => {
    setStatus("loading");
    setErrorCode(null);
    setErrorMessage(null);

    const geoResult = await getBrowserCoordinates();
    if (!geoResult.ok) {
      setStatus("error");
      setErrorCode(geoResult.code);
      setErrorMessage(geoResult.message);
      return {
        ok: false,
        code: geoResult.code,
        message: geoResult.message,
      } satisfies LocationLookupResult;
    }

    const lookupResult = await resolveGeolocationCoordinates(
      geoResult.coordinates,
    );
    return applyLookupResult(lookupResult);
  }, [applyLookupResult]);

  const submitManualAddress = useCallback(
    async (address: string, localityType?: LocalityType) => {
      setStatus("loading");
      setErrorCode(null);
      setErrorMessage(null);

      const lookupResult = await resolveManualLocation({
        address,
        localityType,
      });
      return applyLookupResult(lookupResult);
    },
    [applyLookupResult],
  );

  const selectLocality = useCallback(
    async (zoneId: string, streetDetails?: string) => {
      setStatus("loading");
      setErrorCode(null);
      setErrorMessage(null);

      const lookupResult = await resolveLocalitySelection({
        zoneId,
        streetDetails,
      });
      return applyLookupResult(lookupResult);
    },
    [applyLookupResult],
  );

  const updateStreetDetails = useCallback(
    (streetLine: string) => {
      const trimmed = streetLine.trim();
      if (trimmed.length < 4) {
        setStatus("error");
        setErrorCode("INVALID_ADDRESS");
        setErrorMessage(
          "Please enter at least 4 characters for your street and house/unit details.",
        );
        return false;
      }

      setStoredLocation((prev) => {
        const current = prev ?? FALLBACK_LOCATION;
        const zoneSuffix = current.zone
          ? `, ${current.zone.label} (${current.zone.postalCode})`
          : "";
        return {
          ...current,
          streetLine: trimmed,
          displayAddress: `${trimmed}${zoneSuffix}`,
          isVerifiedStreetAddress: true,
          updatedAt: new Date().toISOString(),
        };
      });

      setStatus("success");
      setErrorCode(null);
      setErrorMessage(null);
      return true;
    },
    [setStoredLocation],
  );

  const clearLocationError = useCallback(() => {
    setErrorCode(null);
    setErrorMessage(null);
    setStatus("idle");
  }, []);

  const openLocationModal = useCallback(() => setIsModalOpen(true), []);
  const closeLocationModal = useCallback(() => setIsModalOpen(false), []);

  const value = useMemo<LocationContextValue>(
    () => ({
      zones: initialZones,
      selectedLocation,
      hasCustomLocation,
      status,
      errorCode,
      errorMessage,
      isModalOpen,
      openLocationModal,
      closeLocationModal,
      clearLocationError,
      detectCurrentLocation,
      submitManualAddress,
      selectLocality,
      updateStreetDetails,
    }),
    [
      initialZones,
      selectedLocation,
      hasCustomLocation,
      status,
      errorCode,
      errorMessage,
      isModalOpen,
      openLocationModal,
      closeLocationModal,
      clearLocationError,
      detectCurrentLocation,
      submitManualAddress,
      selectLocality,
      updateStreetDetails,
    ],
  );

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
}

export function useDeliveryLocation(): LocationContextValue {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error(
      "useDeliveryLocation must be used within a LocationProvider",
    );
  }
  return context;
}
