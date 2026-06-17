"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ArrowDownRight, Check } from "lucide-react";
import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import VoiceInput from "@/components/VoiceInput";
import Toast, { useToast } from "@/components/Toast";
import { expenseCategories } from "@/lib/mock-data";
import { addStoredTransaction } from "@/lib/localStore";

const CATEGORIES_REVENU = [
  { id:"vente_boutique", label:"Vente en boutique"              },
  { id:"vente_marche",   label:"Vente au marché"               },
  { id:"mobile_money",   label:"Mobile Money (Orange, MTN...)" },
  { id:"vente_gros",     label:"Vente en gros"                 },
  { id:"service",        label:"Prestation de service"          },
  { id:"autre_revenu",   label:"Autre revenu"                  },
];

function fmt(n) { return new Intl.NumberFormat("fr-FR").format(n); }
function dateFr(iso) {
  try { return new Date(iso).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"}); }
  catch { return "Aujourd'hui"; }
}

export default function PageNouvelleOperation() {
  const router = useRouter();
  const { toast, showToast } = useToast();

  const [type, setType]   = useState(null);
  const [form, setForm]   = useState({ label:"", amount:"", category:"", date:new Date().toISOString().slice(0,10) });
  const [enr, setEnr]     = useState(false);

  function handleChange(e) {
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  }

  function handleSetType(t) {
    setType(t);
    setForm(p => ({
      ...p,
      category: t === "revenu" ? CATEGORIES_REVENU[0].id : expenseCategories[0].id,
      label: "", amount: "",
    }));
  }

  function handleVoiceResult(typeDetecte, montantDetecte, desc) {
    if (typeDetecte && typeDetecte !== type) {
      setType(typeDetecte);
      setForm(p => ({ ...p, category: typeDetecte === "revenu" ? CATEGORIES_REVENU[0].id : expenseCategories[0].id }));
    }
    setForm(p => ({
      ...p,
      amount: montantDetecte > 0 ? String(montantDetecte) : p.amount,
      label:  desc && desc.length > 2 ? desc : p.label,
    }));
    showToast("🎙️ Note vocale analysée — vérifiez les champs ci-dessous", "info", 3000);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const categories = type === "revenu" ? CATEGORIES_REVENU : expenseCategories;
    const cat    = categories.find(c => c.id === form.category);
    const montant= Math.abs(Number(form.amount) || 0);

    addStoredTransaction({
      id:       `local-${Date.now()}`,
      label:    form.label.trim() || (type === "revenu" ? "Vente" : "Dépense"),
      category: cat ? cat.label : "Autre",
      date:     dateFr(form.date),
      isoDate:  form.date,
      amount:   type === "revenu" ? montant : -montant,
      type,
    });

    setEnr(true);
    showToast(
      type === "revenu"
        ? `✅ Vente de ${fmt(montant)} FCFA enregistrée !`
        : `✅ Dépense de ${fmt(montant)} FCFA enregistrée !`,
      "success", 2800
    );
    setTimeout(() => router.push("/transactions"), 1400);
  }

  return (
    <AppShell title="Nouvelle opération">
      <div className="space-y-5 pb-28">

        <button onClick={() => router.back()}
          className="flex items-center gap-2 text-sm font-medium text-[var(--color-on-surface-soft)]">
          <ArrowLeft size={18}/> Retour
        </button>

        {/* CHOIX DU TYPE */}
        <div>
          <p className="mb-3 font-display text-lg font-bold">Qu'est-ce que vous voulez enregistrer ?</p>
          <div className="grid grid-cols-2 gap-4">
            {[
              { id:"revenu",  label:"💰 J'ai vendu",   sub:"Argent reçu",    Icon:ArrowUpRight,   c:"success" },
              { id:"depense", label:"💸 J'ai dépensé", sub:"Argent sorti",   Icon:ArrowDownRight, c:"danger"  },
            ].map(({ id, label, sub, Icon, c }) => (
              <button key={id} onClick={() => handleSetType(id)}
                className={`flex flex-col items-center gap-3 rounded-[var(--radius-card)] border-2 p-5 transition-all active:scale-95 ${
                  type === id
                    ? `border-[var(--color-${c})] bg-[var(--color-${c}-bg)]`
                    : "border-[var(--color-outline-soft)] bg-[var(--color-surface)]"
                }`}>
                <div className={`rounded-full p-3 ${type===id?`bg-[var(--color-${c})] text-white`:"bg-[var(--color-surface-soft)] text-[var(--color-on-surface-soft)]"}`}>
                  <Icon size={26}/>
                </div>
                <div className="text-center">
                  <p className="font-display font-bold">{label}</p>
                  <p className="mt-0.5 text-xs text-[var(--color-on-surface-soft)]">{sub}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* NOTE VOCALE */}
        <VoiceInput onResult={handleVoiceResult}/>

        {/* FORMULAIRE */}
        {type && (
          <Card>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-semibold">Catégorie</label>
                <select name="category" value={form.category} onChange={handleChange}
                  className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-3 text-sm focus:border-[var(--color-primary)] focus:outline-none">
                  {(type==="revenu"?CATEGORIES_REVENU:expenseCategories).map(c=>(
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold">Montant (FCFA) <span className="text-[var(--color-danger)]">*</span></label>
                <input type="number" name="amount" value={form.amount} onChange={handleChange}
                  placeholder="Ex: 25 000" min="1" required
                  className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-3 text-sm focus:border-[var(--color-primary)] focus:outline-none"/>
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Description <span className="font-normal text-[var(--color-outline)]">(facultatif)</span>
                </label>
                <input type="text" name="label" value={form.label} onChange={handleChange}
                  placeholder={type==="revenu"?"Ex: Vente 3 pagnes à Mme Koné":"Ex: Achat tissus marché central"}
                  className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-3 text-sm focus:border-[var(--color-primary)] focus:outline-none"/>
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold">Date</label>
                <input type="date" name="date" value={form.date} onChange={handleChange}
                  className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-3 text-sm focus:border-[var(--color-primary)] focus:outline-none"/>
              </div>
              <button type="submit"
                className={`flex w-full items-center justify-center gap-2 rounded-[var(--radius-button)] py-4 font-display font-bold text-white transition-transform active:scale-95 ${
                  type==="revenu"?"bg-[var(--color-success)]":"bg-[var(--color-danger)]"
                }`}>
                {enr ? <><Check size={20}/> Enregistré !</> : type==="revenu" ? "💰 Enregistrer la vente" : "💸 Enregistrer la dépense"}
              </button>
            </form>
          </Card>
        )}

        <p className="text-center text-xs text-[var(--color-outline)]">
          ✅ Enregistrement immédiat, même sans connexion internet.
        </p>
      </div>

      <Toast toast={toast}/>
    </AppShell>
  );
}
