"use client";
import { useState, useEffect } from "react";
import { translations } from "./translations";

export function useLang() {
  // Valeurs par défaut stables (identiques SSR et client au premier rendu)
  const [lang,    setLang]    = useState("fr");
  const [theme,   setTheme]   = useState("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Lecture du localStorage uniquement après le montage client
    const savedLang  = localStorage.getItem("bcx_lang")  || "fr";
    const savedTheme = localStorage.getItem("bcx_theme") || "light";
    setLang(savedLang);
    setTheme(savedTheme);
    setMounted(true);
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  function changeLang(code) {
    setLang(code);
    localStorage.setItem("bcx_lang", code);
  }

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem("bcx_theme", next);
    document.documentElement.setAttribute("data-theme", next);
  }

  return {
    lang,
    changeLang,
    theme,
    toggleTheme,
    mounted, // utile pour masquer les éléments dépendant du thème jusqu'au montage
    t: translations[lang] || translations.fr,
  };
}
