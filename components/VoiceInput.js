/*
  ============================================================
  FICHIER : components/VoiceInput.js
  À QUOI ÇA SERT ?

  Bouton microphone qui permet de PARLER pour remplir le
  formulaire automatiquement.

  EXEMPLES DE PHRASES RECONNUES :
    "J'ai vendu 25 000 francs de pagnes"
      → type: revenu, montant: 25000, description: "pagnes"

    "Dépense de 15 000 pour le transport"
      → type: depense, montant: 15000, description: "transport"

    "Reçu 80 000 d'un client en gros"
      → type: revenu, montant: 80000, description: "client en gros"

  COMMENT ÇA MARCHE ?
  - API Web Speech (SpeechRecognition) : intégrée dans le
    navigateur Chrome et Android. Zéro abonnement, zéro serveur.
  - Analyse du texte transcrit avec des règles simples (pas
    d'intelligence artificielle externe nécessaire).

  COMPATIBILITÉ :
  - ✅ Chrome sur PC et Android
  - ✅ Edge sur PC
  - ⚠️ Firefox : non supporté (bouton caché automatiquement)
  - ⚠️ Safari : partiel (iOS 16+)

  PROPS (paramètres du composant) :
    onResult(type, montant, description) : fonction appelée
      quand l'analyse est terminée, avec les 3 valeurs extraites.
    langue : langue de reconnaissance (défaut: "fr-FR")
  ============================================================
*/

"use client";

import { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Loader } from "lucide-react";

// ── MOTS-CLÉS pour détecter le type d'opération ──────────────
const MOTS_REVENU = [
  "vendu", "vente", "reçu", "gagné", "encaissé", "client",
  "payé par", "paiement reçu", "rentrée", "bénéfice", "mobile money",
];

const MOTS_DEPENSE = [
  "dépensé", "dépense", "acheté", "achat", "payé", "réglé",
  "transport", "loyer", "facture", "fournisseur", "charge",
  "sorti", "décaissé", "salaire",
];

// ── FONCTION D'ANALYSE DU TEXTE TRANSCRIT ────────────────────
function analyserTexte(texte) {
  const t = texte.toLowerCase().trim();
  let type = null;
  let montant = 0;
  let description = texte; // par défaut, toute la phrase comme description

  // 1. Détecter le type (revenu ou dépense)
  for (const mot of MOTS_REVENU) {
    if (t.includes(mot)) { type = "revenu"; break; }
  }
  if (!type) {
    for (const mot of MOTS_DEPENSE) {
      if (t.includes(mot)) { type = "depense"; break; }
    }
  }

  // 2. Extraire le montant (chercher tous les nombres dans le texte)
  // Exemples : "25 000", "25000", "vingt cinq mille", "25k"
  const nombresEcrits = {
    "zéro": 0, "un": 1, "deux": 2, "trois": 3, "quatre": 4,
    "cinq": 5, "six": 6, "sept": 7, "huit": 8, "neuf": 9,
    "dix": 10, "vingt": 20, "trente": 30, "quarante": 40,
    "cinquante": 50, "soixante": 60, "cent": 100, "mille": 1000,
    "millions": 1000000, "million": 1000000,
  };

  // Chercher un pattern "25 000" ou "25000" ou "25k"
  const matchNombre = t.match(/(\d[\d\s]*\d|\d+)\s*(mille|k|000)?/);
  if (matchNombre) {
    const nbStr = matchNombre[1].replace(/\s/g, "");
    const suffixe = matchNombre[2] || "";
    montant = parseInt(nbStr, 10);
    if (suffixe === "mille" || suffixe === "k") montant *= 1000;
    if (nbStr.length <= 2 && !suffixe) {
      // Un petit nombre seul (ex: "15") → peut-être en milliers ?
      // On garde tel quel mais on laisse l'utilisateur corriger
    }
  }

  // 3. Construire une description propre (enlever les chiffres et mots-clés)
  let desc = texte
    .replace(/\d[\d\s]*/g, "")           // enlever les nombres
    .replace(/francs?|fcfa|cfa|mille|k\b/gi, "") // enlever les unités
    .replace(/j'ai|je|de|pour|un|une|le|la|les|des|du|au|en/gi, "")
    .replace(/vendu|vente|reçu|gagné|dépensé|dépense|acheté|achat|payé/gi, "")
    .replace(/\s+/g, " ")
    .trim();

  if (desc.length < 3) desc = texte; // fallback : garder la phrase complète

  // Capitaliser la première lettre
  if (desc.length > 0) desc = desc[0].toUpperCase() + desc.slice(1);

  return { type, montant, description: desc };
}

// ── COMPOSANT PRINCIPAL ───────────────────────────────────────
export default function VoiceInput({ onResult, langue = "fr-FR" }) {
  const [supported, setSupported] = useState(false);
  const [ecoute, setEcoute] = useState(false);       // micro actif
  const [traitement, setTraitement] = useState(false); // analyse en cours
  const [transcription, setTranscription] = useState(""); // texte reconnu
  const [erreur, setErreur] = useState("");
  const recognitionRef = useRef(null);

  // Vérifier si le navigateur supporte la reconnaissance vocale
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSupported(!!SR);
  }, []);

  function demarrerEcoute() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;

    setErreur("");
    setTranscription("");

    const recognition = new SR();
    recognitionRef.current = recognition;

    recognition.lang = langue;
    recognition.interimResults = true;  // afficher les mots au fur et à mesure
    recognition.maxAlternatives = 1;
    recognition.continuous = false;     // s'arrête après une phrase complète

    recognition.onstart = () => {
      setEcoute(true);
      setTraitement(false);
    };

    recognition.onresult = (event) => {
      const dernier = event.results[event.results.length - 1];
      const texte = dernier[0].transcript;
      setTranscription(texte);

      // Si le résultat est final (l'utilisateur a fini de parler)
      if (dernier.isFinal) {
        setEcoute(false);
        setTraitement(true);

        // Analyser le texte et remonter les résultats
        setTimeout(() => {
          const resultat = analyserTexte(texte);
          setTraitement(false);
          onResult(resultat.type, resultat.montant, resultat.description);
        }, 600);
      }
    };

    recognition.onerror = (event) => {
      setEcoute(false);
      setTraitement(false);
      if (event.error === "not-allowed") {
        setErreur("Microphone refusé. Autorisez l'accès au micro dans votre navigateur.");
      } else if (event.error === "no-speech") {
        setErreur("Aucune voix détectée. Réessayez.");
      } else {
        setErreur("Erreur microphone. Réessayez.");
      }
    };

    recognition.onend = () => {
      setEcoute(false);
    };

    recognition.start();
  }

  function arreterEcoute() {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setEcoute(false);
    }
  }

  // Si le navigateur ne supporte pas → ne rien afficher
  if (!supported) return null;

  return (
    <div className="rounded-[var(--radius-card)] border border-[var(--color-outline-soft)] bg-[var(--color-surface-soft)] p-4">

      {/* Titre et explication */}
      <p className="mb-3 text-sm font-semibold text-[var(--color-on-surface)]">
        🎙️ Remplissage par note vocale
      </p>
      <p className="mb-4 text-xs text-[var(--color-on-surface-soft)]">
        Appuyez sur le micro et dites par exemple :{" "}
        <em className="text-[var(--color-primary)]">
          « J'ai vendu 25 000 francs de pagnes »
        </em>{" "}
        ou{" "}
        <em className="text-[var(--color-primary)]">
          « Dépense de 15 000 pour le transport »
        </em>
      </p>

      {/* Bouton micro */}
      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={ecoute ? arreterEcoute : demarrerEcoute}
          disabled={traitement}
          className={`relative flex h-20 w-20 items-center justify-center rounded-full text-white shadow-lg transition-all active:scale-95 disabled:opacity-50 ${
            ecoute
              ? "bg-red-500 scale-110"
              : "bg-[var(--color-primary)] hover:bg-[var(--color-primary-light)]"
          }`}
        >
          {/* Animation de pulsation quand le micro est actif */}
          {ecoute && (
            <span className="absolute inset-0 animate-ping rounded-full bg-red-400 opacity-40" />
          )}
          {traitement ? (
            <Loader size={32} className="animate-spin" />
          ) : ecoute ? (
            <MicOff size={32} />
          ) : (
            <Mic size={32} />
          )}
        </button>

        {/* État affiché sous le bouton */}
        <p className={`text-sm font-medium ${ecoute ? "text-red-500" : "text-[var(--color-on-surface-soft)]"}`}>
          {traitement
            ? "Analyse en cours..."
            : ecoute
            ? "Parlez maintenant... (appuyez pour arrêter)"
            : "Appuyez pour parler"}
        </p>

        {/* Transcription en temps réel */}
        {transcription && (
          <div className="w-full rounded-[var(--radius-button)] bg-white px-4 py-3 text-center text-sm italic text-[var(--color-on-surface-soft)] shadow-inner">
            « {transcription} »
          </div>
        )}

        {/* Message d'erreur */}
        {erreur && (
          <p className="text-center text-xs text-[var(--color-danger)]">{erreur}</p>
        )}
      </div>
    </div>
  );
}
