/*
  ============================================================
  FICHIER : lib/useOnlineStatus.js
  À QUOI ÇA SERT ?

  Ce fichier fournit un "hook" React (une petite fonction
  réutilisable) qui dit si l'utilisateur a internet ou pas.

  POURQUOI C'EST IMPORTANT POUR BCX FINANCE ?
  Beaucoup de commerçants ont une connexion internet
  instable (coupures fréquentes, faible réseau...).
  On veut donc :
    1. Afficher un petit badge "Hors ligne" quand il n'y a
       pas de connexion, pour que l'utilisateur comprenne
       que ses données ne sont pas encore synchronisées.
    2. Continuer à faire fonctionner le site normalement
       grâce aux données sauvegardées localement
       (voir lib/localStore.js).

  COMMENT L'UTILISER DANS UNE PAGE ?

    import { useOnlineStatus } from "@/lib/useOnlineStatus";

    function MaPage() {
      const isOnline = useOnlineStatus();
      return <p>{isOnline ? "En ligne" : "Hors ligne"}</p>;
    }
  ============================================================
*/

"use client";

import { useEffect, useState } from "react";

export function useOnlineStatus() {
  // Par défaut on suppose qu'on est "en ligne" pour éviter
  // un affichage qui clignote au premier chargement.
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    // On vérifie l'état actuel dès que le composant s'affiche
    setIsOnline(navigator.onLine);

    // Fonctions appelées automatiquement par le navigateur
    // quand la connexion change.
    function handleOnline() {
      setIsOnline(true);
    }
    function handleOffline() {
      setIsOnline(false);
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Nettoyage : on retire les "écouteurs" quand on quitte la page
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return isOnline;
}
