"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Button, Card, Container, Input, Section, SiteFooter, SiteHeader } from "@/components";
import { ROUTES } from "@/constants";
import { useAuth } from "@/features/auth/context/auth-provider";
import { useCart } from "@/features/cart/context/cart-provider";
import { useDeliveryLocation } from "@/features/location/context/location-provider";
import {
  addressApi,
  calculateDistanceKm,
  orderApi,
  paymentApi,
  shopApi,
  type ApiAddress,
  type ApiShop,
  type CheckoutResult,
} from "@/services";
import { formatCurrency } from "@/lib";
import { useToast } from "@/features/notifications";

interface AddressForm {
  label: string;
  recipientName: string;
  phone: string;
  streetAddress: string;
  locality: string;
  city: string;
  area: string;
  postalCode: string;
}

export function CheckoutView() {
  const { user, isLoading: authLoading } = useAuth();
  const notifications = useToast();
  const { items, shopId, subtotalCents, discountCents, totalCents, isLoading: cartLoading, refreshCart } = useCart();
  const { selectedLocation, addSavedAddress } = useDeliveryLocation();
  const coordinates = selectedLocation.coordinates ?? selectedLocation.zone?.coordinates;
  const [cartShop, setCartShop] = useState<ApiShop | null>(null);
  const [addresses, setAddresses] = useState<ApiAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [newAddress, setNewAddress] = useState(false);
  const [onlinePaymentEnabled, setOnlinePaymentEnabled] = useState(false);
  const [paymentMethodsError, setPaymentMethodsError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cash_on_delivery" | "card">("cash_on_delivery");
  const [addressForm, setAddressForm] = useState<AddressForm>({
    label: "Home",
    recipientName: user?.name ?? "",
    phone: "",
    streetAddress: selectedLocation.streetLine ?? "",
    locality: selectedLocation.localityName,
    city: selectedLocation.zone?.city ?? "",
    area: selectedLocation.zone?.label ?? "",
    postalCode: selectedLocation.postalCode ?? "",
  });
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRetryingPayment, setIsRetryingPayment] = useState(false);
  const [error, setError] = useState("");
  const [completedOrder, setCompletedOrder] = useState<CheckoutResult | null>(null);
  const idempotencyKey = useRef<string | null>(null);

  useEffect(() => {
    if (!shopId) {
      setCartShop(null);
      return;
    }
    let active = true;
    shopApi
      .get(shopId)
      .then((loadedShop) => {
        if (active) setCartShop(loadedShop);
      })
      .catch(() => {
        if (active) setCartShop(null);
      });
    return () => {
      active = false;
    };
  }, [shopId]);

  useEffect(() => {
    let active = true;
    paymentApi
      .methods()
      .then((methods) => {
        if (active) setOnlinePaymentEnabled(methods.stripe);
      })
      .catch(() => {
        if (active) {
          setOnlinePaymentEnabled(false);
          setPaymentMethodsError("Online payment availability could not be checked; Cash on Delivery is still available.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== "customer") {
      setAddresses([]);
      setIsLoadingAddresses(false);
      return;
    }

    let active = true;
    addressApi
      .list()
      .then((result) => {
        if (!active) return;
        setAddresses(result);
        const defaultAddress = result.find((address) => address.isDefault) ?? result[0];
        if (defaultAddress) {
          setSelectedAddressId(defaultAddress.id);
          setContactNumber(defaultAddress.phone);
        }
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Saved addresses could not be loaded.");
      })
      .finally(() => {
        if (active) setIsLoadingAddresses(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, user]);

  useEffect(() => {
    setAddressForm((current) => ({
      ...current,
      recipientName: current.recipientName || user?.name || "",
      streetAddress: current.streetAddress || selectedLocation.streetLine || "",
      locality: current.locality || selectedLocation.localityName,
      city: current.city || selectedLocation.zone?.city || "",
      area: current.area || selectedLocation.zone?.label || "",
      postalCode: current.postalCode || selectedLocation.postalCode || "",
    }));
  }, [selectedLocation, user?.name]);

  const selectedAddress = useMemo(
    () => addresses.find((address) => address.id === selectedAddressId),
    [addresses, selectedAddressId],
  );

  const activeDistanceKm = useMemo(() => {
    if (!cartShop) return null;
    const targetCoords =
      newAddress || addresses.length === 0
        ? coordinates
        : selectedAddress?.location
          ? {
              lat: selectedAddress.location.coordinates[1],
              lng: selectedAddress.location.coordinates[0],
            }
          : undefined;
    if (!targetCoords) return null;
    const [shopLng, shopLat] = cartShop.location.coordinates;
    return calculateDistanceKm({ lat: shopLat, lng: shopLng }, targetCoords);
  }, [addresses.length, cartShop, coordinates, newAddress, selectedAddress]);

  const isOutOfDeliveryRange =
    activeDistanceKm !== null && activeDistanceKm > 50;

  const estimatedDeliveryFeeCents =
    activeDistanceKm !== null && !isOutOfDeliveryRange
      ? Math.round(30 + activeDistanceKm * 1.4 * 5) * 100
      : null;

  function getOrCreateCheckoutKey(): string {
    if (idempotencyKey.current) return idempotencyKey.current;
    const signature = `${shopId ?? "none"}_${items.map((item) => `${item.productId}:${item.quantity}`).join(",")}`;
    const storageKey = `qb_checkout_idem_${signature}`;
    if (typeof window !== "undefined") {
      const existing = window.sessionStorage.getItem(storageKey);
      if (existing) {
        idempotencyKey.current = existing;
        return existing;
      }
      const created = crypto.randomUUID();
      window.sessionStorage.setItem(storageKey, created);
      idempotencyKey.current = created;
      return created;
    }
    const fallback = crypto.randomUUID();
    idempotencyKey.current = fallback;
    return fallback;
  }

  function clearCheckoutKey() {
    if (typeof window !== "undefined") {
      const signature = `${shopId ?? "none"}_${items.map((item) => `${item.productId}:${item.quantity}`).join(",")}`;
      window.sessionStorage.removeItem(`qb_checkout_idem_${signature}`);
    }
    idempotencyKey.current = null;
  }

  async function handleRetryCardPayment() {
    if (!completedOrder) return;
    setError("");
    setIsRetryingPayment(true);
    try {
      const payment = await paymentApi.initiate(completedOrder.order.id);
      window.location.assign(payment.checkoutUrl);
    } catch (cause) {
      const message =
        cause instanceof Error
          ? `Online payment could not start: ${cause.message}`
          : "Online payment could not start.";
      setError(message);
      notifications.error(message);
    } finally {
      setIsRetryingPayment(false);
    }
  }

  function updateAddressForm(field: keyof AddressForm, value: string) {
    setAddressForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!user || user.role !== "customer") {
      setError("Sign in with a customer account to place an order.");
      return;
    }
    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }
    if (!contactNumber.trim()) {
      setError("Enter a Bangladesh contact number for delivery.");
      return;
    }

    setIsSubmitting(true);
    try {
      let addressId = selectedAddressId;
      if (newAddress || !addressId) {
        if (!coordinates) {
          throw new Error("Choose a delivery location before saving a new address.");
        }
        const savedAddress = await addressApi.create({
          label: addressForm.label.trim(),
          recipientName: addressForm.recipientName.trim(),
          phone: addressForm.phone.trim() || contactNumber.trim(),
          streetAddress: addressForm.streetAddress.trim(),
          locality: addressForm.locality.trim(),
          localityType: selectedLocation.localityType,
          ...(addressForm.city.trim() ? { city: addressForm.city.trim() } : {}),
          ...(addressForm.area.trim() ? { area: addressForm.area.trim() } : {}),
          ...(addressForm.postalCode.trim() ? { postalCode: addressForm.postalCode.trim() } : {}),
          location: {
            type: "Point",
            coordinates: [coordinates.lng, coordinates.lat],
          },
          isDefault: addresses.length === 0,
        });
        addressId = savedAddress.id;
        setAddresses((current) => [savedAddress, ...current]);
        setSelectedAddressId(savedAddress.id);
        addSavedAddress(savedAddress);
      }

      if (isOutOfDeliveryRange && activeDistanceKm !== null) {
        throw new Error(
          `The selected delivery address is ${Math.round(activeDistanceKm)} km away from ${cartShop?.name ?? "the shop"}, which is outside the 50 km delivery radius. Select or create an address closer to the shop.`,
        );
      }

      const result = await orderApi.checkout({
        addressId,
        contactNumber: contactNumber.trim(),
        paymentMethod,
        idempotencyKey: getOrCreateCheckoutKey(),
      });
      clearCheckoutKey();
      setCompletedOrder(result);
      notifications.success(`Order ${result.order.orderNumber} was placed successfully.`);
      try {
        await refreshCart();
      } catch {
        setError("Your order was placed, but the cart could not be refreshed.");
      }
      if (paymentMethod === "card") {
        try {
          const payment = await paymentApi.initiate(result.order.id);
          window.location.assign(payment.checkoutUrl);
        } catch (cause) {
          const message = cause instanceof Error
            ? `Your order was created, but online payment could not start: ${cause.message}`
            : "Your order was created, but online payment could not start.";
          setError(message);
          notifications.error(message);
        }
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Checkout could not be completed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const pageLoading = authLoading || cartLoading || isLoadingAddresses;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Section spacing="md">
          <Container className="max-w-4xl space-y-6">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-primary-ink">Secure checkout</p>
              <h1 className="font-display text-3xl font-bold text-ink">Delivery details</h1>
              <p className="text-sm text-ink-muted">
                Prices, stock and delivery charges are confirmed by the server before the order is placed.
              </p>
            </div>

            {pageLoading ? (
              <Card variant="muted" role="status" className="animate-pulse py-16 text-center text-sm text-ink-muted">
                Loading checkout...
              </Card>
            ) : !user || user.role !== "customer" ? (
              <Card variant="muted" className="space-y-4 text-center">
                <h2 className="font-display text-xl font-bold text-ink">Sign in to checkout</h2>
                <p className="text-sm text-ink-muted">Your saved cart and delivery address require a customer account.</p>
                <Link href={`${ROUTES.login}?next=${encodeURIComponent(ROUTES.checkout)}`} className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-canvas">
                  Sign in
                </Link>
              </Card>
            ) : completedOrder ? (
              <Card variant="elevated" className="space-y-4">
                <span className="inline-flex rounded-full bg-success-soft px-3 py-1 text-xs font-bold text-success">Order placed</span>
                <h2 className="font-display text-2xl font-bold text-ink">Thank you for your order</h2>
                <p className="text-sm text-ink-muted">
                  Order {completedOrder.order.orderNumber} is {completedOrder.order.status.replaceAll("_", " ")}. Payment method: {completedOrder.payment.method === "cash_on_delivery" ? "Cash on Delivery" : "Online payment"} ({completedOrder.payment.status}).
                </p>
                <div className="flex justify-between border-t border-border pt-4 font-semibold text-ink">
                  <span>Order total (including delivery)</span>
                  <span>{formatCurrency(Math.round(completedOrder.order.total * 100))}</span>
                </div>
                {error && <p role="alert" className="text-sm text-danger">{error}</p>}
                <div className="flex flex-wrap gap-3">
                  {completedOrder.payment.method === "card" && completedOrder.payment.status !== "paid" && (
                    <Button
                      type="button"
                      variant="primary"
                      onClick={() => void handleRetryCardPayment()}
                      disabled={isRetryingPayment}
                    >
                      {isRetryingPayment ? "Opening Stripe..." : "Retry Stripe payment"}
                    </Button>
                  )}
                  <Link href="/dashboard" className="inline-flex h-10 items-center rounded-xl border border-border px-4 text-sm font-semibold text-ink hover:bg-surface-muted">
                    View your orders
                  </Link>
                </div>
              </Card>
            ) : items.length === 0 ? (
              <Card variant="muted" className="space-y-4 text-center">
                <h2 className="font-display text-xl font-bold text-ink">Your cart is empty</h2>
                <Link href="/#featured-products" className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-canvas">
                  Browse groceries
                </Link>
              </Card>
            ) : (
              <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <div className="space-y-5">
                  <Card variant="elevated" className="space-y-4">
                    <h2 className="font-display text-lg font-bold text-ink">Delivery address</h2>
                    {addresses.length > 0 && (
                      <fieldset className="space-y-2">
                        <legend className="mb-2 text-sm font-medium text-ink">Saved addresses</legend>
                        {addresses.map((address) => (
                          <label key={address.id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3">
                            <input
                              type="radio"
                              name="saved-address"
                              value={address.id}
                              checked={!newAddress && selectedAddressId === address.id}
                              onChange={() => {
                                setNewAddress(false);
                                setSelectedAddressId(address.id);
                                setContactNumber(address.phone);
                              }}
                              className="mt-1 accent-primary"
                            />
                            <span className="text-sm">
                              <span className="block font-semibold text-ink">{address.label} · {address.recipientName}</span>
                              <span className="mt-1 block text-ink-muted">{address.streetAddress}, {address.locality}{address.city ? `, ${address.city}` : ""}</span>
                            </span>
                          </label>
                        ))}
                      </fieldset>
                    )}
                    <label className="flex items-center gap-2 text-sm font-medium text-primary-ink">
                      <input type="checkbox" checked={newAddress} onChange={(event) => setNewAddress(event.target.checked)} className="accent-primary" />
                      Add a new delivery address
                    </label>

                    {(newAddress || addresses.length === 0) && (
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Input label="Address label" value={addressForm.label} onChange={(event) => updateAddressForm("label", event.target.value)} required />
                        <Input label="Recipient name" value={addressForm.recipientName} onChange={(event) => updateAddressForm("recipientName", event.target.value)} required />
                        <Input label="Street and house" value={addressForm.streetAddress} onChange={(event) => updateAddressForm("streetAddress", event.target.value)} required />
                        <Input label="Locality" value={addressForm.locality} onChange={(event) => updateAddressForm("locality", event.target.value)} required />
                        <Input label="City" value={addressForm.city} onChange={(event) => updateAddressForm("city", event.target.value)} />
                        <Input label="Area" value={addressForm.area} onChange={(event) => updateAddressForm("area", event.target.value)} />
                        <Input label="Postal code" value={addressForm.postalCode} onChange={(event) => updateAddressForm("postalCode", event.target.value)} />
                        {!coordinates && (
                          <p role="alert" className="sm:col-span-2 text-sm text-danger">
                            Select a location on the home page to attach delivery coordinates.
                          </p>
                        )}
                      </div>
                    )}
                    <Input
                      label="Delivery contact number"
                      type="tel"
                      autoComplete="tel"
                      value={contactNumber}
                      onChange={(event) => setContactNumber(event.target.value)}
                      placeholder="+880 1XXX-XXXXXX"
                      required
                    />
                    {selectedAddress && !selectedAddress.location && (
                      <p role="alert" className="text-sm text-danger">
                        This saved address has no coordinates. Add a new address after selecting your delivery location.
                      </p>
                    )}
                    {isOutOfDeliveryRange && activeDistanceKm !== null && (
                      <p role="alert" className="rounded-xl border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
                        This address is {Math.round(activeDistanceKm).toLocaleString()} km from {cartShop?.name ?? "the shop"} (outside the 50 km delivery area). Select a nearby address or update your delivery location on the home page.
                      </p>
                    )}
                  </Card>

                  <Card variant="muted" className="space-y-3">
                    <h2 className="font-display font-bold text-ink">Payment</h2>
                    <label className="flex items-center gap-2 text-sm text-ink">
                      <input type="radio" name="payment-method" checked={paymentMethod === "cash_on_delivery"} onChange={() => setPaymentMethod("cash_on_delivery")} className="accent-primary" />
                      Cash on Delivery
                    </label>
                    {onlinePaymentEnabled && (
                      <label className="flex items-center gap-2 text-sm text-ink">
                        <input type="radio" name="payment-method" checked={paymentMethod === "card"} onChange={() => setPaymentMethod("card")} className="accent-primary" />
                        Pay online with Stripe
                      </label>
                    )}
                    {!onlinePaymentEnabled && (
                      <p className="text-xs text-ink-subtle">{paymentMethodsError || "Online payment is unavailable until Stripe is configured for BDT on the backend."}</p>
                    )}
                  </Card>
                </div>

                <Card variant="elevated" className="h-fit space-y-4 lg:sticky lg:top-24">
                  <h2 className="font-display text-lg font-bold text-ink">Order summary</h2>
                  <div className="space-y-3 border-b border-border/70 pb-4 text-sm">
                    <div className="flex justify-between gap-3 text-ink-muted"><span>Subtotal</span><span>{formatCurrency(subtotalCents)}</span></div>
                    {discountCents > 0 && <div className="flex justify-between gap-3 text-success"><span>Discount</span><span>−{formatCurrency(discountCents)}</span></div>}
                    <div className="flex justify-between gap-3 text-ink-muted">
                      <span>Estimated delivery{activeDistanceKm !== null && !isOutOfDeliveryRange ? ` (${activeDistanceKm.toFixed(1)} km)` : ""}</span>
                      <span>{estimatedDeliveryFeeCents !== null ? formatCurrency(estimatedDeliveryFeeCents) : "Confirmed by server"}</span>
                    </div>
                    <div className="flex justify-between gap-3 font-bold text-ink">
                      <span>{estimatedDeliveryFeeCents !== null ? "Estimated total" : "Items total"}</span>
                      <span>{formatCurrency(totalCents + (estimatedDeliveryFeeCents ?? 0))}</span>
                    </div>
                  </div>
                  {error && <p role="alert" className="text-sm text-danger">{error}</p>}
                  <Button type="submit" fullWidth size="lg" disabled={isSubmitting || isOutOfDeliveryRange || (!selectedAddress?.location && !newAddress && addresses.length > 0)}>
                    {isSubmitting ? "Placing order..." : "Place order"}
                  </Button>
                  <p className="text-xs leading-relaxed text-ink-subtle">
                    The server validates current prices, stock, shop ownership, minimum order and delivery fee.
                  </p>
                </Card>
              </form>
            )}
          </Container>
        </Section>
      </main>
      <SiteFooter />
    </div>
  );
}
