"use client";
// Ce composant est chargé avec ssr:false dans layout.js
// Il ne s'exécute JAMAIS côté serveur — zéro risque d'hydratation

import { useEffect, useState } from "react";

export default function SplashScreen() {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setFadeOut(true), 1600);
    const t2 = setTimeout(() => setVisible(false), 2200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  if (!visible) return null;

  return (
    <>
      <style>{`
        @keyframes splashZoom {
          from { opacity:0; transform:scale(0.3) translateY(20px); }
          to   { opacity:1; transform:scale(1) translateY(0); }
        }
        @keyframes splashText {
          from { opacity:0; transform:translateY(16px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes splashBar {
          from { width:0%; }
          to   { width:100%; }
        }
      `}</style>

      <div style={{
        position:"fixed", inset:0, zIndex:9999,
        display:"flex", flexDirection:"column",
        alignItems:"center", justifyContent:"center",
        background:"#0d1b2a",
        opacity: fadeOut ? 0 : 1,
        transition:"opacity 0.5s ease",
        pointerEvents: fadeOut ? "none" : "auto",
      }}>
        {/* Logo animé */}
        <div style={{ animation:"splashZoom 1.0s cubic-bezier(0.22,1,0.36,1) both" }}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="120" height="120">
            <rect width="200" height="200" rx="44" fill="#1c3148"/>
            <rect x="35" y="42" width="130" height="13" rx="6.5" fill="#d4af37"/>
            <text x="100" y="152" textAnchor="middle"
              fontFamily="Arial Black,Arial" fontWeight="900" fontSize="96" fill="#d4af37">B</text>
            <rect x="35" y="162" width="130" height="13" rx="6.5" fill="#d4af37"/>
          </svg>
        </div>

        {/* Nom */}
        <div style={{ animation:"splashText 1.0s 0.25s cubic-bezier(0.22,1,0.36,1) both" }}>
          <p style={{
            fontFamily:"Arial Black,Arial", fontSize:28, fontWeight:900,
            color:"#fff", margin:"20px 0 4px", letterSpacing:1, textAlign:"center",
          }}>
            BCX <span style={{ color:"#d4af37" }}>Finance</span>
          </p>
          <p style={{
            fontFamily:"Arial,sans-serif", fontSize:12,
            color:"rgba(255,255,255,0.45)", textAlign:"center",
            letterSpacing:3, textTransform:"uppercase", margin:0,
          }}>Portail Marchand</p>
        </div>

        {/* Barre de chargement */}
        <div style={{
          marginTop:48, width:120, height:3,
          background:"rgba(255,255,255,0.1)",
          borderRadius:2, overflow:"hidden",
        }}>
          <div style={{
            height:"100%", background:"#d4af37",
            borderRadius:2, animation:"splashBar 1.4s ease-out both",
          }}/>
        </div>
      </div>
    </>
  );
}
