"use client";

import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Badge, Button, Card } from "@/components";
import { useAuth } from "@/features/auth/context/auth-provider";
import { ROUTES } from "@/constants";
import { cartApi, type ApiCart } from "@/services";
import { useToast } from "@/features/notifications";
import type { CartItem, Product } from "@/types";

export interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  shopId: string | null;
  shopName: string | null;
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
  addProduct: (product: Product) => Promise<void>;
  changeQuantity: (product: Product, delta: number) => Promise<void>;
  changeItemQuantity: (productId: string, delta: number) => Promise<void>;
  removeProduct: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

function mapCart(cart: ApiCart): CartItem[] {
  return cart.items.map((item) => ({
    productId: item.productId,
    vendorId: cart.shop?.id ?? "",
    vendorName: cart.shop?.name,
    name: item.name,
    unitLabel: item.unit,
    unitPriceCents: Math.round(item.unitPrice * 100),
    regularUnitPriceCents: Math.round(item.regularUnitPrice * 100),
    discountCents: Math.round(item.discount * 100),
    quantity: item.quantity,
    stockCount: item.stockQuantity,
    available: item.available,
    ...(item.image ? { imageUrl: item.image } : {}),
  }));
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const notifications = useToast();
  const [loginReturnTo, setLoginReturnTo] = useState<string>(ROUTES.home);
  const signInHref = `${ROUTES.login}?next=${encodeURIComponent(loginReturnTo)}`;
  const [items, setItems] = useState<CartItem[]>([]);
  const [shopId, setShopId] = useState<string | null>(null);
  const [shopName, setShopName] = useState<string | null>(null);
  const [subtotalCents, setSubtotalCents] = useState(0);
  const [discountCents, setDiscountCents] = useState(0);
  const [totalCents, setTotalCents] = useState(0);
  const [pendingProduct, setPendingProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const applyCart = useCallback((cart: ApiCart) => {
    setItems(mapCart(cart));
    setShopId(cart.shop?.id ?? null);
    setShopName(cart.shop?.name ?? null);
    setSubtotalCents(Math.round(cart.subtotal * 100));
    setDiscountCents(Math.round(cart.discount * 100));
    setTotalCents(Math.round(cart.total * 100));
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== "customer") {
      setItems([]);
      setShopId(null);
      setShopName(null);
      setSubtotalCents(0);
      setDiscountCents(0);
      setTotalCents(0);
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);
    cartApi
      .get()
      .then((cart) => {
        if (active) applyCart(cart);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Cart could not be loaded.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, user, applyCart]);

  const addProduct = useCallback(
    async (product: Product) => {
      if (!product.inStock) return;
      if (!user || user.role !== "customer") {
        if (typeof window !== "undefined") {
          setLoginReturnTo(`${window.location.pathname}${window.location.search}`);
        }
        setError("Sign in with a customer account to add products to your saved cart.");
        return;
      }
      if (shopId && shopId !== product.vendorId) {
        setPendingProduct(product);
        return;
      }

      try {
        applyCart(await cartApi.add(product.id));
        setError(null);
        notifications.success(`${product.name} added to your cart.`);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Product could not be added.");
      }
    },
    [applyCart, notifications, shopId, user],
  );

  const changeItemQuantity = useCallback(
    async (productId: string, delta: number) => {
      if (delta === 0) return;
      const currentItem = items.find((item) => item.productId === productId);
      if (!currentItem) return;
      const nextQuantity = currentItem.quantity + delta;

      try {
        if (nextQuantity <= 0) {
          applyCart(await cartApi.remove(productId));
        } else {
          applyCart(await cartApi.update(productId, nextQuantity));
        }
        setError(null);
        notifications.success(nextQuantity <= 0 ? "Item removed from your cart." : "Cart quantity updated.");
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Cart could not be updated.");
      }
    },
    [applyCart, items, notifications],
  );

  const changeQuantity = useCallback(
    async (product: Product, delta: number) => {
      if (delta > 0) {
        await addProduct(product);
      } else {
        await changeItemQuantity(product.id, delta);
      }
    },
    [addProduct, changeItemQuantity],
  );

  const removeProduct = useCallback(
    async (productId: string) => {
      try {
        applyCart(await cartApi.remove(productId));
        setError(null);
        notifications.success("Item removed from your cart.");
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Cart item could not be removed.");
      }
    },
    [applyCart, notifications],
  );

  const clearCart = useCallback(async () => {
    if (!user || user.role !== "customer") {
      setItems([]);
      setShopId(null);
      setShopName(null);
      setSubtotalCents(0);
      setDiscountCents(0);
      setTotalCents(0);
      return;
    }
    try {
      applyCart(await cartApi.clear());
      setError(null);
      setPendingProduct(null);
      notifications.success("Cart cleared.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Cart could not be cleared.");
    }
  }, [applyCart, notifications, user]);

  const refreshCart = useCallback(async () => {
    if (!user || user.role !== "customer") return;
    applyCart(await cartApi.get());
  }, [applyCart, user]);

  const addPendingProductFromNewShop = useCallback(async () => {
    if (!pendingProduct) return;
    try {
      applyCart(await cartApi.clear());
      applyCart(await cartApi.add(pendingProduct.id));
      setPendingProduct(null);
      setError(null);
      notifications.success("Cart shop changed. The new shop is now active.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not switch shops.");
    }
  }, [applyCart, notifications, pendingProduct]);

  const clearError = useCallback(() => setError(null), []);
  const itemCount = useMemo(
    () => items.reduce((total, item) => total + item.quantity, 0),
    [items],
  );

  const value = useMemo(
    () => ({
      items,
      itemCount,
      shopId,
      shopName,
      subtotalCents,
      discountCents,
      totalCents,
      isLoading: authLoading || isLoading,
      error,
      clearError,
      addProduct,
      changeQuantity,
      changeItemQuantity,
      removeProduct,
      clearCart,
      refreshCart,
    }),
    [
      items,
      itemCount,
      shopId,
      shopName,
      subtotalCents,
      discountCents,
      totalCents,
      authLoading,
      isLoading,
      error,
      clearError,
      addProduct,
      changeQuantity,
      changeItemQuantity,
      removeProduct,
      clearCart,
      refreshCart,
    ],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      {error && (
        <div
          role="alert"
          className="fixed bottom-4 left-1/2 z-[80] flex w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 items-start gap-3 rounded-xl border border-danger/30 bg-surface px-4 py-3 text-sm text-danger shadow-elevated"
        >
          <p className="flex-1">{error}</p>
          <button type="button" aria-label="Dismiss cart error" onClick={clearError}>
            ×
          </button>
          {!user && (
            <Link href={signInHref} className="font-semibold underline">
              Sign in
            </Link>
          )}
        </div>
      )}
      {pendingProduct && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/45 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPendingProduct(null);
          }}
        >
          <Card
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-shop-conflict-title"
            className="w-full max-w-md space-y-4 shadow-elevated"
          >
            <div className="space-y-2">
              <Badge variant="warning">One shop per order</Badge>
              <h2
                id="cart-shop-conflict-title"
                className="font-display text-xl font-bold text-ink"
              >
                Switch shops?
              </h2>
              <p className="text-sm leading-relaxed text-ink-muted">
                Your cart has items from {shopName ?? "another shop"}. Orders
                can contain products from only one shop. Keep your cart or clear
                it and add {pendingProduct.name} from {pendingProduct.vendorName}.
              </p>
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={() => setPendingProduct(null)}>
                Keep current cart
              </Button>
              <Button variant="primary" onClick={() => void addPendingProductFromNewShop()}>
                Clear cart &amp; add item
              </Button>
            </div>
          </Card>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
