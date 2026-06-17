/*
  ============================================================
  FICHIER : components/Toast.js
  À QUOI ÇA SERT ?

  Affiche une petite notification (toast) en bas de l'écran
  pour confirmer qu'une action a bien été effectuée.

  TYPES DISPONIBLES :
    "success" → fond vert   (action réussie)
    "error"   → fond rouge  (erreur)
    "info"    → fond bleu   (information)
    "warning" → fond orange (avertissement)

  COMMENT L'UTILISER DANS UNE PAGE ?

    import Toast, { useToast } from "@/components/Toast";

    export default function MaPage() {
      const { toast, showToast } = useToast();

      function handleAction() {
        // ... faire quelque chose ...
        showToast("Enregistré avec succès !", "success");
      }

      return (
        <div>
          <button onClick={handleAction}>Valider</button>
          <Toast toast={toast} />
        </div>
      );
    }

  PARAMÈTRES DE showToast :
    showToast(message, type, duree)
      - message : le texte à afficher
      - type    : "success" | "error" | "info" | "warning"
      - duree   : durée en ms avant disparition (défaut: 3000)
  ============================================================
*/

"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { CheckCircle, XCircle, Info, AlertTriangle, X } from "lucide-react";

// Styles par type de toast
const STYLES = {
  success: {
    bg:     "#1b8a5a",
    border: "#16a06a",
    icon:   CheckCircle,
    label:  "Succès",
  },
  error: {
    bg:     "#ba1a1a",
    border: "#d32f2f",
    icon:   XCircle,
    label:  "Erreur",
  },
  info: {
    bg:     "#1a5fb4",
    border: "#1976d2",
    icon:   Info,
    label:  "Info",
  },
  warning: {
    bg:     "#b8860b",
    border: "#f59e0b",
    icon:   AlertTriangle,
    label:  "Attention",
  },
};

// ── HOOK useToast ────────────────────────────────────────────
// Retourne { toast, showToast }
// toast     = objet { message, type, visible }
// showToast = fonction pour déclencher le toast
export function useToast() {
  const [toast, setToast]   = useState({ message: "", type: "success", visible: false });
  const timerRef            = useRef(null);

  const showToast = useCallback((message, type = "success", duree = 3000) => {
    // Annuler le timer précédent si on enchaine deux toasts
    if (timerRef.current) clearTimeout(timerRef.current);

    setToast({ message, type, visible: true });

    timerRef.current = setTimeout(() => {
      setToast(prev => ({ ...prev, visible: false }));
    }, duree);
  }, []);

  // Nettoyage au démontage du composant
  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  return { toast, showToast };
}

// ── COMPOSANT TOAST ──────────────────────────────────────────
export default function Toast({ toast }) {
  if (!toast) return null;

  const style  = STYLES[toast.type] || STYLES.success;
  const Icon   = style.icon;

  return (
    <div
      role="alert"
      aria-live="polite"
      style={{
        position:     "fixed",
        bottom:       "90px",           // au-dessus du bottom nav mobile
        left:         "50%",
        transform:    toast.visible
          ? "translateX(-50%) translateY(0)"
          : "translateX(-50%) translateY(120px)",
        opacity:      toast.visible ? 1 : 0,
        transition:   "transform 0.35s cubic-bezier(0.34,1.56,0.64,1), opacity 0.3s ease",
        zIndex:       9000,
        maxWidth:     "calc(100vw - 32px)",
        width:        "max-content",
        pointerEvents: toast.visible ? "auto" : "none",
      }}
    >
      <div
        style={{
          display:       "flex",
          alignItems:    "center",
          gap:           "10px",
          padding:       "14px 18px",
          borderRadius:  "16px",
          background:    style.bg,
          border:        `1px solid ${style.border}`,
          boxShadow:     "0 8px 32px rgba(0,0,0,0.28)",
          color:         "#ffffff",
          fontFamily:    "Inter, Arial, sans-serif",
          fontSize:      "14px",
          fontWeight:    "600",
          lineHeight:    "1.4",
          whiteSpace:    "nowrap",
        }}
      >
        <Icon size={20} style={{ flexShrink: 0 }} />
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
