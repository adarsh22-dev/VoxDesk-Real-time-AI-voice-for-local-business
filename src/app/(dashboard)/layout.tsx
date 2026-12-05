"use client";

import { useState } from "react";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Navbar } from "@/components/dashboard/Navbar";
import { BusinessProvider } from "@/providers/BusinessProvider";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <BusinessProvider>
      <div className="min-h-screen bg-[var(--bg-page)]">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="lg:pl-60">
          <Navbar onMenu={() => setSidebarOpen(true)} />
          <main className="mx-auto max-w-6xl px-4 py-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>
    </BusinessProvider>
  );
}
