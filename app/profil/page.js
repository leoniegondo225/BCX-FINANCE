/*
  ============================================================
  PAGE : Profil ("/profil")
  Affiche les infos réelles du commerçant (localStorage)
  + liens vers toutes les sections utiles.
  ============================================================
*/

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileBarChart, FileText, CreditCard, Settings, HelpCircle,
  ChevronRight, LogOut, Edit3, Trash2,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import Avatar from "@/components/Avatar";
import { getMerchantInfo } from "@/lib/localStore";
import { computeSummary } from "@/lib/localStore";
import { getStoredTransactions } from "@/lib/localStore";
import { transactions as mockTx } from "@/lib/mock-data";
import { formatNombre } from "@/lib/format";

const LINKS = [
  { href: "/rapports",     label: "Rapports & export PDF",  icon: FileBarChart },
  { href: "/documents",    label: "Mes documents",          icon: FileText     },
  { href: "/score-credit", label: "Score de crédit",        icon: CreditCard   },
  { href: "#",             label: "Aide & support",         icon: HelpCircle   },
];

export default function PageProfil() {
  const router = useRouter();
  const [merchant, setMerchant] = useState(null);
  const [summary, setSummary] = useState({ balance: 0, revenue: 0, expenses: 0 });
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const info = getMerchantInfo();
    setMerchant(info);
    const toutes = [...getStoredTransactions(), ...mockTx];
    setSummary(computeSummary(toutes));
  }, []);

  function handleReset() {
    if (!confirmReset) { setConfirmReset(true); return; }
    // Effacer toutes les données locales et repartir de zéro
    localStorage.clear();
    router.replace("/onboarding");
  }

  if (!merchant) return null;

  return (
    <AppShell title="Profil">
      <div className="space-y-5">

        {/* ── CARTE COMMERÇANT ── */}
        <section className="fade-in">
          <Card>
            <div className="flex items-center gap-4">
              <Avatar initials={merchant.initials} size={60} />
              <div className="flex-1">
                <p className="font-display text-lg font-bold">{merchant.fullName}</p>
                <p className="text-sm text-[var(--color-on-surface-soft)]">{merchant.businessName}</p>
                <p className="text-xs text-[var(--color-outline)]">{merchant.role} · {merchant.city}</p>
              </div>
              <Link href="/onboarding" className="rounded-[var(--radius-button)] bg-[var(--color-surface-soft)] p-2 text-[var(--color-on-surface-soft)]">
                <Edit3 size={18} />
              </Link>
            </div>
          </Card>
        </section>

        {/* ── STATS RAPIDES ── */}
        <section className="fade-in grid grid-cols-3 gap-3">
          {[
            { label: "Revenus", value: formatNombre(summary.revenue), color: "text-[var(--color-success)]" },
            { label: "Dépenses", value: formatNombre(summary.expenses), color: "text-[var(--color-danger)]" },
            { label: "Solde net", value: formatNombre(summary.balance), color: summary.balance >= 0 ? "text-[var(--color-primary)]" : "text-[var(--color-danger)]" },
          ].map((s) => (
            <Card key={s.label} className="text-center">
              <p className={`font-display text-lg font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-[var(--color-on-surface-soft)]">{s.label}</p>
            </Card>
          ))}
        </section>

        {/* ── LIENS RAPIDES ── */}
        <section className="fade-in space-y-2">
          {LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <Link key={link.label} href={link.href}>
                <Card className="flex items-center justify-between transition-transform active:scale-[0.99]">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-surface-soft)] text-[var(--color-primary)]">
                      <Icon size={18} />
                    </div>
                    <span className="font-medium">{link.label}</span>
                  </div>
                  <ChevronRight size={18} className="text-[var(--color-outline)]" />
                </Card>
              </Link>
            );
          })}
        </section>

        {/* ── RÉINITIALISER (zone dangereuse) ── */}
        <section className="fade-in">
          <Card className="border border-[var(--color-danger-bg)]">
            <h3 className="mb-1 font-display font-bold text-[var(--color-danger)]">Zone de réinitialisation</h3>
            <p className="mb-3 text-xs text-[var(--color-on-surface-soft)]">
              Efface toutes vos données locales (transactions, documents, profil) et repart de zéro. Cette action est irréversible.
            </p>
            <button
              onClick={handleReset}
              className={`flex items-center gap-2 rounded-[var(--radius-button)] px-4 py-2 text-sm font-bold transition-all ${
                confirmReset
                  ? "bg-[var(--color-danger)] text-white"
                  : "bg-[var(--color-danger-bg)] text-[var(--color-danger)]"
              }`}
            >
              <Trash2 size={16} />
              {confirmReset ? "Confirmer la suppression" : "Réinitialiser mes données"}
            </button>
            {confirmReset && (
              <button onClick={() => setConfirmReset(false)} className="mt-2 text-xs text-[var(--color-outline)] underline">
                Annuler
              </button>
            )}
          </Card>
        </section>
      </div>
    </AppShell>
  );
}
