"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ArrowDownRight, Plus, Filter, TrendingUp, TrendingDown } from "lucide-react";
import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import { transactions as mockTransactions } from "@/lib/mock-data";
import { getStoredTransactions } from "@/lib/localStore";

const FILTRES_TYPE = [
  { id: "tout",    label: "Tout"         },
  { id: "revenu",  label: "💰 Ventes"   },
  { id: "depense", label: "💸 Dépenses" },
];

// Formate un montant en FCFA lisible sur mobile (ex: 1 250 000 → 1 250 000)
function fmt(n) {
  return new Intl.NumberFormat("fr-FR").format(Math.abs(n));
}

// Formate "2026-06" → "Juin 2026"
function formatMoisLabel(aaaamm) {
  const [annee, mois] = aaaamm.split("-");
  const noms = ["Jan","Fév","Mars","Avr","Mai","Juin","Juil","Août","Sep","Oct","Nov","Déc"];
  return `${noms[parseInt(mois) - 1]} ${annee}`;
}

export default function PageTransactions() {
  const [toutes, setToutes]               = useState([]);
  const [filtreType, setFiltreType]       = useState("tout");
  const [filtreMois, setFiltreMois]       = useState("tout");
  const [moisDisponibles, setMoisDispo]   = useState([]);

  useEffect(() => {
    const locales  = getStoredTransactions();
    const combined = [...locales, ...mockTransactions];
    setToutes(combined);

    const moisSet = new Set();
    combined.forEach((t) => {
      if (t.isoDate) {
        const d = new Date(t.isoDate);
        moisSet.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
      }
    });
    setMoisDispo(Array.from(moisSet).sort().reverse());
  }, []);

  const filtrees = toutes.filter((t) => {
    const typeOk = filtreType === "tout" || t.type === filtreType;
    if (filtreMois === "tout") return typeOk;
    if (!t.isoDate) return false;
    const d   = new Date(t.isoDate);
    const cle = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    return typeOk && cle === filtreMois;
  });

  const totalRevenu  = filtrees.filter(t => t.type === "revenu" ).reduce((s,t) => s + Math.abs(t.amount), 0);
  const totalDepense = filtrees.filter(t => t.type === "depense").reduce((s,t) => s + Math.abs(t.amount), 0);

  return (
    <AppShell title="Transactions">
      <div className="space-y-4 pb-32">

        {/* ── FILTRES TYPE ── */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {FILTRES_TYPE.map((f) => (
            <button
              key={f.id}
              onClick={() => setFiltreType(f.id)}
              className={`shrink-0 rounded-[var(--radius-pill)] px-5 py-2 text-sm font-semibold transition-all active:scale-95 ${
                filtreType === f.id
                  ? "bg-[var(--color-primary)] text-white shadow-md"
                  : "bg-[var(--color-surface)] text-[var(--color-on-surface-soft)] shadow-sm"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* ── FILTRE PAR MOIS ── */}
        {moisDisponibles.length > 0 && (
          <div className="flex items-center gap-2">
            <Filter size={16} className="shrink-0 text-[var(--color-outline)]" />
            <select
              value={filtreMois}
              onChange={(e) => setFiltreMois(e.target.value)}
              className="flex-1 rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] bg-[var(--color-surface)] px-3 py-2.5 text-sm focus:border-[var(--color-primary)] focus:outline-none"
            >
              <option value="tout">Tous les mois</option>
              {moisDisponibles.map((m) => (
                <option key={m} value={m}>{formatMoisLabel(m)}</option>
              ))}
            </select>
          </div>
        )}

        {/* ── RÉSUMÉ VENTES / DÉPENSES ── */}
        {filtrees.length > 0 && (
          <div className="grid grid-cols-2 gap-3">

            {/* Ventes */}
            <div className="rounded-[var(--radius-card)] bg-[var(--color-success-bg)] p-3">
              <div className="mb-1 flex items-center gap-1">
                <TrendingUp size={14} className="text-[var(--color-success)]" />
                <p className="text-xs font-medium text-[var(--color-on-surface-soft)]">Ventes</p>
              </div>
              <p className="font-display text-base font-bold leading-tight text-[var(--color-success)]">
                +{fmt(totalRevenu)}
              </p>
              <p className="text-[10px] text-[var(--color-success)]">FCFA</p>
            </div>

            {/* Dépenses */}
            <div className="rounded-[var(--radius-card)] bg-[var(--color-danger-bg)] p-3">
              <div className="mb-1 flex items-center gap-1">
                <TrendingDown size={14} className="text-[var(--color-danger)]" />
                <p className="text-xs font-medium text-[var(--color-on-surface-soft)]">Dépenses</p>
              </div>
              <p className="font-display text-base font-bold leading-tight text-[var(--color-danger)]">
                -{fmt(totalDepense)}
              </p>
              <p className="text-[10px] text-[var(--color-danger)]">FCFA</p>
            </div>

          </div>
        )}

        {/* ── LISTE DES TRANSACTIONS ── */}
        {filtrees.length === 0 ? (
          <Card className="py-12 text-center">
            <p className="text-4xl">🔍</p>
            <p className="mt-3 font-display font-bold">Aucune opération trouvée</p>
            <p className="mt-1 text-sm text-[var(--color-on-surface-soft)]">
              {filtreType !== "tout"
                ? "Changez le filtre ci-dessus."
                : "Appuyez sur + pour enregistrer votre première opération."}
            </p>
          </Card>
        ) : (
          <div className="space-y-2">
            {filtrees.map((t) => {
              const estRevenu = t.type === "revenu";
              return (
                <div
                  key={t.id}
                  className="flex items-center gap-3 rounded-[var(--radius-card)] bg-[var(--color-surface)] px-4 py-3 shadow-[var(--shadow-soft)]"
                >
                  {/* Icône */}
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    estRevenu
                      ? "bg-[var(--color-success-bg)] text-[var(--color-success)]"
                      : "bg-[var(--color-danger-bg)] text-[var(--color-danger)]"
                  }`}>
                    {estRevenu
                      ? <ArrowUpRight size={18} />
                      : <ArrowDownRight size={18} />
                    }
                  </div>

                  {/* Label + catégorie — prend tout l'espace disponible */}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--color-on-surface)]">
                      {t.label}
                    </p>
                    <p className="truncate text-xs text-[var(--color-on-surface-soft)]">
                      {t.category} · {t.date}
                    </p>
                  </div>

                  {/* Montant — taille fixe pour ne jamais déborder */}
                  <div className="shrink-0 text-right">
                    <p className={`text-sm font-bold ${
                      estRevenu ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"
                    }`}>
                      {estRevenu ? "+" : "-"}{fmt(t.amount)}
                    </p>
                    <p className="text-[10px] text-[var(--color-outline)]">FCFA</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* Bouton flottant + (bien au-dessus du bottom nav) */}
      <Link
        href="/nouvelle-operation"
        className="fixed bottom-28 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-secondary)] text-[var(--color-primary)] shadow-[var(--shadow-card)] transition-transform active:scale-95 md:bottom-10 md:right-10"
        aria-label="Ajouter une opération"
      >
        <Plus size={26} />
      </Link>
    </AppShell>
  );
}
