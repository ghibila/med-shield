"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { SessionUser } from "@/types/auth";
import type { BuyerMode, CartItem } from "@/types/catalog";

interface StoreContextValue {
  currentUser: SessionUser | null;
  setCurrentUser: (user: SessionUser | null) => void;
  logout: () => Promise<void>;
  buyerMode: BuyerMode;
  setBuyerMode: (mode: BuyerMode) => void;
  cartItems: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (productId: string, quantity?: number, subscribeReorder?: boolean) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  toggleSubscribeReorder: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  totalCartUnits: number;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const STORAGE_KEY = "medshield_india_cart_v1";
const MODE_STORAGE_KEY = "medshield_india_buyer_mode_v1";

export function StoreProvider({
  children,
  initialUser = null,
}: {
  children: React.ReactNode;
  initialUser?: SessionUser | null;
}) {
  const [currentUser, setCurrentUserState] = useState<SessionUser | null>(initialUser);
  const [buyerMode, setBuyerModeState] = useState<BuyerMode>(
    initialUser?.role === "B2B_ENTERPRISE" ? "B2B" : "B2C"
  );
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(STORAGE_KEY);
      if (savedCart) {
        setCartItems(JSON.parse(savedCart) as CartItem[]);
      }
      const savedMode = localStorage.getItem(MODE_STORAGE_KEY);
      if (savedMode === "B2C" || savedMode === "B2B") {
        setBuyerModeState(savedMode);
      }
    } catch {
      // Ignore storage errors in restricted contexts
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore
    }
  }, [cartItems, hydrated]);

  const setBuyerMode = (mode: BuyerMode) => {
    setBuyerModeState(mode);
    try {
      localStorage.setItem(MODE_STORAGE_KEY, mode);
    } catch {
      // Ignore
    }
  };

  const setCurrentUser = (user: SessionUser | null) => {
    setCurrentUserState(user);
    if (user?.role === "B2B_ENTERPRISE") {
      setBuyerMode("B2B");
    } else if (user?.role === "B2C_RETAIL") {
      setBuyerMode("B2C");
    }
  };

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setCurrentUserState(null);
    }
  };

  const addToCart = (productId: string, quantity = 1, subscribeReorder = false) => {
    setCartItems((prev) => {
      const idx = prev.findIndex((i) => i.productId === productId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: next[idx].quantity + quantity,
          subscribeReorder: next[idx].subscribeReorder || subscribeReorder,
        };
        return next;
      }
      return [...prev, { productId, quantity, subscribeReorder }];
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, quantity } : item))
    );
  };

  const toggleSubscribeReorder = (productId: string) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, subscribeReorder: !item.subscribeReorder }
          : item
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.productId !== productId));
  };

  const clearCart = () => setCartItems([]);

  const totalCartUnits = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  return (
    <StoreContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        logout,
        buyerMode,
        setBuyerMode,
        cartItems,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        toggleSubscribeReorder,
        removeFromCart,
        clearCart,
        totalCartUnits,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
