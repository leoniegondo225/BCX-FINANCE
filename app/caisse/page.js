"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ArrowDownRight, Lock, Plus, Sun } from "lucide-react";
import AppShell from "@/components/AppShell";
import Toast, { useToast } from "@/components/Toast";
import Card from "@/components/Card";
import { transactions as mockTx } from "@/lib/mock-data";
import { getStoredTransactions, getCaisseAujourdhui, fermerCaisse } from "@/lib/localStore";

function fmt(n) { return new Intl.NumberFormat("fr-FR").format(Math.abs(n)); }

export default function PageCaisse() {
  const { toast, showToast } = useToast();
  const [caisse, setCaisse]     = useState(null);
  const [ferme, setFerme]       = useState(false);
  const [historique, setHisto]  = useState([]);

  useEffect(() => {
    const toutes = [...getStoredTransactions(), ...mockTx];
    const bilan  = getCaisseAujourdhui(toutes);
    setCaisse(bilan);

    // Historique des 7 derniers jours
    const jours = [];
    for (let i = 1; i <= 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const txJour = toutes.filter(t => t.isoDate === iso);
      const enc    = txJour.filter(t => t.type === "revenu").reduce((s, t) => s + Math.abs(t.amount), 0);
      const dep    = txJour.filter(t => t.type === "depense").reduce((s, t) => s + Math.abs(t.amount), 0);
      if (enc > 0 || dep > 0) jours.push({ date: iso, encaisse: enc, depense: dep, solde: enc - dep });
    }
    setHisto(jours);
  }, []);

  function handleFermerCaisse() {
    if (!caisse) return;
    fermerCaisse(caisse);
    setFerme(true);
    showToast("✅ Caisse fermée et bilan enregistré !", "success");
  }

  if (!caisse) return null;

  const today = new Date().toLocaleDateString("fr-FR", { weekday:"long", day:"numeric", month:"long" });

  return (
    <AppShell title="Caisse du jour">
      <div className="space-y-5 pb-28">

        {/* ── DATE ── */}
        <div className="flex items-center gap-2">
          <Sun size={20} className="text-[var(--color-secondary)]" />
          <p className="font-medium capitalize text-[var(--color-on-surface-soft)]">{today}</p>
        </div>

        {/* ── SOLDE DU JOUR ── */}
        <div className={`relative overflow-hidden rounded-[var(--radius-card-lg)] p-6 text-white shadow-[var(--shadow-card)] ${
          caisse.solde >= 0 ? "bg-[var(--color-primary)]" : "bg-[var(--color-danger)]"
        }`}>
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/5 blur-2xl" />
          <p className="text-xs uppercase tracking-widest text-white/60">Solde net du jour</p>
          <p className="mt-1 font-display text-4xl font-bold">
            {caisse.solde >= 0 ? "+" : "-"}{fmt(caisse.solde)}
            <span className="ml-2 text-xl opacity-70">FCFA</span>
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white/10 p-3">
              <p className="text-xs text-white/60">💰 Encaissé</p>
              <p className="font-display text-lg font-bold">+{fmt(caisse.encaisse)}</p>
              <p className="text-[10px] text-white/50">FCFA</p>
            </div>
            <div className="rounded-xl bg-white/10 p-3">
              <p className="text-xs text-white/60">💸 Dépensé</p>
              <p className="font-display text-lg font-bold">-{fmt(caisse.depense)}</p>
              <p className="text-[10px] text-white/50">FCFA</p>
            </div>
          </div>
        </div>

        {/* ── TRANSACTIONS DU JOUR ── */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">Opérations du jour</h3>
            <Link href="/nouvelle-operation"
              className="flex items-center gap-1 text-sm font-bold text-[var(--color-secondary)]">
              <Plus size={16} /> Ajouter
            </Link>
          </div>

          {caisse.transactions.length === 0 ? (
            <Card className="py-10 text-center">
              <p className="text-3xl">🌅</p>
              <p className="mt-3 font-display font-bold">Aucune opération aujourd'hui</p>
              <p className="mt-1 text-sm text-[var(--color-on-surface-soft)]">
                Commencez par enregistrer votre première vente ou dépense de la journée.
              </p>
              <Link href="/nouvelle-operation"
                className="mt-4 inline-block rounded-[var(--radius-button)] bg-[var(--color-primary)] px-6 py-3 font-bold text-white">
                Nouvelle opération
              </Link>
            </Card>
          ) : (
            <div className="space-y-2">
              {caisse.transactions.map((t) => {
                const estRevenu = t.type === "revenu";
                return (
                  <div key={t.id} className="flex items-center gap-3 rounded-[var(--radius-card)] bg-[var(--color-surface)] px-4 py-3 shadow-[var(--shadow-soft)]">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${estRevenu ? "bg-[var(--color-success-bg)] text-[var(--color-success)]" : "bg-[var(--color-danger-bg)] text-[var(--color-danger)]"}`}>
                      {estRevenu ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{t.label}</p>
                      <p className="text-xs text-[var(--color-on-surface-soft)]">{t.category}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className={`text-sm font-bold ${estRevenu ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`}>
                        {estRevenu ? "+" : "-"}{fmt(t.amount)}
                      </p>
                      <p className="text-[10px] text-[var(--color-outline)]">FCFA</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ── FERMER LA CAISSE ── */}
        {caisse.transactions.length > 0 && (
          <section>
            <button
              onClick={handleFermerCaisse}
              disabled={ferme}
              className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-primary)] py-4 font-display font-bold text-white disabled:opacity-60"
            >
              <Lock size={18} />
              {ferme ? "✅ Caisse fermée pour aujourd'hui" : "Fermer la caisse du jour"}
            </button>
            {ferme && (
              <p className="mt-2 text-center text-xs text-[var(--color-outline)]">
                Le bilan de ce jour est enregistré dans l'historique.
              </p>
            )}
          </section>
        )}

        {/* ── HISTORIQUE 7 DERNIERS JOURS ── */}
        {historique.length > 0 && (
          <section>
            <h3 className="mb-3 font-display text-lg font-bold">7 derniers jours</h3>
            <div className="space-y-2">
              {historique.map((j) => (
                <Card key={j.date} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold">
                      {new Date(j.date).toLocaleDateString("fr-FR", { weekday:"short", day:"numeric", month:"short" })}
                    </p>
                    <p className="text-xs text-[var(--color-on-surface-soft)]">
                      +{fmt(j.encaisse)} encaissé · -{fmt(j.depense)} dépensé
                    </p>
                  </div>
                  <p className={`font-display font-bold ${j.solde >= 0 ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`}>
                    {j.solde >= 0 ? "+" : "-"}{fmt(j.solde)}
                  </p>
                </Card>
              ))}
            </div>
          </section>
        )}

      </div>
      <Toast toast={toast}/>
    </AppShell>
  );
}
