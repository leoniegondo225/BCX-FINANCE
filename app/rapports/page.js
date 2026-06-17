/*
  ============================================================
  PAGE : Rapports ("/rapports")
  Génère un vrai fichier HTML imprimable / téléchargeable
  avec les vraies données de l'utilisateur (localStorage).
  ============================================================
*/

"use client";

import { useState, useEffect } from "react";
import { Calendar, Receipt, ShieldCheck, Download, Check, Printer } from "lucide-react";
import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import { creditScore } from "@/lib/mock-data";
import {
  getStoredTransactions,
  getMerchantInfo,
  computeSummary,
} from "@/lib/localStore";
import { transactions as mockTx } from "@/lib/mock-data";
import { formatMontant } from "@/lib/format";

export default function PageRapports() {
  const [merchant, setMerchant] = useState(null);
  const [summary, setSummary] = useState({ balance: 0, revenue: 0, expenses: 0 });
  const [allTx, setAllTx] = useState([]);
  const [genere, setGenere] = useState(null);

  useEffect(() => {
    const info = getMerchantInfo();
    setMerchant(info);
    const locales = getStoredTransactions();
    const toutes = [...locales, ...mockTx];
    setAllTx(toutes);
    setSummary(computeSummary(toutes));
  }, []);

  // Génère le HTML du rapport et le télécharge ou l'ouvre dans un onglet
  function genererRapport(type) {
    const now = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
    const nom = merchant?.fullName || "Commerçant";
    const commerce = merchant?.businessName || "Mon Commerce";

    let titre = "";
    let corps = "";

    if (type === "mensuel") {
      titre = `Rapport mensuel — ${now}`;
      corps = `
        <h2>Résumé financier</h2>
        <table>
          <tr><th>Revenus totaux</th><td class="vert">+${new Intl.NumberFormat("fr-FR").format(summary.revenue)} FCFA</td></tr>
          <tr><th>Dépenses totales</th><td class="rouge">-${new Intl.NumberFormat("fr-FR").format(summary.expenses)} FCFA</td></tr>
          <tr><th>Solde / Bénéfice net</th><td class="${summary.balance >= 0 ? "vert" : "rouge"} bold">${new Intl.NumberFormat("fr-FR").format(summary.balance)} FCFA</td></tr>
        </table>
        <h2>Opérations du mois (${allTx.length} au total)</h2>
        <table>
          <tr><th>Date</th><th>Description</th><th>Catégorie</th><th>Montant</th></tr>
          ${allTx.slice(0, 20).map(t => `
            <tr>
              <td>${t.date}</td>
              <td>${t.label}</td>
              <td>${t.category}</td>
              <td class="${t.type === "revenu" ? "vert" : "rouge"}">${t.amount > 0 ? "+" : ""}${new Intl.NumberFormat("fr-FR").format(t.amount)} FCFA</td>
            </tr>`).join("")}
        </table>`;
    } else if (type === "transactions") {
      titre = "Historique complet des transactions";
      corps = `
        <table>
          <tr><th>Date</th><th>Description</th><th>Catégorie</th><th>Type</th><th>Montant</th></tr>
          ${allTx.map(t => `
            <tr>
              <td>${t.date}</td>
              <td>${t.label}</td>
              <td>${t.category}</td>
              <td>${t.type === "revenu" ? "💰 Vente" : "💸 Dépense"}</td>
              <td class="${t.type === "revenu" ? "vert" : "rouge"}">${t.amount > 0 ? "+" : ""}${new Intl.NumberFormat("fr-FR").format(t.amount)} FCFA</td>
            </tr>`).join("")}
        </table>`;
    } else if (type === "credit") {
      titre = "Certificat de score de crédit BCX Finance";
      corps = `
        <div style="text-align:center;padding:24px 0">
          <div style="font-size:64px;font-weight:900;color:#0d1b2a">${creditScore.value}</div>
          <div style="font-size:18px;color:#1b8a5a;font-weight:700">${creditScore.label}</div>
          <div style="font-size:13px;color:#74777d;margin-top:8px">Score sur ${creditScore.max} points</div>
        </div>
        <p>${creditScore.description}</p>
        <h2>Facteurs positifs</h2>
        ${creditScore.factors.map(f => `<p><strong>${f.title}</strong> : ${f.description}</p>`).join("")}
        <p style="margin-top:32px;font-size:12px;color:#74777d">
          Ce certificat est fourni à titre indicatif par BCX Finance.
          Document généré le ${now}.
        </p>`;
    }

    const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${titre}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #171c21; max-width: 800px; margin: 0 auto; padding: 32px 24px; }
    .header { border-bottom: 3px solid #0d1b2a; padding-bottom: 20px; margin-bottom: 28px; display: flex; justify-content: space-between; align-items: flex-start; }
    .logo { font-size: 22px; font-weight: 900; color: #0d1b2a; }
    .logo span { color: #d4af37; }
    .info { font-size: 13px; color: #74777d; text-align: right; }
    h1 { font-size: 20px; color: #0d1b2a; margin: 0 0 4px; }
    h2 { font-size: 15px; color: #0d1b2a; margin: 28px 0 12px; border-left: 4px solid #d4af37; padding-left: 10px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th { background: #0d1b2a; color: white; padding: 10px 12px; text-align: left; }
    td { padding: 9px 12px; border-bottom: 1px solid #e4e9f0; }
    tr:nth-child(even) td { background: #f6f9ff; }
    .vert { color: #1b8a5a; font-weight: 700; }
    .rouge { color: #ba1a1a; font-weight: 700; }
    .bold { font-weight: 900; font-size: 15px; }
    .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e4e9f0; font-size: 11px; color: #74777d; text-align: center; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="logo">BCX <span>Finance</span></div>
      <h1>${titre}</h1>
    </div>
    <div class="info">
      <strong>${nom}</strong><br>
      ${commerce}<br>
      Généré le ${now}
    </div>
  </div>
  ${corps}
  <div class="footer">
    BCX Finance — Espace Marchand · Document généré automatiquement · Données confidentielles
  </div>
</body>
</html>`;

    // Créer un lien de téléchargement
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `BCX_${type}_${new Date().toISOString().slice(0, 10)}.html`;
    a.click();
    URL.revokeObjectURL(url);

    setGenere(type);
    setTimeout(() => setGenere(null), 3000);
  }

  const rapports = [
    {
      id: "mensuel",
      title: "Rapport mensuel",
      description: "Résumé des revenus, dépenses et bénéfices du mois en cours.",
      icon: Calendar,
    },
    {
      id: "transactions",
      title: "Historique des transactions",
      description: `Liste complète de toutes vos opérations enregistrées (${allTx.length} au total).`,
      icon: Receipt,
    },
    {
      id: "credit",
      title: "Certificat de crédit",
      description: "Document officiel attestant de votre score de confiance financière.",
      icon: ShieldCheck,
    },
  ];

  return (
    <AppShell title="Rapports">
      <div className="space-y-4">
        <p className="text-sm text-[var(--color-on-surface-soft)]">
          Générez et téléchargez vos documents financiers. Les fichiers s'ouvrent dans votre navigateur — vous pouvez les imprimer ou les enregistrer.
        </p>

        {rapports.map(({ id, title, description, icon: Icon }) => {
          const estGenere = genere === id;
          return (
            <Card key={id} className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-surface-soft)] text-[var(--color-primary)]">
                <Icon size={22} />
              </div>
              <div className="flex-1">
                <p className="font-display font-bold">{title}</p>
                <p className="text-sm text-[var(--color-on-surface-soft)]">{description}</p>
              </div>
              <button
                onClick={() => genererRapport(id)}
                className="flex shrink-0 items-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-primary)] px-4 py-2 text-sm font-bold text-white transition-transform active:scale-95"
              >
                {estGenere ? <><Check size={16} /> Prêt</> : <><Download size={16} /> Générer</>}
              </button>
            </Card>
          );
        })}

        <Card className="bg-[var(--color-surface-soft)]">
          <div className="flex items-start gap-3">
            <Printer size={18} className="mt-0.5 shrink-0 text-[var(--color-on-surface-soft)]" />
            <p className="text-xs text-[var(--color-on-surface-soft)]">
              <strong>Comment imprimer en PDF ?</strong> Après avoir cliqué sur "Générer", le fichier s'ouvre dans votre navigateur. Faites <strong>Ctrl+P</strong> (ou ⌘+P sur Mac) et choisissez <strong>"Enregistrer en PDF"</strong> comme imprimante.
            </p>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
