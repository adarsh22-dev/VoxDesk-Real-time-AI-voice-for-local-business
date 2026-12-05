"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Menu } from "lucide-react";
import { useBusinessStore } from "@/store/business";
import { createClient } from "@/lib/supabase/client";
import { getInitials } from "@/lib/utils";
import { toast } from "@/components/ui/Toast";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export interface NavbarProps {
  onMenu: () => void;
}

export function Navbar({ onMenu }: NavbarProps) {
  const router = useRouter();
  const business = useBusinessStore((s) => s.business);
  const clear = useBusinessStore((s) => s.clear);
  const [email, setEmail] = useState<string>("");

  useEffect(() => {
    const supabase = createClient();
    void supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? "");
    });
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    clear();
    toast.info("Signed out");
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border)] bg-[var(--bg-surface)] px-4 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenu}
          className="rounded-md p-1.5 text-slate-400 hover:bg-white/5 hover:text-slate-200 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <p className="text-[13px] font-semibold text-slate-100">
            {business?.name ?? "Your business"}
          </p>
          <p className="text-[10px] text-slate-500">
            {business ? "AI receptionist dashboard" : "Loading workspace…"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-[12px] font-medium text-slate-300">
            {email || "—"}
          </p>
          <p className="text-[10px] text-slate-500">Administrator</p>
        </div>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500/15 text-[11px] font-semibold text-brand-600 dark:text-brand-400">
          {getInitials(business?.name ?? email)}
        </div>
        <ThemeToggle />
        <button
          type="button"
          onClick={handleSignOut}
          className="rounded-md p-2 text-slate-500 transition-colors hover:bg-white/5 hover:text-red-500"
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
