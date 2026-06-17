/*
  ============================================================
  FICHIER : lib/format.js
  À QUOI ÇA SERT ?

  Fonctions utilitaires pour afficher les nombres et montants
  de manière lisible, avec des espaces entre les milliers,
  par exemple :  450000  →  "450 000 FCFA"

  COMMENT L'UTILISER ?

    import { formatMontant } from "@/lib/format";

    formatMontant(450000) // "450 000 FCFA"
    formatMontant(-45000) // "-45 000 FCFA"
  ============================================================
*/

/**
 * Transforme un nombre en montant lisible avec espaces et FCFA.
 * @param {number} amount - le montant (peut être négatif)
 * @returns {string} le montant formaté, ex: "450 000 FCFA"
 */
export function formatMontant(amount) {
  const formatted = new Intl.NumberFormat("fr-FR").format(Math.abs(amount));
  const sign = amount < 0 ? "-" : "";
  return `${sign}${formatted} FCFA`;
}

/**
 * Comme formatMontant, mais sans le mot "FCFA" à la fin.
 * Utile quand on affiche "FCFA" séparément (autre style).
 */
export function formatNombre(amount) {
  const formatted = new Intl.NumberFormat("fr-FR").format(Math.abs(amount));
  const sign = amount < 0 ? "-" : "";
  return `${sign}${formatted}`;
}
