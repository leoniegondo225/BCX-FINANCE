/*
  ============================================================
  FICHIER : lib/localStore.js
  Toutes les fonctions de lecture/écriture dans le navigateur.
  ============================================================
*/

const KEYS = {
  transactions: "bcx_transactions",
  merchant:     "bcx_merchant_info",
  onboarded:    "bcx_onboarded",
  stocks:       "bcx_stocks",
  fournisseurs: "bcx_fournisseurs",
  caisseJours:  "bcx_caisse_jours",
};

function lire(cle, defaut = []) {
  if (typeof window === "undefined") return defaut;
  try { return JSON.parse(localStorage.getItem(cle) || JSON.stringify(defaut)); }
  catch { return defaut; }
}
function ecrire(cle, valeur) {
  if (typeof window === "undefined") return;
  localStorage.setItem(cle, JSON.stringify(valeur));
}

// ── TRANSACTIONS ─────────────────────────────────────────────
export function getStoredTransactions() { return lire(KEYS.transactions); }
export function addStoredTransaction(t) {
  ecrire(KEYS.transactions, [t, ...getStoredTransactions()]);
}

// ── COMMERÇANT ───────────────────────────────────────────────
export function getMerchantInfo()   { return lire(KEYS.merchant, null); }
export function saveMerchantInfo(i) { ecrire(KEYS.merchant, i); }
export function isOnboarded() {
  return typeof window !== "undefined" && localStorage.getItem(KEYS.onboarded) === "true";
}
export function markOnboarded() {
  if (typeof window !== "undefined") localStorage.setItem(KEYS.onboarded, "true");
}

// ── CRÉDITS CLIENTS (délégué à creditsStore.js) ──────────────
export { getCredits, addCredit, ajouterPaiementCredit } from "@/lib/creditsStore";

// ── STOCKS ───────────────────────────────────────────────────
import { stocks as mockStocks } from "@/lib/mock-data";
export function getStocks() {
  const local = lire(KEYS.stocks, null);
  return local !== null ? local : mockStocks;
}
export function saveStocks(liste) { ecrire(KEYS.stocks, liste); }
export function updateStock(id, delta) {
  const updated = getStocks().map(s =>
    s.id === id ? { ...s, quantite: Math.max(0, s.quantite + delta) } : s
  );
  saveStocks(updated);
  return updated;
}
export function addStock(article) {
  const liste   = getStocks();
  const nouveau = { ...article, id: `s-${Date.now()}` };
  saveStocks([...liste, nouveau]);
  return nouveau;
}

// ── FOURNISSEURS ─────────────────────────────────────────────
import { fournisseurs as mockFournisseurs } from "@/lib/mock-data";
export function getFournisseurs() {
  const local = lire(KEYS.fournisseurs, null);
  return local !== null ? local : mockFournisseurs;
}
export function saveFournisseurs(liste) { ecrire(KEYS.fournisseurs, liste); }
export function addFournisseur(f) {
  const nouveau = { ...f, id:`f-${Date.now()}`, historique:[], totalAchats:0, soldeRestant:0 };
  saveFournisseurs([...getFournisseurs(), nouveau]);
  return nouveau;
}
export function ajouterCommandeFournisseur(fId, commande) {
  const liste = getFournisseurs().map(f => {
    if (f.id !== fId) return f;
    return {
      ...f,
      historique:       [commande, ...(f.historique || [])],
      totalAchats:      (f.totalAchats || 0) + commande.montant,
      soldeRestant:     commande.statut === "en_attente"
        ? (f.soldeRestant || 0) + commande.montant
        : f.soldeRestant || 0,
      derniereCommande: commande.date,
    };
  });
  saveFournisseurs(liste);
}

// ── CAISSE DU JOUR ───────────────────────────────────────────
export function getCaisseJours() { return lire(KEYS.caisseJours); }
export function getCaisseAujourdhui(allTx) {
  const today    = new Date().toISOString().slice(0, 10);
  const txJour   = allTx.filter(t => t.isoDate === today);
  const encaisse = txJour.filter(t => t.type === "revenu").reduce((s,t) => s + Math.abs(t.amount), 0);
  const depense  = txJour.filter(t => t.type === "depense").reduce((s,t) => s + Math.abs(t.amount), 0);
  return { date:today, encaisse, depense, solde:encaisse-depense, transactions:txJour };
}
export function fermerCaisse(bilan) {
  const historique = getCaisseJours();
  if (!historique.find(c => c.date === bilan.date))
    ecrire(KEYS.caisseJours, [bilan, ...historique]);
}

// ── CALCULS FINANCIERS ───────────────────────────────────────
export function computeSummary(allTx) {
  let revenue = 0, expenses = 0;
  for (const t of allTx) {
    if (t.type === "revenu") revenue += Math.abs(t.amount);
    else expenses += Math.abs(t.amount);
  }
  return { revenue, expenses, balance: revenue - expenses };
}
export function computeMonthlyEvolution(allTx) {
  const months = ["Jan","Fév","Mar","Avr","Mai","Juin","Juil","Août","Sep","Oct","Nov","Déc"];
  const now    = new Date();
  const result = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    result.push({ month:months[d.getMonth()], year:d.getFullYear(), mois:d.getMonth(), value:0 });
  }
  for (const t of allTx) {
    if (t.type !== "revenu" || !t.isoDate) continue;
    const d    = new Date(t.isoDate);
    const slot = result.find(r => r.mois === d.getMonth() && r.year === d.getFullYear());
    if (slot) slot.value += Math.abs(t.amount);
  }
  const max = Math.max(...result.map(r => r.value), 1);
  return result.map(r => ({ month:r.month, value:Math.max(5, Math.round((r.value/max)*100)) }));
}

// ── ALERTES DYNAMIQUES ───────────────────────────────────────
import { alertes as mockAlertes } from "@/lib/mock-data";
export function getAlertes() {
  const out   = [];
  const today = new Date();

  // Crédits en retard ou proche de l'échéance
  try {
    getCredits().forEach(c => {
      if (c.statut === "en_retard") {
        out.push({
          id:`alerte-credit-${c.id}`, type:"credit_retard", priorite:"haute",
          titre:"Crédit en retard",
          message:`${c.client} doit encore ${new Intl.NumberFormat("fr-FR").format(c.resteADu)} FCFA.`,
          lien:"/credits",
        });
      } else if (c.statut === "en_attente") {
        const diff = Math.ceil((new Date(c.dateEcheance) - today) / 86400000);
        if (diff <= 3 && diff >= 0) {
          out.push({
            id:`alerte-echeance-${c.id}`, type:"credit_echeance", priorite:"moyenne",
            titre:"Paiement bientôt dû",
            message:`${c.client} doit payer ${new Intl.NumberFormat("fr-FR").format(c.resteADu)} FCFA dans ${diff} jour(s).`,
            lien:"/credits",
          });
        }
      }
    });
  } catch {}

  // Stocks bas
  try {
    getStocks().filter(s => s.quantite <= s.seuilAlerte).forEach(s => {
      out.push({
        id:`alerte-stock-${s.id}`, type:"stock_bas",
        priorite: s.quantite === 0 ? "haute" : "moyenne",
        titre: s.quantite === 0 ? `Rupture : ${s.nom}` : `Stock faible : ${s.nom}`,
        message: s.quantite === 0
          ? `Vous n'avez plus de ${s.nom}.`
          : `Il reste ${s.quantite} unité(s) de ${s.nom} (seuil : ${s.seuilAlerte}).`,
        lien:"/stocks",
      });
    });
  } catch {}

  // Fournisseurs avec solde
  try {
    getFournisseurs().filter(f => f.soldeRestant > 0).forEach(f => {
      out.push({
        id:`alerte-fourn-${f.id}`, type:"fournisseur", priorite:"moyenne",
        titre:"Paiement fournisseur dû",
        message:`${f.nom} attend ${new Intl.NumberFormat("fr-FR").format(f.soldeRestant)} FCFA.`,
        lien:"/fournisseurs",
      });
    });
  } catch {}

  return out.length > 0 ? out : mockAlertes;
}
