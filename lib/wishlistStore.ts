import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface WishlistItem {
  id: string;
  slug: string;
  title: string;
  price: number;
  originalPrice?: number;
  image: string;
  images: string[];
  sizes: string[];
  colors?: string[];
  badge?: string;
  shortDesc?: string;
  description?: string;
  categorySlug?: string;
  categoryName?: string;
}

interface WishlistStore {
  items: WishlistItem[];
  syncedUserId: string | null;
  addItem: (item: WishlistItem) => void;
  removeItem: (id: string) => void;
  toggleItem: (item: WishlistItem) => void;
  isInWishlist: (id: string) => boolean;
  clearWishlist: () => void;
  getWishlistCount: () => number;
  syncWithServer: (userId: string) => Promise<void>;
  resetSync: () => void;
}

function syncWishlistMutation(
  syncedUserId: string | null,
  payload: { action: "add" | "remove" | "toggle"; productId: string } | { clear: true }
) {
  if (!syncedUserId) return;
  if ("clear" in payload) {
    fetch("/api/wishlist?clear=true", { method: "DELETE" }).catch(() => {});
    return;
  }
  fetch("/api/wishlist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => {});
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],
      syncedUserId: null,

      addItem: (item) => {
        const current = get().items;
        if (!current.some((i) => i.id === item.id || i.slug === item.slug)) {
          set({ items: [item, ...current] });
          syncWishlistMutation(get().syncedUserId, { action: "add", productId: item.id });
        }
      },

      removeItem: (id) => {
        const target = get().items.find((i) => i.id === id || i.slug === id);
        set({
          items: get().items.filter((i) => i.id !== id && i.slug !== id),
        });
        if (target) {
          syncWishlistMutation(get().syncedUserId, { action: "remove", productId: target.id });
        }
      },

      toggleItem: (item) => {
        const current = get().items;
        const exists = current.some((i) => i.id === item.id || i.slug === item.slug);
        if (exists) {
          set({
            items: current.filter((i) => i.id !== item.id && i.slug !== item.slug),
          });
        } else {
          set({ items: [item, ...current] });
        }
        syncWishlistMutation(get().syncedUserId, { action: "toggle", productId: item.id });
      },

      isInWishlist: (id) => {
        return get().items.some((i) => i.id === id || i.slug === id);
      },

      clearWishlist: () => {
        set({ items: [] });
        syncWishlistMutation(get().syncedUserId, { clear: true });
      },

      getWishlistCount: () => {
        return get().items.length;
      },

      syncWithServer: async (userId: string) => {
        if (!userId || get().syncedUserId === userId) return;
        try {
          const guestIds = get().items.map((i) => i.id);
          const res = await fetch("/api/wishlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "sync", productIds: guestIds }),
          });
          if (!res.ok) return;
          const data = await res.json();
          if (data?.success && Array.isArray(data.items)) {
            set({ items: data.items, syncedUserId: userId });
          }
        } catch {
          // Keep localStorage state on transient network error
        }
      },

      resetSync: () => {
        set({ syncedUserId: null });
      },
    }),
    {
      name: "alsh_royal_wishlist",
      partialize: (state) => ({ items: state.items }),
    }
  )
);
