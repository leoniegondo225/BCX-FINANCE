"use client";
import { useEffect, useState } from "react";

export function useOnlineStatus() {
  // true par défaut — valeur stable identique côté serveur et client
  // au premier rendu, ce qui évite l'erreur d'hydratation
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    // Mise à jour réelle après le montage côté client
    setIsOnline(navigator.onLine);
    const on  = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener("online",  on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online",  on);
      window.removeEventListener("offline", off);
    };
  }, []);

  return isOnline;
}
