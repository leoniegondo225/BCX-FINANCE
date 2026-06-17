/*
  ============================================================
  PAGE : Nouvelle opération ("/nouvelle-operation")
  Formulaire unifié pour enregistrer une vente ou une dépense.
  NOUVEAU : note vocale → remplit les champs automatiquement.
  ============================================================
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ArrowDownRight, Check } from "lucide-react";
import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import VoiceInput from "@/components/VoiceInput";
import { expenseCategories } from "@/lib/mock-data";
import { addStoredTransaction } from "@/lib/localStore";

const CATEGORIES_REVENU = [
  { id: "vente_boutique", label: "Vente en boutique" },
  { id: "vente_marche",   label: "Vente au marché" },
  { id: "mobile_money",   label: "Mobile Money (Orange, MTN...)" },
  { id: "vente_gros",     label: "Vente en gros" },
  { id: "service",        label: "Prestation de service" },
  { id: "autre_revenu",   label: "Autre revenu" },
];

export default function PageNouvelleOperation() {
  const router = useRouter();
  const [type, setType] = useState(null);
  const [form, setForm] = useState({
    label: "",
    amount: "",
    category: "",
    date: new Date().toISOString().slice(0, 10),
  });
  const [enregistre, setEnregistre] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSetType(t) {
    setType(t);
    setForm((prev) => ({
      ...prev,
      category: t === "revenu" ? CATEGORIES_REVENU[0].id : expenseCategories[0].id,
      label: "",
      amount: "",
    }));
  }

  // Appelé quand la note vocale est analysée
  function handleVoiceResult(typeDetecte, montantDetecte, descriptionDetectee) {
    if (typeDetecte && typeDetecte !== type) {
      setType(typeDetecte);
      setForm((prev) => ({
        ...prev,
        category: typeDetecte === "revenu" ? CATEGORIES_REVENU[0].id : expenseCategories[0].id,
      }));
    }
    setForm((prev) => ({
      ...prev,
      amount: montantDetecte > 0 ? String(montantDetecte) : prev.amount,
      label: descriptionDetectee && descriptionDetectee.length > 2
        ? descriptionDetectee
        : prev.label,
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const categories = type === "revenu" ? CATEGORIES_REVENU : expenseCategories;
    const cat = categories.find((c) => c.id === form.category);
    const montant = Math.abs(Number(form.amount) || 0);

    const operation = {
      id: `local-${Date.now()}`,
      label: form.label.trim() || (type === "revenu" ? "Vente" : "Dépense"),
      category: cat ? cat.label : "Autre",
      date: formatDateFr(form.date),
      isoDate: form.date,
      amount: type === "revenu" ? montant : -montant,
      type,
    };

    addStoredTransaction(operation);
    setEnregistre(true);
    setTimeout(() => router.push("/transactions"), 900);
  }

  return (
    <AppShell title="Nouvelle opération">
      <div className="space-y-5">

        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm font-medium text-[var(--color-on-surface-soft)]"
        >
          <ArrowLeft size={18} /> Retour
        </button>

        {/* TYPE */}
        <div>
          <p className="mb-3 font-display text-lg font-bold">
            Qu'est-ce que vous voulez enregistrer ?
          </p>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleSetType("revenu")}
              className={`flex flex-col items-center gap-3 rounded-[var(--radius-card)] border-2 p-5 transition-all active:scale-95 ${
                type === "revenu"
                  ? "border-[var(--color-success)] bg-[var(--color-success-bg)]"
                  : "border-[var(--color-outline-soft)] bg-[var(--color-surface)]"
              }`}
            >
              <div className={`rounded-full p-3 ${type === "revenu" ? "bg-[var(--color-success)] text-white" : "bg-[var(--color-surface-soft)] text-[var(--color-on-surface-soft)]"}`}>
                <ArrowUpRight size={26} />
              </div>
              <div className="text-center">
                <p className="font-display font-bold">💰 J'ai vendu</p>
                <p className="mt-0.5 text-xs text-[var(--color-on-surface-soft)]">Argent reçu / Revenu</p>
              </div>
            </button>

            <button
              onClick={() => handleSetType("depense")}
              className={`flex flex-col items-center gap-3 rounded-[var(--radius-card)] border-2 p-5 transition-all active:scale-95 ${
                type === "depense"
                  ? "border-[var(--color-danger)] bg-[var(--color-danger-bg)]"
                  : "border-[var(--color-outline-soft)] bg-[var(--color-surface)]"
              }`}
            >
              <div className={`rounded-full p-3 ${type === "depense" ? "bg-[var(--color-danger)] text-white" : "bg-[var(--color-surface-soft)] text-[var(--color-on-surface-soft)]"}`}>
                <ArrowDownRight size={26} />
              </div>
              <div className="text-center">
                <p className="font-display font-bold">💸 J'ai dépensé</p>
                <p className="mt-0.5 text-xs text-[var(--color-on-surface-soft)]">Argent sorti / Dépense</p>
              </div>
            </button>
          </div>
        </div>

        {/* NOTE VOCALE — toujours visible */}
        <VoiceInput onResult={handleVoiceResult} />

        {/* FORMULAIRE — visible après le choix du type */}
        {type && (
          <Card>
            <form onSubmit={handleSubmit} className="space-y-4">

              <div>
                <label className="mb-1 block text-sm font-semibold">Catégorie</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-3 text-sm focus:border-[var(--color-primary)] focus:outline-none"
                >
                  {(type === "revenu" ? CATEGORIES_REVENU : expenseCategories).map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Montant (FCFA) <span className="text-[var(--color-danger)]">*</span>
                </label>
                <input
                  type="number"
                  name="amount"
                  value={form.amount}
                  onChange={handleChange}
                  placeholder="Ex: 25 000"
                  min="1"
                  required
                  className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-3 text-sm focus:border-[var(--color-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Description{" "}
                  <span className="font-normal text-[var(--color-outline)]">(facultatif)</span>
                </label>
                <input
                  type="text"
                  name="label"
                  value={form.label}
                  onChange={handleChange}
                  placeholder={
                    type === "revenu"
                      ? "Ex: Vente 3 pagnes à Mme Koné"
                      : "Ex: Achat de tissus marché central"
                  }
                  className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-3 text-sm focus:border-[var(--color-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">Date</label>
                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-3 text-sm focus:border-[var(--color-primary)] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className={`flex w-full items-center justify-center gap-2 rounded-[var(--radius-button)] py-4 font-display font-bold text-white transition-transform active:scale-95 ${
                  type === "revenu" ? "bg-[var(--color-success)]" : "bg-[var(--color-danger)]"
                }`}
              >
                {enregistre ? (
                  <><Check size={20} /> Enregistré !</>
                ) : type === "revenu" ? (
                  "💰 Enregistrer la vente"
                ) : (
                  "💸 Enregistrer la dépense"
                )}
              </button>
            </form>
          </Card>
        )}

        <p className="text-center text-xs text-[var(--color-outline)]">
          ✅ Enregistrement immédiat, même sans connexion internet.
        </p>
      </div>
    </AppShell>
  );
}

function formatDateFr(isoDate) {
  try {
    return new Date(isoDate).toLocaleDateString("fr-FR", {
      day: "numeric", month: "long", year: "numeric",
    });
  } catch { return "Aujourd'hui"; }
}
