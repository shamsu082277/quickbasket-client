import { BRAND } from "@/constants";

const currencyFormatterCache = new Map<string, Intl.NumberFormat>();

function getCurrencyFormatter(
  locale: string,
  currency: string,
): Intl.NumberFormat {
  const cacheKey = `${locale}:${currency}`;
  let formatter = currencyFormatterCache.get(cacheKey);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
    currencyFormatterCache.set(cacheKey, formatter);
  }
  return formatter;
}

/**
 * Formats integer paisa into a localized currency string (e.g. 499 -> "৳4.99").
 */
export function formatCurrency(
  cents: number,
  currency: string = BRAND.currencyCode,
  locale: string = BRAND.locale,
): string {
  return getCurrencyFormatter(locale, currency).format(cents / 100);
}

/**
 * Formats a delivery ETA window cleanly (e.g. 20, 35 -> "20–35 min").
 */
export function formatDeliveryEta(minMinutes: number, maxMinutes: number): string {
  if (minMinutes === maxMinutes) {
    return `${minMinutes} min`;
  }
  return `${minMinutes}–${maxMinutes} min`;
}

/**
 * Formats a hyperlocal store distance in kilometers.
 */
export function formatDistanceKm(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m`;
  }
  return `${distanceKm.toFixed(1)} km`;
}
