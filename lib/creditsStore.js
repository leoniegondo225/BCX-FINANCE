// ── CRÉDITS CLIENTS — fonctions améliorées ─────────────────
// Remplace les anciennes fonctions dans localStore.js
// Un crédit a maintenant un historique de paiements partiels :
// paiements: [ { date, montant, note } ]
// montantPaye = somme des paiements
// resteADu = montant - montantPaye
// statut calculé automatiquement selon le reste dû + l'échéance

import { creditsClients as mockCredits } from "@/lib/mock-data";

const CLE_CREDITS = "bcx_credits";

function lireCredits() {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(localStorage.getItem(CLE_CREDITS)); }
  catch { return null; }
}
function ecrireCredits(liste) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CLE_CREDITS, JSON.stringify(liste));
}

// Calcule le statut automatiquement d'après les paiements et l'échéance
function calculerStatut(credit) {
  const paye = (credit.paiements || []).reduce((s, p) => s + p.montant, 0);
  if (paye >= credit.montant) return "rembourse";
  const today    = new Date();
  const echeance = new Date(credit.dateEcheance);
  if (echeance < today) return "en_retard";
  return "en_attente";
}

export function getCredits() {
  const local = lireCredits();
  const liste = local !== null ? local : mockCredits;
  // Recalculer le statut à chaque lecture (reflète les paiements récents)
  return liste.map(c => ({
    ...c,
    paiements:   c.paiements || [],
    montantPaye: (c.paiements || []).reduce((s, p) => s + p.montant, 0),
    resteADu:    Math.max(0, c.montant - (c.paiements || []).reduce((s, p) => s + p.montant, 0)),
    statut:      calculerStatut(c),
  }));
}

export function saveCredits(liste) { ecrireCredits(liste); }

export function addCredit(credit) {
  const local = lireCredits();
  const liste = local !== null ? local : mockCredits;
  const nouveau = {
    ...credit,
    id:        `cc-${Date.now()}`,
    paiements: [],
  };
  ecrireCredits([nouveau, ...liste]);
  return nouveau;
}

// Enregistre un paiement (total, partiel ou solde)
export function ajouterPaiementCredit(id, montantPaye, note) {
  const local = lireCredits();
  const liste = local !== null ? local : mockCredits;
  const updated = liste.map(c => {
    if (c.id !== id) return c;
    const anciensPaiements = c.paiements || [];
    const nouveauPaiement  = {
      date:    new Date().toISOString().slice(0, 10),
      montant: Number(montantPaye),
      note:    note || "",
    };
    return { ...c, paiements: [...anciensPaiements, nouveauPaiement] };
  });
  ecrireCredits(updated);
}
