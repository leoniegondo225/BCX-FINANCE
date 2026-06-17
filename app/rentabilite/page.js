"use client";

import { useEffect, useState } from "react";
import { TrendingUp, Award } from "lucide-react";
import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import { getStocks } from "@/lib/localStore";
import { transactions as mockTx } from "@/lib/mock-data";
import { getStoredTransactions, computeSummary } from "@/lib/localStore";

function fmt(n) { return new Intl.NumberFormat("fr-FR").format(n); }

export default function PageRentabilite() {
  const [produits, setProduits]   = useState([]);
  const [summary, setSummary]     = useState({ revenue:0, expenses:0, balance:0 });
  const [tri, setTri]             = useState("rentabilite");

  useEffect(() => {
    // Calculs depuis les stocks
    const stocks = getStocks();
    const enrichis = stocks.map(s => ({
      ...s,
      marge:        s.prixVente - s.prixAchat,
      rentabilite:  s.prixAchat > 0 ? Math.round(((s.prixVente - s.prixAchat) / s.prixAchat) * 100) : 0,
      valeurStock:  s.quantite * s.prixAchat,
      potentielCA:  s.quantite * s.prixVente,
      potentielBenef: s.quantite * (s.prixVente - s.prixAchat),
    }));
    setProduits(enrichis);

    // Résumé financier global
    const toutes = [...getStoredTransactions(), ...mockTx];
    setSummary(computeSummary(toutes));
  }, []);

  const tries = [...produits].sort((a, b) => {
    if (tri === "rentabilite") return b.rentabilite - a.rentabilite;
    if (tri === "marge")       return b.marge - a.marge;
    if (tri === "stock")       return b.valeurStock - a.valeurStock;
    return 0;
  });

  const valeurTotaleStock  = produits.reduce((s, p) => s + p.valeurStock, 0);
  const potentielTotalCA   = produits.reduce((s, p) => s + p.potentielCA, 0);
  const potentielTotalBenef= produits.reduce((s, p) => s + p.potentielBenef, 0);
  const margeGlobale       = summary.revenue > 0 ? Math.round((summary.balance / summary.revenue) * 100) : 0;

  // Meilleur produit
  const meilleur = tries[0];

  return (
    <AppShell title="Rentabilité">
      <div className="space-y-5 pb-28">

        {/* ── VUE GLOBALE ── */}
        <div className="rounded-[var(--radius-card-lg)] bg-[var(--color-primary)] p-5 text-white shadow-[var(--shadow-card)]">
          <h3 className="mb-4 font-display text-lg font-bold">Vue globale</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label:"Revenus totaux",     value:fmt(summary.revenue),  unit:"FCFA", color:"text-[var(--color-secondary-light)]" },
              { label:"Marge nette",        value:`${margeGlobale}%`,    unit:"sur les ventes", color: margeGlobale >= 0 ? "text-green-300" : "text-red-300" },
              { label:"Valeur du stock",    value:fmt(valeurTotaleStock),unit:"FCFA (coût)",    color:"text-white" },
              { label:"Potentiel CA",       value:fmt(potentielTotalCA), unit:"FCFA si tout vendu", color:"text-[var(--color-secondary-light)]" },
            ].map((item, i) => (
              <div key={i} className="rounded-xl bg-white/10 p-3">
                <p className="text-xs text-white/60">{item.label}</p>
                <p className={`font-display text-lg font-bold ${item.color}`}>{item.value}</p>
                <p className="text-[10px] text-white/50">{item.unit}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── MEILLEUR PRODUIT ── */}
        {meilleur && (
          <div className="flex items-center gap-4 rounded-[var(--radius-card)] bg-[var(--color-secondary-light)] p-4">
            <Award size={32} className="shrink-0 text-[var(--color-primary)]" />
            <div>
              <p className="text-xs font-semibold text-[var(--color-on-secondary)]">🏆 Meilleur produit</p>
              <p className="font-display text-lg font-bold text-[var(--color-primary)]">{meilleur.nom}</p>
              <p className="text-sm text-[var(--color-on-secondary)]">
                Rentabilité : <strong>+{meilleur.rentabilite}%</strong> · Marge : +{fmt(meilleur.marge)} FCFA/unité
              </p>
            </div>
          </div>
        )}

        {/* ── TRIER PAR ── */}
        <div>
          <p className="mb-2 text-xs font-semibold text-[var(--color-on-surface-soft)]">Trier par :</p>
          <div className="flex gap-2">
            {[["rentabilite","% Marge"],["marge","Marge FCFA"],["stock","Valeur stock"]].map(([id, label]) => (
              <button key={id} onClick={() => setTri(id)}
                className={`rounded-[var(--radius-pill)] px-4 py-2 text-sm font-semibold transition-all ${tri === id ? "bg-[var(--color-primary)] text-white" : "bg-[var(--color-surface)] text-[var(--color-on-surface-soft)] shadow-sm"}`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* ── LISTE DES PRODUITS ── */}
        <div className="space-y-3">
          {tries.map((p, index) => {
            const pct = Math.min(100, p.rentabilite);
            const couleur = p.rentabilite >= 50 ? "var(--color-success)" : p.rentabilite >= 20 ? "var(--color-warning)" : "var(--color-danger)";
            return (
              <Card key={p.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-bold text-[var(--color-outline)]">#{index + 1}</span>
                      <p className="truncate font-display font-bold">{p.nom}</p>
                    </div>
                    <p className="text-xs text-[var(--color-on-surface-soft)]">{p.categorie} · {p.quantite} unités en stock</p>

                    {/* Barre de rentabilité */}
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--color-surface-strong)]">
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{ width:`${Math.min(100, Math.max(0, pct))}%`, backgroundColor: couleur }} />
                    </div>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                      <span className="text-[var(--color-on-surface-soft)]">Achat : {fmt(p.prixAchat)} FCFA</span>
                      <span className="text-[var(--color-on-surface-soft)]">Vente : {fmt(p.prixVente)} FCFA</span>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="font-display text-xl font-bold" style={{ color: couleur }}>
                      +{p.rentabilite}%
                    </p>
                    <p className="text-xs text-[var(--color-on-surface-soft)]">Marge</p>
                    <p className="mt-1 text-sm font-bold text-[var(--color-success)]">
                      +{fmt(p.marge)}
                    </p>
                    <p className="text-[10px] text-[var(--color-outline)]">FCFA/unité</p>
                  </div>
                </div>

                {/* Potentiel si tout vendu */}
                <div className="mt-3 flex items-center justify-between rounded-[var(--radius-button)] bg-[var(--color-surface-soft)] px-3 py-2">
                  <span className="text-xs text-[var(--color-on-surface-soft)]">Bénéfice potentiel (si tout vendu)</span>
                  <span className="text-sm font-bold text-[var(--color-success)]">+{fmt(p.potentielBenef)} FCFA</span>
                </div>
              </Card>
            );
          })}
        </div>

        {/* ── NOTE ── */}
        <Card className="bg-[var(--color-surface-soft)]">
          <div className="flex items-start gap-3">
            <TrendingUp size={18} className="mt-0.5 shrink-0 text-[var(--color-secondary)]" />
            <p className="text-xs text-[var(--color-on-surface-soft)]">
              <strong>Astuce :</strong> Un produit avec une marge de +50% ou plus est très rentable. En dessous de +20%, vérifiez si vous pouvez négocier un meilleur prix avec votre fournisseur ou augmenter le prix de vente.
            </p>
          </div>
        </Card>

      </div>
    </AppShell>
  );
}
