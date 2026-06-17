"use client";
import { CloudOff } from "lucide-react";
import { useOnlineStatus } from "@/lib/useOnlineStatus";

export default function OfflineBadge() {
  const isOnline = useOnlineStatus();
  // Ne rien rendre tant qu'on n'est pas monté (évite l'hydratation mismatch)
  if (isOnline) return null;
  return (
    <div className="pulse-soft flex items-center gap-1.5 rounded-[var(--radius-pill)] bg-[var(--color-surface-soft)] px-3 py-1 text-xs font-medium text-[var(--color-on-surface-soft)]">
      <CloudOff size={14}/>
      <span>Hors ligne</span>
    </div>
  );
}
