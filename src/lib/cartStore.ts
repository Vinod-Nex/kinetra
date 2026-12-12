import { useSyncExternalStore } from 'react';
import {
  KINETRA_KIT,
  SHOP_CONFIG,
  type KitSize,
  type KitSport,
  type SubscriptionPlan,
} from '../data/products';

const STORAGE_KEY = 'kinetra_cart_v1';

export interface CartItemOptions {
  sport: KitSport;
  size: KitSize;
  colour: 'Standard' | 'Custom colour';
  clubLogoEnabled: boolean;
  clubLogoFilename: string | null;
  aiPlusPlan: SubscriptionPlan | null;
}

export interface CartItem {
  lineKey: string;
  productId: string;
  name: string;
  unitPriceCents: number;
  quantity: number;
  vatIncluded: true;
  options: CartItemOptions;
}

export interface CartState {
  items: CartItem[];
  isDrawerOpen: boolean;
}

const EMPTY_CART_STATE: CartState = {
  items: [],
  isDrawerOpen: false,
};

let initialized = false;
let currentState: CartState = EMPTY_CART_STATE;
const listeners = new Set<() => void>();

export function formatEur(cents: number): string {
  if (cents % 100 === 0) {
    return `EUR ${Math.round(cents / 100).toLocaleString('en-IE')}`;
  }
  return `EUR ${(cents / 100).toLocaleString('en-IE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function buildLineKey(productId: string, options: CartItemOptions): string {
  return [
    productId,
    options.sport,
    options.size,
    options.colour,
    options.clubLogoEnabled ? `logo:${options.clubLogoFilename ?? 'pending'}` : 'no-logo',
    options.aiPlusPlan ?? 'no-sub',
  ].join('|');
}

function readFromStorage(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as CartItem).lineKey === 'string' &&
        typeof (item as CartItem).productId === 'string' &&
        typeof (item as CartItem).quantity === 'number' &&
        (item as CartItem).quantity > 0,
    );
  } catch {
    return [];
  }
}

function writeToStorage(items: CartItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage quota exceeded or blocked in private browsing; keep in-memory state.
  }
}

function emitChange(): void {
  for (const listener of listeners) {
    listener();
  }
}

function ensureInitialized(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  currentState = {
    items: readFromStorage(),
    isDrawerOpen: false,
  };
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
      currentState = {
        ...currentState,
        items: readFromStorage(),
      };
      emitChange();
    }
  });
}

function subscribe(listener: () => void): () => void {
  ensureInitialized();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): CartState {
  ensureInitialized();
  return currentState;
}

function getServerSnapshot(): CartState {
  return EMPTY_CART_STATE;
}

export function useCart(): CartState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function addToCart(options: CartItemOptions, quantity: number): void {
  ensureInitialized();
  const clampedQty = Math.max(KINETRA_KIT.minQty, Math.min(KINETRA_KIT.maxQty, quantity));
  const sanitizedOptions: CartItemOptions = {
    ...options,
    clubLogoFilename: options.clubLogoEnabled ? options.clubLogoFilename : null,
    aiPlusPlan: SHOP_CONFIG.subscriptionEnabled ? options.aiPlusPlan : null,
  };
  const lineKey = buildLineKey(KINETRA_KIT.id, sanitizedOptions);
  const existingIndex = currentState.items.findIndex((item) => item.lineKey === lineKey);

  let nextItems: CartItem[];
  if (existingIndex >= 0) {
    nextItems = currentState.items.map((item, idx) =>
      idx === existingIndex
        ? { ...item, quantity: Math.min(KINETRA_KIT.maxQty, item.quantity + clampedQty) }
        : item,
    );
  } else {
    nextItems = [
      ...currentState.items,
      {
        lineKey,
        productId: KINETRA_KIT.id,
        name: KINETRA_KIT.name,
        unitPriceCents: KINETRA_KIT.priceCents,
        quantity: clampedQty,
        vatIncluded: true,
        options: sanitizedOptions,
      },
    ];
  }

  writeToStorage(nextItems);
  currentState = {
    items: nextItems,
    isDrawerOpen: true,
  };
  emitChange();
}

export function updateCartQuantity(lineKey: string, nextQuantity: number): void {
  ensureInitialized();
  const nextItems =
    nextQuantity <= 0
      ? currentState.items.filter((item) => item.lineKey !== lineKey)
      : currentState.items.map((item) =>
          item.lineKey === lineKey
            ? { ...item, quantity: Math.max(KINETRA_KIT.minQty, Math.min(KINETRA_KIT.maxQty, nextQuantity)) }
            : item,
        );

  writeToStorage(nextItems);
  currentState = {
    ...currentState,
    items: nextItems,
  };
  emitChange();
}

export function removeFromCart(lineKey: string): void {
  ensureInitialized();
  const nextItems = currentState.items.filter((item) => item.lineKey !== lineKey);
  writeToStorage(nextItems);
  currentState = {
    ...currentState,
    items: nextItems,
  };
  emitChange();
}

export function clearCart(): void {
  ensureInitialized();
  writeToStorage([]);
  currentState = {
    ...currentState,
    items: [],
  };
  emitChange();
}

export function setCartDrawerOpen(isOpen: boolean): void {
  ensureInitialized();
  if (currentState.isDrawerOpen === isOpen) return;
  currentState = {
    ...currentState,
    isDrawerOpen: isOpen,
  };
  emitChange();
}

export interface CartTotals {
  totalItems: number;
  hardwareSubtotalCents: number;
  subscriptionMonthlyCents: number;
  subscriptionYearlyCents: number;
}

export function computeCartTotals(items: readonly CartItem[]): CartTotals {
  let totalItems = 0;
  let hardwareSubtotalCents = 0;
  let subscriptionMonthlyCents = 0;
  let subscriptionYearlyCents = 0;

  for (const item of items) {
    totalItems += item.quantity;
    hardwareSubtotalCents += item.unitPriceCents * item.quantity;
    if (SHOP_CONFIG.subscriptionEnabled) {
      if (item.options.aiPlusPlan === 'monthly') {
        subscriptionMonthlyCents += SHOP_CONFIG.subscription.monthly * item.quantity;
      } else if (item.options.aiPlusPlan === 'yearly') {
        subscriptionYearlyCents += SHOP_CONFIG.subscription.yearly * item.quantity;
      }
    }
  }

  return {
    totalItems,
    hardwareSubtotalCents,
    subscriptionMonthlyCents,
    subscriptionYearlyCents,
  };
}
