"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  TrendingUp, TrendingDown, Wallet,
  ArrowUpRight, ArrowDownRight, Plus,
  Bell, Sun, Package, Users, CreditCard, TrendingUp as Trend,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import { transactions as mockTransactions, creditScore } from "@/lib/mock-data";
import {
  getStoredTransactions, getMerchantInfo, isOnboarded,
  computeSummary, computeMonthlyEvolution,
  getAlertes, getCaisseAujourdhui, getCredits, getStocks,
} from "@/lib/localStore";
import { formatNombre } from "@/lib/format";

// ── COURBE SVG ───────────────────────────────────────────────
function CourbeSVG({ points }) {
  if (!points || points.length < 2) return null;
  const W=600, H=140, PX=24, PY=16, n=points.length;
  const coords = points.map((p,i) => ({
    x: PX + (i/(n-1)) * (W-PX*2),
    y: PY + (1-p.value/100) * (H-PY*2),
    month: p.month, value: p.value,
  }));
  function smooth(pts) {
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i=0; i<pts.length-1; i++) {
      const cpx = (pts[i].x+pts[i+1].x)/2;
      d += ` C ${cpx} ${pts[i].y}, ${cpx} ${pts[i+1].y}, ${pts[i+1].x} ${pts[i+1].y}`;
    }
    return d;
  }
  const linePath = smooth(coords);
  const fillPath = linePath + ` L ${coords[n-1].x} ${H} L ${coords[0].x} ${H} Z`;
  const maxPoint = coords.reduce((a,b) => a.value>b.value?a:b);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" preserveAspectRatio="none" style={{height:140}}>
      <defs>
        <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="#fed65b" stopOpacity="0.35"/>
          <stop offset="100%" stopColor="#fed65b" stopOpacity="0.02"/>
        </linearGradient>
      </defs>
      <path d={fillPath} fill="url(#grad)"/>
      <path d={linePath} fill="none" stroke="#fed65b" strokeWidth="2.5" strokeLinecap="round"/>
      {coords.map((c,i) => <circle key={i} cx={c.x} cy={c.y} r="3.5" fill="#fed65b" stroke="#0d1b2a" strokeWidth="1.5"/>)}
      <g>
        <rect x={Math.min(maxPoint.x-28,W-60)} y={maxPoint.y-26} width="56" height="20" rx="6" fill="#fed65b"/>
        <text x={Math.min(maxPoint.x,W-32)} y={maxPoint.y-12} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0d1b2a">+ haut</text>
      </g>
      {coords.map((c,i) => <text key={i} x={c.x} y={H-2} textAnchor="middle" fontSize="9" fill="rgba(255,255,255,0.5)">{c.month}</text>)}
    </svg>
  );
}

// ── PAGE PRINCIPALE ──────────────────────────────────────────
export default function PageAccueil() {
  const router = useRouter();
  const [merchant, setMerchant]     = useState(null);
  const [summary, setSummary]       = useState({ balance:0, revenue:0, expenses:0 });
  const [evolution, setEvolution]   = useState([]);
  const [dernieresTx, setDernTx]   = useState([]);
  const [caisse, setCaisse]         = useState(null);
  const [nbAlertes, setNbAlertes]   = useState(0);
  const [nbCredits, setNbCredits]   = useState(0);
  const [nbStockBas, setNbStock]    = useState(0);
  const [nbArticles, setNbArticles] = useState(0);
  const [nbCreditsActifs, setNbCA]  = useState(0);
  const [loading, setLoading]       = useState(true);

  const chargerDonnees = useCallback(() => {
    if (!isOnboarded()) { router.replace("/onboarding"); return; }

    const info    = getMerchantInfo();
    const locales = getStoredTransactions();
    const toutes  = [...locales, ...mockTransactions];
    const credits = getCredits();
    const stocks  = getStocks();
    const alertes = getAlertes();

    setMerchant(info);
    setSummary(computeSummary(toutes));
    setEvolution(computeMonthlyEvolution(toutes));
    setDernTx(toutes.slice(0, 4));
    setCaisse(getCaisseAujourdhui(toutes));
    setNbAlertes(alertes.filter(a => a.priorite === "haute").length);
    setNbCredits(credits.filter(c => c.statut === "en_retard").length);
    setNbStock(stocks.filter(s => s.quantite <= s.seuilAlerte).length);
    setNbArticles(stocks.length);
    setNbCA(credits.filter(c => c.statut !== "rembourse").length);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    chargerDonnees();
    window.addEventListener("focus", chargerDonnees);
    return () => window.removeEventListener("focus", chargerDonnees);
  }, [chargerDonnees]);

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-[var(--color-on-surface-soft)]">Chargement...</p>
    </div>
  );

  const prenom  = merchant?.firstName || "Commerçant";
  const positif = summary.balance >= 0;

  return (
    <AppShell title="Tableau de bord">
      <div className="space-y-5 pb-28">

        {/* ── BIENVENUE ── */}
        <section className="fade-in">
          <p className="text-sm text-[var(--color-on-surface-soft)]">Bienvenue,</p>
          <h2 className="font-display text-2xl font-bold">Bonjour, {prenom} 👋</h2>
          {merchant?.businessName && (
            <p className="mt-1 text-sm font-medium text-[var(--color-on-surface-soft)]">{merchant.businessName}</p>
          )}
        </section>

        {/* ── ALERTES URGENTES ── */}
        {(nbAlertes > 0 || nbCredits > 0 || nbStockBas > 0) && (
          <section className="fade-in">
            <Link href="/alertes">
              <div className="flex items-center gap-3 rounded-[var(--radius-card)] border-l-4 border-[var(--color-danger)] bg-[var(--color-danger-bg)] p-4">
                <Bell size={20} className="shrink-0 text-[var(--color-danger)]" />
                <div className="flex-1 min-w-0">
                  <p className="font-display font-bold text-[var(--color-danger)]">
                    {nbAlertes} alerte(s) urgente(s)
                  </p>
                  <p className="text-xs text-[var(--color-on-surface-soft)] truncate">
                    {nbCredits > 0 && `${nbCredits} crédit(s) en retard`}
                    {nbCredits > 0 && nbStockBas > 0 && " · "}
                    {nbStockBas > 0 && `${nbStockBas} stock(s) faible(s)`}
                  </p>
                </div>
                <ArrowUpRight size={18} className="shrink-0 text-[var(--color-danger)]" />
              </div>
            </Link>
          </section>
        )}

        {/* ── CAISSE DU JOUR ── */}
        {caisse && (
          <section className="fade-in">
            <Link href="/caisse">
              <div className="flex items-center gap-4 rounded-[var(--radius-card)] bg-[var(--color-primary)] p-4 text-white shadow-[var(--shadow-soft)]">
                <Sun size={22} className="shrink-0 text-[var(--color-secondary-light)]" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white/60">Caisse du jour</p>
                  <p className="font-display text-xl font-bold">
                    {caisse.solde >= 0 ? "+" : ""}{formatNombre(caisse.solde)}{" "}
                    <span className="text-sm font-normal text-white/70">FCFA</span>
                  </p>
                  <p className="text-xs text-white/50 truncate">
                    +{formatNombre(caisse.encaisse)} encaissé · -{formatNombre(caisse.depense)} dépensé
                  </p>
                </div>
                <ArrowUpRight size={18} className="shrink-0 text-white/60" />
              </div>
            </Link>
          </section>
        )}

        {/* ── SOLDE GLOBAL ── */}
        <section className="fade-in">
          <div className="relative overflow-hidden rounded-[var(--radius-card-lg)] bg-[var(--color-primary)] p-6 text-white shadow-[var(--shadow-card)]">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[var(--color-secondary)]/10 blur-3xl"/>
            <div className="relative flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-widest text-white/60">Solde / Bénéfice net</p>
                <h3 className={`mt-1 font-display text-3xl font-bold ${!positif?"text-red-300":""}`}>
                  {formatNombre(summary.balance)}{" "}
                  <span className="text-[var(--color-secondary-light)]">FCFA</span>
                </h3>
              </div>
              <div className="rounded-[var(--radius-button)] bg-[var(--color-secondary-light)] p-2 text-[var(--color-primary)]">
                <Wallet size={22}/>
              </div>
            </div>
            <div className={`relative mt-4 flex items-center gap-2 ${positif?"text-[var(--color-secondary-light)]":"text-red-300"}`}>
              {positif ? <TrendingUp size={18}/> : <TrendingDown size={18}/>}
              <span className="text-sm font-medium">
                {positif ? "Activité bénéficiaire" : "Dépenses supérieures aux revenus"}
              </span>
            </div>
          </div>
        </section>

        {/* ── REVENUS / DÉPENSES ── */}
        <section className="fade-in grid grid-cols-2 gap-4">
          <Card className="border-l-4 border-[var(--color-success)]">
            <p className="text-xs text-[var(--color-on-surface-soft)]">Revenus totaux</p>
            <p className="mt-1 font-display text-xl font-bold">{formatNombre(summary.revenue)}</p>
            <p className="text-xs font-bold text-[var(--color-success)]">FCFA</p>
          </Card>
          <Card className="border-l-4 border-[var(--color-danger)]">
            <p className="text-xs text-[var(--color-on-surface-soft)]">Dépenses totales</p>
            <p className="mt-1 font-display text-xl font-bold">{formatNombre(summary.expenses)}</p>
            <p className="text-xs font-bold text-[var(--color-danger)]">FCFA</p>
          </Card>
        </section>

        {/* ── ACCÈS RAPIDE COMMERCE ── */}
        <section className="fade-in">
          <h3 className="mb-3 font-display text-lg font-bold">Mon commerce</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { href:"/credits",      label:"Crédits clients",  icon:CreditCard, sub:`${nbCreditsActifs} actif(s)`,  color:"bg-[var(--color-warning-bg)] text-[var(--color-warning)]"  },
              { href:"/stocks",       label:"Stocks",            icon:Package,    sub:`${nbArticles} article(s)`,     color:"bg-[var(--color-info-bg)] text-[var(--color-info)]"         },
              { href:"/fournisseurs", label:"Fournisseurs",      icon:Users,      sub:"Gérer mes achats",             color:"bg-[var(--color-surface-soft)] text-[var(--color-primary)]" },
              { href:"/rentabilite",  label:"Rentabilité",       icon:Trend,      sub:"Produits rentables",           color:"bg-[var(--color-success-bg)] text-[var(--color-success)]"  },
            ].map(({href, label, icon:Icon, sub, color}) => (
              <Link key={href} href={href}>
                <Card className="flex flex-col gap-2 transition-transform active:scale-[0.98]">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] ${color}`}>
                    <Icon size={20}/>
                  </div>
                  <p className="font-display text-sm font-bold">{label}</p>
                  <p className="text-xs text-[var(--color-on-surface-soft)]">{sub}</p>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        {/* ── SCORE DE CONFIANCE ── */}
        <section className="fade-in">
          <Link href="/score-credit">
            <Card className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold">Confiance financière</h3>
                <p className="mt-1 font-semibold text-[var(--color-success)]">{creditScore.label}</p>
                <p className="mt-1 text-xs text-[var(--color-on-surface-soft)]">Éligibilité au crédit optimale.</p>
              </div>
              <div className="flex flex-col items-center">
                <span className="font-display text-2xl font-bold text-[var(--color-primary)]">{creditScore.value}</span>
                <span className="text-xs text-[var(--color-on-surface-soft)]">/{creditScore.max}</span>
              </div>
            </Card>
          </Link>
        </section>

        {/* ── GRAPHIQUE ÉVOLUTION ── */}
        {evolution.length > 1 && (
          <section className="fade-in">
            <div className="overflow-hidden rounded-[var(--radius-card-lg)] bg-[var(--color-primary)] shadow-[var(--shadow-card)]">
              <div className="flex items-start justify-between px-6 pt-6">
                <div>
                  <h3 className="font-display text-lg font-bold text-white">Évolution des revenus</h3>
                  <p className="text-xs text-white/50">6 derniers mois · mis à jour en direct</p>
                </div>
                <div className="text-right">
                  <p className="font-display text-lg font-bold text-[var(--color-secondary-light)]">{formatNombre(summary.revenue)}</p>
                  <p className="text-[10px] text-white/50">FCFA total</p>
                </div>
              </div>
              <div className="mt-4 px-2 pb-3"><CourbeSVG points={evolution}/></div>
            </div>
          </section>
        )}

        {/* ── DERNIÈRES TRANSACTIONS ── */}
        <section className="fade-in">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">Dernières opérations</h3>
            <Link href="/transactions" className="text-sm font-bold text-[var(--color-secondary)]">Voir tout</Link>
          </div>
          {dernieresTx.length === 0 ? (
            <Card className="py-10 text-center">
              <p className="text-3xl">📋</p>
              <p className="mt-3 font-semibold">Aucune opération enregistrée</p>
              <p className="mt-1 text-sm text-[var(--color-on-surface-soft)]">Appuyez sur + pour commencer.</p>
            </Card>
          ) : (
            <div className="space-y-2">
              {dernieresTx.map((t) => {
                const estRevenu = t.type === "revenu";
                return (
                  <div key={t.id} className="flex items-center gap-3 rounded-[var(--radius-card)] bg-[var(--color-surface)] px-4 py-3 shadow-[var(--shadow-soft)]">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${estRevenu?"bg-[var(--color-success-bg)] text-[var(--color-success)]":"bg-[var(--color-danger-bg)] text-[var(--color-danger)]"}`}>
                      {estRevenu?<ArrowUpRight size={18}/>:<ArrowDownRight size={18}/>}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{t.label}</p>
                      <p className="truncate text-xs text-[var(--color-on-surface-soft)]">{t.date}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className={`text-sm font-bold ${estRevenu?"text-[var(--color-success)]":"text-[var(--color-danger)]"}`}>
                        {estRevenu?"+":"-"}{new Intl.NumberFormat("fr-FR").format(Math.abs(t.amount))}
                      </p>
                      <p className="text-[10px] text-[var(--color-outline)]">FCFA</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

      </div>

      <Link href="/nouvelle-operation"
        className="fixed bottom-28 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-secondary)] text-[var(--color-primary)] shadow-[var(--shadow-card)] transition-transform active:scale-95 md:bottom-10 md:right-10">
        <Plus size={26}/>
      </Link>
    </AppShell>
  );
}
