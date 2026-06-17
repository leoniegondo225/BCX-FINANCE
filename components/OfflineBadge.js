/*
  ============================================================
  FICHIER : components/OfflineBadge.js
  À QUOI ÇA SERT ?

  Affiche un petit badge en haut de page :
  - "Hors ligne" (avec une icône) si l'utilisateur n'a pas
    de connexion internet
  - rien du tout si la connexion est active (pour ne pas
    surcharger l'écran inutilement)

  Ce composant utilise le hook useOnlineStatus()
  défini dans lib/useOnlineStatus.js.
  ============================================================
*/

"use client";

import { CloudOff } from "lucide-react";
import { useOnlineStatus } from "@/lib/useOnlineStatus";

export default function OfflineBadge() {
  const isOnline = useOnlineStatus();

  // Si l'utilisateur est en ligne, on n'affiche rien.
  if (isOnline) return null;

  return (
    <div className="pulse-soft flex items-center gap-1.5 rounded-[var(--radius-pill)] bg-[var(--color-surface-soft)] px-3 py-1 text-xs font-medium text-[var(--color-on-surface-soft)]">
      <CloudOff size={14} />
      <span>Hors ligne</span>
    </div>
  );
}
