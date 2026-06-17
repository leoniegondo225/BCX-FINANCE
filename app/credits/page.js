"use client";

import { useEffect, useState } from "react";
import {
  Clock, CheckCircle, Plus, X, ChevronDown, ChevronUp,
  Phone, User, ShoppingBag, CreditCard, AlertTriangle,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import Badge from "@/components/Badge";
import {
  getCredits, addCredit, ajouterPaiementCredit,
} from "@/lib/creditsStore";

/*
  ============================================================
  PAGE : Crédits clients ("/credits")

  Fonctionnement complet :
  - Enregistrer un client + montant + description + échéance
  - Voir combien il a payé, combien il reste
  - Enregistrer un paiement partiel (ex: a payé 10 000 sur 25 000)
  - Enregistrer un paiement total (solde)
  - Voir l'historique de tous ses paiements
  - Statut calculé automatiquement :
      · Remboursé    → tout est payé
      · En retard    → date dépassée et pas tout payé
      · En attente   → dans les délais, pas encore payé
  ============================================================
*/

function fmt(n) { return new Intl.NumberFormat("fr-FR").format(Math.abs(n)); }

function dateFr(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("fr-FR", { day:"numeric", month:"short", year:"numeric" });
}

const STATUT_BADGE = {
  en_attente: { text:"En attente", color:"warning" },
  en_retard:  { text:"En retard",  color:"danger"  },
  rembourse:  { text:"Remboursé",  color:"success" },
};

// Barre de progression du remboursement
function BarreProgression({ montant, montantPaye }) {
  const pct = montant > 0 ? Math.min(100, Math.round((montantPaye / montant) * 100)) : 0;
  const couleur = pct >= 100 ? "var(--color-success)" : pct >= 50 ? "var(--color-warning)" : "var(--color-danger)";
  return (
    <div className="mt-2">
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="text-[var(--color-on-surface-soft)]">Remboursement</span>
        <span className="font-bold" style={{ color: couleur }}>{pct}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-surface-strong)]">
        <div className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: couleur }} />
      </div>
    </div>
  );
}

export default function PageCredits() {
  const [credits, setCredits]       = useState([]);
  const [filtre, setFiltre]         = useState("actif");
  const [showForm, setShowForm]     = useState(false);   // formulaire nouveau crédit
  const [ouvert, setOuvert]         = useState(null);    // id du crédit déplié
  const [showPaiement, setPaiement] = useState(null);    // id du crédit en cours de paiement
  const [paiementForm, setPForm]    = useState({ montant: "", note: "", type: "partiel" });
  const [form, setForm]             = useState({
    client: "", telephone: "", description: "", montant: "", dateEcheance: "",
  });

  function charger() { setCredits(getCredits()); }
  useEffect(() => { charger(); }, []);

  // ── Totaux ────────────────────────────────────────────────
  const totalDu       = credits.filter(c => c.statut !== "rembourse").reduce((s,c) => s + c.resteADu, 0);
  const totalRetard   = credits.filter(c => c.statut === "en_retard").reduce((s,c)  => s + c.resteADu, 0);
  const totalEncaisse = credits.reduce((s,c) => s + c.montantPaye, 0);

  // ── Filtrage ──────────────────────────────────────────────
  const affichés = {
    actif:     credits.filter(c => c.statut !== "rembourse"),
    retard:    credits.filter(c => c.statut === "en_retard"),
    rembourse: credits.filter(c => c.statut === "rembourse"),
    tout:      credits,
  }[filtre] || credits;

  // ── Nouveau crédit ─────────────────────────────────────────
  function handleSubmit(e) {
    e.preventDefault();
    addCredit({
      client:       form.client.trim(),
      telephone:    form.telephone.trim(),
      description:  form.description.trim(),
      montant:      Number(form.montant),
      dateVente:    new Date().toISOString().slice(0, 10),
      dateEcheance: form.dateEcheance || new Date().toISOString().slice(0, 10),
    });
    setForm({ client:"", telephone:"", description:"", montant:"", dateEcheance:"" });
    setShowForm(false);
    charger();
  }

  // ── Enregistrer un paiement ────────────────────────────────
  function handlePaiement(e, credit) {
    e.preventDefault();
    const montantSaisi = Number(paiementForm.montant);
    const montant = paiementForm.type === "solde" ? credit.resteADu : montantSaisi;
    if (montant <= 0) return;
    ajouterPaiementCredit(credit.id, montant, paiementForm.note);
    setPForm({ montant:"", note:"", type:"partiel" });
    setPaiement(null);
    charger();
  }

  return (
    <AppShell title="Crédits clients">
      <div className="space-y-5 pb-28">

        {/* ── TOTAUX ── */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-[var(--radius-card)] bg-[var(--color-danger-bg)] p-3 text-center">
            <p className="text-[10px] text-[var(--color-on-surface-soft)]">Reste à encaisser</p>
            <p className="font-display text-sm font-bold text-[var(--color-danger)]">{fmt(totalDu)}</p>
            <p className="text-[10px] text-[var(--color-danger)]">FCFA</p>
          </div>
          <div className="rounded-[var(--radius-card)] bg-[var(--color-warning-bg)] p-3 text-center">
            <p className="text-[10px] text-[var(--color-on-surface-soft)]">En retard</p>
            <p className="font-display text-sm font-bold text-[var(--color-warning)]">{fmt(totalRetard)}</p>
            <p className="text-[10px] text-[var(--color-warning)]">FCFA</p>
          </div>
          <div className="rounded-[var(--radius-card)] bg-[var(--color-success-bg)] p-3 text-center">
            <p className="text-[10px] text-[var(--color-on-surface-soft)]">Encaissé</p>
            <p className="font-display text-sm font-bold text-[var(--color-success)]">{fmt(totalEncaisse)}</p>
            <p className="text-[10px] text-[var(--color-success)]">FCFA</p>
          </div>
        </div>

        {/* ── FILTRES ── */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[
            ["actif",     "Actifs"],
            ["retard",    "En retard"],
            ["rembourse", "Remboursés"],
            ["tout",      "Tous"],
          ].map(([id, label]) => (
            <button key={id} onClick={() => setFiltre(id)}
              className={`shrink-0 rounded-[var(--radius-pill)] px-4 py-2 text-sm font-semibold transition-all ${filtre === id ? "bg-[var(--color-primary)] text-white" : "bg-[var(--color-surface)] text-[var(--color-on-surface-soft)] shadow-sm"}`}>
              {label}
            </button>
          ))}
        </div>

        {/* ── LISTE ── */}
        {affichés.length === 0 ? (
          <Card className="py-10 text-center">
            <p className="text-3xl">🤝</p>
            <p className="mt-3 font-display font-bold">Aucun crédit dans cette catégorie</p>
            <p className="mt-1 text-sm text-[var(--color-on-surface-soft)]">
              Appuyez sur + pour enregistrer une vente à crédit.
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {affichés.map((c) => {
              const badge    = STATUT_BADGE[c.statut];
              const estOuvert  = ouvert === c.id;
              const estPaiement= showPaiement === c.id;

              return (
                <Card key={c.id} className={
                  c.statut === "en_retard"  ? "border-l-4 border-[var(--color-danger)]"  :
                  c.statut === "rembourse"  ? "border-l-4 border-[var(--color-success)]" :
                  "border-l-4 border-[var(--color-warning)]"
                }>

                  {/* ── EN-TÊTE DU CRÉDIT ── */}
                  <button className="flex w-full items-start justify-between gap-3 text-left"
                    onClick={() => setOuvert(estOuvert ? null : c.id)}>
                    <div className="min-w-0 flex-1">
                      {/* Nom + statut */}
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-display font-bold">{c.client}</p>
                        <Badge text={badge.text} color={badge.color} />
                      </div>

                      {/* Téléphone */}
                      {c.telephone && (
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-[var(--color-outline)]">
                          <Phone size={11} /> {c.telephone}
                        </p>
                      )}

                      {/* Description */}
                      {c.description && (
                        <p className="mt-0.5 text-xs text-[var(--color-on-surface-soft)]">
                          🛍 {c.description}
                        </p>
                      )}

                      {/* Montants */}
                      <div className="mt-2 flex flex-wrap items-baseline gap-3">
                        <div>
                          <span className="text-xs text-[var(--color-on-surface-soft)]">Total : </span>
                          <span className="font-display font-bold">{fmt(c.montant)} FCFA</span>
                        </div>
                        {c.montantPaye > 0 && (
                          <div>
                            <span className="text-xs text-[var(--color-success)]">Payé : +{fmt(c.montantPaye)} FCFA</span>
                          </div>
                        )}
                        {c.resteADu > 0 && (
                          <div>
                            <span className="text-xs font-bold text-[var(--color-danger)]">Reste : {fmt(c.resteADu)} FCFA</span>
                          </div>
                        )}
                      </div>

                      {/* Barre de progression */}
                      <BarreProgression montant={c.montant} montantPaye={c.montantPaye} />

                      {/* Échéance */}
                      <p className="mt-2 flex items-center gap-1 text-xs text-[var(--color-outline)]">
                        <Clock size={11} /> Échéance : {dateFr(c.dateEcheance)}
                      </p>
                    </div>

                    {/* Chevron */}
                    <div className="shrink-0 text-[var(--color-outline)]">
                      {estOuvert ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </div>
                  </button>

                  {/* ── DÉTAILS DÉPLIÉS ── */}
                  {estOuvert && (
                    <div className="mt-4 space-y-4 border-t border-[var(--color-surface-strong)] pt-4">

                      {/* Historique des paiements */}
                      {c.paiements.length > 0 ? (
                        <div>
                          <p className="mb-2 text-xs font-bold text-[var(--color-on-surface-soft)]">
                            Historique des paiements
                          </p>
                          <div className="space-y-1">
                            {c.paiements.map((p, i) => (
                              <div key={i} className="flex items-center justify-between rounded-[var(--radius-button)] bg-[var(--color-success-bg)] px-3 py-2">
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-[var(--color-success)]">+{fmt(p.montant)} FCFA</p>
                                  {p.note && <p className="text-[10px] text-[var(--color-on-surface-soft)] truncate">{p.note}</p>}
                                </div>
                                <p className="ml-2 shrink-0 text-[10px] text-[var(--color-outline)]">{dateFr(p.date)}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-[var(--color-outline)]">Aucun paiement enregistré.</p>
                      )}

                      {/* Formulaire de paiement */}
                      {c.statut !== "rembourse" && (
                        <>
                          {estPaiement ? (
                            <form onSubmit={e => handlePaiement(e, c)}
                              className="rounded-[var(--radius-card)] bg-[var(--color-surface-soft)] p-4 space-y-3">
                              <p className="font-display font-bold">Enregistrer un paiement</p>

                              {/* Type de paiement */}
                              <div className="grid grid-cols-2 gap-2">
                                <button type="button"
                                  onClick={() => setPForm(p => ({...p, type:"partiel"}))}
                                  className={`rounded-[var(--radius-button)] py-2 text-sm font-semibold transition-all ${paiementForm.type === "partiel" ? "bg-[var(--color-primary)] text-white" : "bg-[var(--color-surface)] text-[var(--color-on-surface-soft)]"}`}>
                                  Montant précis
                                </button>
                                <button type="button"
                                  onClick={() => setPForm(p => ({...p, type:"solde"}))}
                                  className={`rounded-[var(--radius-button)] py-2 text-sm font-semibold transition-all ${paiementForm.type === "solde" ? "bg-[var(--color-success)] text-white" : "bg-[var(--color-surface)] text-[var(--color-on-surface-soft)]"}`}>
                                  Tout payer ({fmt(c.resteADu)} FCFA)
                                </button>
                              </div>

                              {/* Montant (seulement si paiement partiel) */}
                              {paiementForm.type === "partiel" && (
                                <div>
                                  <label className="mb-1 block text-xs font-semibold">
                                    Montant payé (FCFA) — Reste : {fmt(c.resteADu)} FCFA
                                  </label>
                                  <input required type="number" min="1" max={c.resteADu}
                                    placeholder={`Max : ${fmt(c.resteADu)} FCFA`}
                                    value={paiementForm.montant}
                                    onChange={e => setPForm(p => ({...p, montant:e.target.value}))}
                                    className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-primary)]" />
                                </div>
                              )}

                              {/* Note optionnelle */}
                              <div>
                                <label className="mb-1 block text-xs font-semibold">
                                  Note (facultatif)
                                </label>
                                <input type="text" placeholder='Ex: "Payé en espèces au marché"'
                                  value={paiementForm.note}
                                  onChange={e => setPForm(p => ({...p, note:e.target.value}))}
                                  className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-primary)]" />
                              </div>

                              <div className="flex gap-2">
                                <button type="submit"
                                  className="flex-1 rounded-[var(--radius-button)] bg-[var(--color-success)] py-3 font-display font-bold text-white">
                                  ✅ Confirmer
                                </button>
                                <button type="button" onClick={() => setPaiement(null)}
                                  className="rounded-[var(--radius-button)] bg-[var(--color-surface-strong)] px-4 py-3 text-sm">
                                  Annuler
                                </button>
                              </div>
                            </form>
                          ) : (
                            <button onClick={() => { setPaiement(c.id); setPForm({montant:"",note:"",type:"partiel"}); }}
                              className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-primary)] py-3 font-display font-bold text-white">
                              <CreditCard size={18} />
                              Enregistrer un paiement
                            </button>
                          )}
                        </>
                      )}

                      {/* Badge "Tout remboursé" */}
                      {c.statut === "rembourse" && (
                        <div className="flex items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-success-bg)] py-3">
                          <CheckCircle size={18} className="text-[var(--color-success)]" />
                          <span className="font-bold text-[var(--color-success)]">Crédit entièrement remboursé</span>
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}

        {/* ── FORMULAIRE NOUVEAU CRÉDIT ── */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
            onClick={() => setShowForm(false)}>
            <div className="w-full max-w-md rounded-t-[var(--radius-card-lg)] bg-white p-6"
              onClick={e => e.stopPropagation()}>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-lg font-bold">Nouvelle vente à crédit</h3>
                <button onClick={() => setShowForm(false)}><X size={22} /></button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">

                {/* Nom du client */}
                <div>
                  <label className="mb-1 flex items-center gap-1 text-sm font-semibold">
                    <User size={14} /> Nom du client *
                  </label>
                  <input required type="text" value={form.client}
                    onChange={e => setForm(p => ({...p, client:e.target.value}))}
                    placeholder="Ex: Mme Koné Fatoumata"
                    className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--color-primary)]" />
                </div>

                {/* Téléphone */}
                <div>
                  <label className="mb-1 flex items-center gap-1 text-sm font-semibold">
                    <Phone size={14} /> Téléphone{" "}
                    <span className="font-normal text-[var(--color-outline)]">(pour relancer)</span>
                  </label>
                  <input type="tel" value={form.telephone}
                    onChange={e => setForm(p => ({...p, telephone:e.target.value}))}
                    placeholder="Ex: 07 00 11 22 33"
                    className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--color-primary)]" />
                </div>

                {/* Ce qu'il a acheté */}
                <div>
                  <label className="mb-1 flex items-center gap-1 text-sm font-semibold">
                    <ShoppingBag size={14} /> Ce qu'il a pris{" "}
                    <span className="font-normal text-[var(--color-outline)]">(facultatif)</span>
                  </label>
                  <input type="text" value={form.description}
                    onChange={e => setForm(p => ({...p, description:e.target.value}))}
                    placeholder="Ex: 3 pagnes wax + 1 broderie"
                    className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--color-primary)]" />
                </div>

                {/* Montant total dû */}
                <div>
                  <label className="mb-1 flex items-center gap-1 text-sm font-semibold">
                    <CreditCard size={14} /> Montant total dû (FCFA) *
                  </label>
                  <input required type="number" min="1" value={form.montant}
                    onChange={e => setForm(p => ({...p, montant:e.target.value}))}
                    placeholder="Ex: 35 000"
                    className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--color-primary)]" />
                </div>

                {/* Date de remboursement prévue */}
                <div>
                  <label className="mb-1 flex items-center gap-1 text-sm font-semibold">
                    <Clock size={14} /> Date de remboursement prévue
                  </label>
                  <input type="date" value={form.dateEcheance}
                    onChange={e => setForm(p => ({...p, dateEcheance:e.target.value}))}
                    className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--color-primary)]" />
                </div>

                <button type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-primary)] py-4 font-display font-bold text-white">
                  Enregistrer le crédit
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Bouton + flottant */}
        <button onClick={() => setShowForm(true)}
          className="fixed bottom-28 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-secondary)] text-[var(--color-primary)] shadow-[var(--shadow-card)] transition-transform active:scale-95 md:bottom-10 md:right-10">
          <Plus size={26} />
        </button>

      </div>
    </AppShell>
  );
}
