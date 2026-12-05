"use client";

import { useEffect } from "react";
import { useBusinessStore } from "@/store/business";

export function BusinessProvider({ children }: { children: React.ReactNode }) {
  const loaded = useBusinessStore((s) => s.loaded);
  const fetchBusiness = useBusinessStore((s) => s.fetchBusiness);

  useEffect(() => {
    if (!loaded) {
      void fetchBusiness();
    }
  }, [loaded, fetchBusiness]);

  return <>{children}</>;
}
