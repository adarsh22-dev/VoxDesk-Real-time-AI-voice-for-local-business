import Link from "next/link";
import { Mic } from "lucide-react";
import { APP_NAME } from "@/constants";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="gradient-mesh flex min-h-screen flex-col">
      <header className="flex items-center justify-between px-6 py-5">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg gradient-green text-[#ffffff]">
            <Mic className="h-4 w-4" />
          </span>
          <span className="font-display text-[15px] font-bold tracking-tight text-slate-100">
            {APP_NAME}
          </span>
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 pb-16">
        <div className="w-full max-w-md">
          <div className="card-raised p-7">{children}</div>
          <p className="mt-4 text-center text-[11px] text-slate-500">
            Secure authentication powered by Supabase
          </p>
        </div>
      </main>
    </div>
  );
}
