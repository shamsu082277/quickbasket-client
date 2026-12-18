"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Badge, Button, Card } from "@/components";
import { MOCK_VENDORS } from "@/data";
import type { CartItem, Product } from "@/types";

export interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  addProduct: (product: Product) => void;
  changeQuantity: (product: Product, delta: number) => void;
  removeProduct: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [pendingProduct, setPendingProduct] = useState<Product | null>(null);

  const addProduct = useCallback(
    (product: Product) => {
      if (!product.inStock) return;

      const currentShopId = items[0]?.vendorId;
      if (currentShopId && currentShopId !== product.vendorId) {
        setPendingProduct(product);
        return;
      }

      setItems((current) => {
        const existing = current.find((item) => item.productId === product.id);
        const maxQuantity = product.stockCount ?? Number.POSITIVE_INFINITY;
        const nextQuantity = Math.min(
          (existing?.quantity ?? 0) + 1,
          maxQuantity,
        );
        const nextItem: CartItem = {
          productId: product.id,
          vendorId: product.vendorId,
          name: product.name,
          unitLabel: product.unitLabel,
          unitPriceCents: product.priceCents,
          quantity: nextQuantity,
        };

        return existing
          ? current.map((item) =>
              item.productId === product.id ? nextItem : item,
            )
          : [...current, nextItem];
      });
    },
    [items],
  );

  const changeQuantity = useCallback(
    (product: Product, delta: number) => {
      if (delta > 0) {
        addProduct(product);
        return;
      }

      setItems((current) =>
        current
          .map((item) =>
            item.productId === product.id
              ? { ...item, quantity: Math.max(0, item.quantity + delta) }
              : item,
          )
          .filter((item) => item.quantity > 0),
      );
    },
    [addProduct],
  );

  const removeProduct = useCallback(
    (productId: string) => {
      setItems((current) =>
        current.filter((item) => item.productId !== productId),
      );
    },
    [setItems],
  );

  const clearCart = useCallback(() => {
    setItems([]);
    setPendingProduct(null);
  }, []);

  const addPendingProductFromNewShop = useCallback(() => {
    if (!pendingProduct?.inStock) {
      setPendingProduct(null);
      return;
    }

    setItems([
      {
        productId: pendingProduct.id,
        vendorId: pendingProduct.vendorId,
        name: pendingProduct.name,
        unitLabel: pendingProduct.unitLabel,
        unitPriceCents: pendingProduct.priceCents,
        quantity: 1,
      },
    ]);
    setPendingProduct(null);
  }, [pendingProduct]);

  const itemCount = useMemo(
    () => items.reduce((total, item) => total + item.quantity, 0),
    [items],
  );

  const value = useMemo(
    () => ({
      items,
      itemCount,
      addProduct,
      changeQuantity,
      removeProduct,
      clearCart,
    }),
    [
      items,
      itemCount,
      addProduct,
      changeQuantity,
      removeProduct,
      clearCart,
    ],
  );

  const currentVendor = items[0]
    ? MOCK_VENDORS.find((vendor) => vendor.id === items[0].vendorId)
    : undefined;
  const pendingVendor = pendingProduct
    ? MOCK_VENDORS.find((vendor) => vendor.id === pendingProduct.vendorId)
    : undefined;

  return (
    <CartContext.Provider value={value}>
      {children}
      {pendingProduct && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/45 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setPendingProduct(null);
            }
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
                Your cart has items from {currentVendor?.name ?? "another shop"}.
                QuickBasket orders can include products from only one shop at a
                time. Keep your cart or clear it and add {pendingProduct.name}{" "}
                from {pendingVendor?.name ?? "the new shop"}.
              </p>
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                variant="outline"
                onClick={() => setPendingProduct(null)}
              >
                Keep current cart
              </Button>
              <Button variant="primary" onClick={addPendingProductFromNewShop}>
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
