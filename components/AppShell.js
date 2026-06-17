"use client";

import { Landmark } from "lucide-react";
import { useEffect, useState } from "react";
import Avatar from "@/components/Avatar";
import OfflineBadge from "@/components/OfflineBadge";
import { BottomNav, SideNav } from "@/components/Navigation";
import { getMerchantInfo } from "@/lib/localStore";
import { merchant as mockMerchant } from "@/lib/mock-data";

export default function AppShell({ title, children }) {
  const [initiales, setInitiales] = useState(mockMerchant.initials);

  useEffect(() => {
    const info = getMerchantInfo();
    if (info?.initials) setInitiales(info.initials);
  }, []);

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <SideNav />

      <div className="md:ml-64">
        {/* Header */}
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-[var(--color-surface-strong)] bg-[var(--color-surface)]/80 px-4 backdrop-blur-md md:px-8">
          {/* Logo mobile */}
          <div className="flex items-center gap-2 md:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary)] text-[var(--color-secondary-light)]">
              <Landmark size={18} />
            </div>
            <span className="font-display text-lg font-bold text-[var(--color-primary)]">
              BCX Finance
            </span>
          </div>

          {/* Titre desktop */}
          <h1 className="hidden font-display text-xl font-bold text-[var(--color-primary)] md:block">
            {title}
          </h1>

          <div className="flex items-center gap-3">
            <OfflineBadge />
            <Avatar initials={initiales} size={36} />
          </div>
        </header>

        {/* Contenu */}
        <main className="mx-auto max-w-5xl px-4 pb-32 pt-4 md:px-8 md:pb-12 md:pt-8">
          <h1 className="mb-4 font-display text-2xl font-bold text-[var(--color-primary)] md:hidden">
            {title}
          </h1>
          {children}
        </main>
      </div>

      <BottomNav />
    </div>
  );
}
