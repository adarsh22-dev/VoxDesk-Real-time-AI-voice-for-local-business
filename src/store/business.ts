import { create } from "zustand";
import type { Business } from "@/types";
import { createClient } from "@/lib/supabase/client";

interface BusinessState {
  business: Business | null;
  loading: boolean;
  error: string | null;
  loaded: boolean;
  fetchBusiness: () => Promise<Business | null>;
  setBusiness: (business: Business | null) => void;
  clear: () => void;
}

export const useBusinessStore = create<BusinessState>((set) => ({
  business: null,
  loading: false,
  error: null,
  loaded: false,

  fetchBusiness: async () => {
    const supabase = createClient();
    set({ loading: true, error: null });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      set({ loading: false, loaded: true, business: null });
      return null;
    }

    const { data, error } = await supabase
      .from("businesses")
      .select("*")
      .eq("owner_id", user.id)
      .maybeSingle();

    if (error) {
      set({ loading: false, loaded: true, error: error.message });
      return null;
    }

    set({
      business: (data as Business) ?? null,
      loading: false,
      loaded: true,
      error: null,
    });
    return (data as Business) ?? null;
  },

  setBusiness: (business) => set({ business, loaded: true }),
  clear: () => set({ business: null, loaded: false, error: null }),
}));
