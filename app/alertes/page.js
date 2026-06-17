"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Bell, ChevronRight, CheckCircle } from "lucide-react";
import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import { getAlertes } from "@/lib/localStore";

const PRIORITE_STYLE = {
  haute:   { bg:"bg-[var(--color-danger-bg)]",  text:"text-[var(--color-danger)]",  border:"border-l-4 border-[var(--color-danger)]"  },
  moyenne: { bg:"bg-[var(--color-warning-bg)]", text:"text-[var(--color-warning)]", border:"border-l-4 border-[var(--color-warning)]" },
  info:    { bg:"bg-[var(--color-info-bg)]",    text:"text-[var(--color-info)]",    border:"border-l-4 border-[var(--color-info)]"    },
};

const TYPE_ICONE = {
  credit_retard:  "💳",
  credit_echeance:"⏰",
  stock_bas:      "📦",
  fournisseur:    "🏭",
};

export default function PageAlertes() {
  const [alertes, setAlertes]       = useState([]);
  const [lues, setLues]             = useState([]);

  useEffect(() => {
    setAlertes(getAlertes());
  }, []);

  function marquerLue(id) {
    setLues(prev => [...prev, id]);
  }

  const nonLues = alertes.filter(a => !lues.includes(a.id));
  const luesListe = alertes.filter(a => lues.includes(a.id));

  const hautePriorite = nonLues.filter(a => a.priorite === "haute");
  const moyenne       = nonLues.filter(a => a.priorite === "moyenne");

  return (
    <AppShell title="Alertes">
      <div className="space-y-5 pb-28">

        {/* ── RÉSUMÉ ── */}
        <div className="grid grid-cols-2 gap-4">
          <Card className={`text-center ${hautePriorite.length > 0 ? "border-l-4 border-[var(--color-danger)]" : ""}`}>
            <p className={`font-display text-3xl font-bold ${hautePriorite.length > 0 ? "text-[var(--color-danger)]" : "text-[var(--color-success)]"}`}>
              {hautePriorite.length}
            </p>
            <p className="text-xs text-[var(--color-on-surface-soft)]">Urgentes</p>
          </Card>
          <Card className={`text-center ${moyenne.length > 0 ? "border-l-4 border-[var(--color-warning)]" : ""}`}>
            <p className={`font-display text-3xl font-bold ${moyenne.length > 0 ? "text-[var(--color-warning)]" : "text-[var(--color-success)]"}`}>
              {moyenne.length}
            </p>
            <p className="text-xs text-[var(--color-on-surface-soft)]">À surveiller</p>
          </Card>
        </div>

        {/* ── AUCUNE ALERTE ── */}
        {nonLues.length === 0 && (
          <Card className="py-12 text-center">
            <p className="text-4xl">✅</p>
            <p className="mt-3 font-display text-lg font-bold text-[var(--color-success)]">
              Tout est en ordre !
            </p>
            <p className="mt-1 text-sm text-[var(--color-on-surface-soft)]">
              Aucune alerte pour le moment. Continuez comme ça !
            </p>
          </Card>
        )}

        {/* ── ALERTES URGENTES ── */}
        {hautePriorite.length > 0 && (
          <section>
            <h3 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-[var(--color-danger)]">
              <AlertTriangle size={18} /> Urgentes
            </h3>
            <div className="space-y-3">
              {hautePriorite.map(a => (
                <div key={a.id} className={`rounded-[var(--radius-card)] bg-[var(--color-surface)] shadow-[var(--shadow-soft)] ${PRIORITE_STYLE.haute.border}`}>
                  <div className="flex items-start gap-3 p-4">
                    <span className="text-2xl">{TYPE_ICONE[a.type] || "🔔"}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display font-bold">{a.titre}</p>
                      <p className="mt-1 text-sm text-[var(--color-on-surface-soft)]">{a.message}</p>
                      <div className="mt-3 flex items-center gap-3">
                        <Link href={a.lien}
                          className="flex items-center gap-1 text-sm font-bold text-[var(--color-primary)]">
                          Voir <ChevronRight size={14} />
                        </Link>
                        <button onClick={() => marquerLue(a.id)}
                          className="text-sm text-[var(--color-outline)] underline">
                          Marquer comme lu
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── ALERTES MOYENNES ── */}
        {moyenne.length > 0 && (
          <section>
            <h3 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-[var(--color-warning)]">
              <Bell size={18} /> À surveiller
            </h3>
            <div className="space-y-3">
              {moyenne.map(a => (
                <div key={a.id} className={`rounded-[var(--radius-card)] bg-[var(--color-surface)] shadow-[var(--shadow-soft)] ${PRIORITE_STYLE.moyenne.border}`}>
                  <div className="flex items-start gap-3 p-4">
                    <span className="text-2xl">{TYPE_ICONE[a.type] || "🔔"}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display font-bold">{a.titre}</p>
                      <p className="mt-1 text-sm text-[var(--color-on-surface-soft)]">{a.message}</p>
                      <div className="mt-3 flex items-center gap-3">
                        <Link href={a.lien} className="flex items-center gap-1 text-sm font-bold text-[var(--color-primary)]">
                          Voir <ChevronRight size={14} />
                        </Link>
                        <button onClick={() => marquerLue(a.id)} className="text-sm text-[var(--color-outline)] underline">
                          Marquer comme lu
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── ALERTES LUES ── */}
        {luesListe.length > 0 && (
          <section>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--color-outline)]">
              <CheckCircle size={16} /> Lues ({luesListe.length})
            </h3>
            <div className="space-y-2">
              {luesListe.map(a => (
                <div key={a.id} className="flex items-center gap-3 rounded-[var(--radius-card)] bg-[var(--color-surface-soft)] px-4 py-3 opacity-60">
                  <span className="text-lg">{TYPE_ICONE[a.type] || "🔔"}</span>
                  <p className="min-w-0 flex-1 truncate text-sm">{a.message}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
