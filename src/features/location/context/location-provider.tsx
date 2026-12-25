"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { APP_CONFIG } from "@/constants";
import { MOCK_DELIVERY_ZONES } from "@/data";
import { useAuth } from "@/features/auth/context/auth-provider";
import { useLocalStorage } from "@/hooks";
import { addressApi, type ApiAddress } from "@/services";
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
  savedAddresses: ApiAddress[];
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
  selectSavedAddress: (addressId: string) => boolean;
  addSavedAddress: (address: ApiAddress) => void;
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
  const { user, isLoading: authLoading } = useAuth();
  const [storedLocation, setStoredLocation] =
    useLocalStorage<SelectedDeliveryLocation | null>(
      APP_CONFIG.storageKeys.deliveryLocation,
      null,
    );

  const [status, setStatus] = useState<AsyncStatus>("idle");
  const [errorCode, setErrorCode] = useState<LocationErrorCode | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<ApiAddress[]>([]);

  const selectedLocation = useMemo(() => {
    if (!storedLocation) return FALLBACK_LOCATION;
    if (
      storedLocation.zone &&
      !initialZones.some((zone) => zone.id === storedLocation.zone?.id)
    ) {
      return FALLBACK_LOCATION;
    }
    return storedLocation;
  }, [initialZones, storedLocation]);
  const hasCustomLocation =
    storedLocation !== null && selectedLocation === storedLocation;

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== "customer") {
      setSavedAddresses([]);
      return;
    }

    let active = true;
    addressApi
      .list()
      .then((addresses) => {
        if (active) setSavedAddresses(addresses.filter((address) => address.location));
      })
      .catch((cause: unknown) => {
        if (active) {
          setSavedAddresses([]);
          setErrorMessage(
            cause instanceof Error
              ? `Saved delivery addresses could not be loaded: ${cause.message}`
              : "Saved delivery addresses could not be loaded.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [authLoading, user]);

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

  const selectSavedAddress = useCallback(
    (addressId: string) => {
      const address = savedAddresses.find((item) => item.id === addressId);
      if (!address?.location) return false;
      const [lng, lat] = address.location.coordinates;
      const zone =
        MOCK_DELIVERY_ZONES.find(
          (item) => item.postalCode === address.postalCode,
        ) ?? null;
      setStoredLocation({
        displayAddress: [address.streetAddress, address.locality, address.city]
          .filter(Boolean)
          .join(", "),
        streetLine: address.streetAddress,
        postalCode: address.postalCode,
        localityType: address.localityType,
        localityName: address.locality,
        source: "manual",
        isVerifiedStreetAddress: true,
        coordinates: { lat, lng },
        zone,
        serviceable: true,
        updatedAt: new Date().toISOString(),
      });
      setStatus("success");
      setErrorCode(null);
      setErrorMessage(null);
      return true;
    },
    [savedAddresses, setStoredLocation],
  );

  const addSavedAddress = useCallback((address: ApiAddress) => {
    if (!address.location) return;
    setSavedAddresses((current) => [
      address,
      ...current.filter((item) => item.id !== address.id),
    ]);
  }, []);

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
      savedAddresses,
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
      selectSavedAddress,
      addSavedAddress,
      updateStreetDetails,
    }),
    [
      initialZones,
      savedAddresses,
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
      selectSavedAddress,
      addSavedAddress,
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
