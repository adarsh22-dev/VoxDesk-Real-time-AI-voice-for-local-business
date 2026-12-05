import Link from "next/link";
import { Bot, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-page)] px-6 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-500">
        <Bot className="h-7 w-7" />
      </div>
      <p className="font-display text-5xl font-bold text-slate-100">404</p>
      <h1 className="mt-3 font-display text-xl font-semibold text-slate-200">
        Page not found
      </h1>
      <p className="mt-1 max-w-sm text-sm text-slate-500">
        The page you&apos;re looking for doesn&apos;t exist or has moved.
      </p>
      <Link href="/" className="btn-primary mt-6">
        <ArrowLeft className="h-4 w-4" />
        Back home
      </Link>
    </div>
  );
}
