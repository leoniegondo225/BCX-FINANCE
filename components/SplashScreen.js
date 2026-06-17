/*
  ============================================================
  FICHIER : components/SplashScreen.js
  À QUOI ÇA SERT ?

  Écran de démarrage qui s'affiche à chaque chargement
  de page avec le logo BCX Finance animé.

  ANIMATION :
  Le logo part de 30% de sa taille et complètement
  transparent, puis "vient vers toi" en grandissant et
  en apparaissant (effet "zoom vers l'avant").
  Toute l'animation dure 1,2 secondes, puis l'écran
  disparaît en fondu.

  COMMENT ÇA MARCHE ?
  - Au montage du composant → l'écran de splash s'affiche
  - Après 1,8s → le splash disparaît doucement
  - Le composant se "retire" du DOM complètement après 2,1s
  ============================================================
*/

"use client";

import { useEffect, useState } from "react";

export default function SplashScreen() {
  const [visible, setVisible]   = useState(true);  // splash affiché ?
  const [fadeOut, setFadeOut]   = useState(false);  // en train de disparaître ?

  useEffect(() => {
    // Après 1,6s → démarrer le fondu de sortie
    const t1 = setTimeout(() => setFadeOut(true), 1600);
    // Après 2,1s → retirer complètement du DOM
    const t2 = setTimeout(() => setVisible(false), 2200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  if (!visible) return null;

  return (
    <div
      style={{
        position:        "fixed",
        inset:           0,
        zIndex:          9999,
        display:         "flex",
        flexDirection:   "column",
        alignItems:      "center",
        justifyContent:  "center",
        background:      "#0d1b2a",
        transition:      "opacity 0.5s ease",
        opacity:         fadeOut ? 0 : 1,
        pointerEvents:   fadeOut ? "none" : "auto",
      }}
    >
      {/* Logo animé */}
      <div style={{ animation: "splashZoom 1.0s cubic-bezier(0.22, 1, 0.36, 1) both" }}>
        {/* Carré logo SVG inline */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 200 200"
          width="120"
          height="120"
        >
          {/* Fond bleu nuit arrondi */}
          <rect width="200" height="200" rx="44" fill="#1c3148"/>
          {/* Barre dorée haute */}
          <rect x="35" y="42" width="130" height="13" rx="6.5" fill="#d4af37"/>
          {/* Lettre B */}
          <text
            x="100"
            y="152"
            textAnchor="middle"
            fontFamily="Arial Black, Arial"
            fontWeight="900"
            fontSize="96"
            fill="#d4af37"
          >
            B
          </text>
          {/* Barre dorée basse */}
          <rect x="35" y="162" width="130" height="13" rx="6.5" fill="#d4af37"/>
        </svg>
      </div>

      {/* Nom de l'app — apparaît légèrement décalé */}
      <div style={{ animation: "splashText 1.0s 0.25s cubic-bezier(0.22, 1, 0.36, 1) both" }}>
        <p style={{
          fontFamily:    "'Arial Black', Arial, sans-serif",
          fontSize:      "28px",
          fontWeight:    "900",
          color:         "#ffffff",
          margin:        "20px 0 4px",
          letterSpacing: "1px",
          textAlign:     "center",
        }}>
          BCX <span style={{ color: "#d4af37" }}>Finance</span>
        </p>
        <p style={{
          fontFamily:  "Arial, sans-serif",
          fontSize:    "12px",
          color:       "rgba(255,255,255,0.45)",
          textAlign:   "center",
          letterSpacing: "3px",
          textTransform: "uppercase",
          margin:      0,
        }}>
          Portail Marchand
        </p>
      </div>

      {/* Barre de chargement dorée */}
      <div style={{
        marginTop:     "48px",
        width:         "120px",
        height:        "3px",
        background:    "rgba(255,255,255,0.1)",
        borderRadius:  "2px",
        overflow:      "hidden",
      }}>
        <div style={{
          height:      "100%",
          background:  "#d4af37",
          borderRadius: "2px",
          animation:   "splashBar 1.4s ease-out both",
        }}/>
      </div>

      {/* Keyframes CSS injectés directement */}
      <style>{`
        @keyframes splashZoom {
          from {
            opacity: 0;
            transform: scale(0.3) translateY(20px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        @keyframes splashText {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes splashBar {
          from { width: 0%; }
          to   { width: 100%; }
        }
      `}</style>
    </div>
  );
}
