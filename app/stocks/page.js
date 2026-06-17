"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Plus, Minus, X, Package } from "lucide-react";
import AppShell from "@/components/AppShell";
import Toast, { useToast } from "@/components/Toast";
import Card from "@/components/Card";
import { getStocks, updateStock, addStock } from "@/lib/localStore";

function fmt(n) { return new Intl.NumberFormat("fr-FR").format(n); }

export default function PageStocks() {
  const { toast, showToast } = useToast();
  const [stocks, setStocks]     = useState([]);
  const [filtre, setFiltre]     = useState("tout");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]         = useState({ nom:"", categorie:"", quantite:"", seuilAlerte:"", prixAchat:"", prixVente:"" });

  function charger() { setStocks(getStocks()); }
  useEffect(() => { charger(); }, []);

  const ruptures  = stocks.filter(s => s.quantite === 0).length;
  const alertesBas= stocks.filter(s => s.quantite > 0 && s.quantite <= s.seuilAlerte).length;

  const categories = ["tout", ...Array.from(new Set(stocks.map(s => s.categorie)))];
  const affichés   = filtre === "tout" ? stocks : stocks.filter(s => s.categorie === filtre);

  function handleDelta(id, delta) {
    const updated = updateStock(id, delta);
    setStocks(updated);
    showToast(delta > 0 ? "✅ Stock augmenté" : "✅ Stock diminué", "info", 1500);
  }

  function handleSubmit(e) {
    e.preventDefault();
    addStock({
      nom:         form.nom,
      categorie:   form.categorie || "Autre",
      quantite:    Number(form.quantite) || 0,
      seuilAlerte: Number(form.seuilAlerte) || 5,
      prixAchat:   Number(form.prixAchat) || 0,
      prixVente:   Number(form.prixVente) || 0,
    });
    setForm({ nom:"", categorie:"", quantite:"", seuilAlerte:"", prixAchat:"", prixVente:"" });
    setShowForm(false);
    charger();
    showToast("✅ Article \"" + form.nom + "\" ajouté au stock !", "success");
  }

  return (
    <AppShell title="Stocks">
      <div className="space-y-5 pb-28">

        {/* ── RÉSUMÉ ── */}
        <div className="grid grid-cols-3 gap-3">
          <Card className="text-center">
            <p className="font-display text-2xl font-bold text-[var(--color-primary)]">{stocks.length}</p>
            <p className="text-xs text-[var(--color-on-surface-soft)]">Articles</p>
          </Card>
          <Card className="text-center">
            <p className="font-display text-2xl font-bold text-[var(--color-danger)]">{ruptures}</p>
            <p className="text-xs text-[var(--color-on-surface-soft)]">Ruptures</p>
          </Card>
          <Card className="text-center">
            <p className="font-display text-2xl font-bold text-[var(--color-warning)]">{alertesBas}</p>
            <p className="text-xs text-[var(--color-on-surface-soft)]">Alertes</p>
          </Card>
        </div>

        {/* ── ALERTES STOCK ── */}
        {(ruptures > 0 || alertesBas > 0) && (
          <div className="rounded-[var(--radius-card)] border-l-4 border-[var(--color-danger)] bg-[var(--color-danger-bg)] p-4">
            <div className="flex items-center gap-2 font-bold text-[var(--color-danger)]">
              <AlertTriangle size={18} />
              {ruptures > 0 ? `${ruptures} article(s) en rupture` : `${alertesBas} article(s) en stock faible`}
            </div>
            <p className="mt-1 text-xs text-[var(--color-on-surface-soft)]">
              Pensez à réapprovisionner avant de manquer de stock.
            </p>
          </div>
        )}

        {/* ── FILTRE CATÉGORIES ── */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map(cat => (
            <button key={cat} onClick={() => setFiltre(cat)}
              className={`shrink-0 rounded-[var(--radius-pill)] px-4 py-2 text-sm font-semibold capitalize transition-all ${filtre === cat ? "bg-[var(--color-primary)] text-white" : "bg-[var(--color-surface)] text-[var(--color-on-surface-soft)] shadow-sm"}`}>
              {cat === "tout" ? "Tous" : cat}
            </button>
          ))}
        </div>

        {/* ── LISTE DES ARTICLES ── */}
        <div className="space-y-3">
          {affichés.map((s) => {
            const bas    = s.quantite <= s.seuilAlerte;
            const vide   = s.quantite === 0;
            const marge  = s.prixVente - s.prixAchat;
            return (
              <Card key={s.id} className={vide ? "border-l-4 border-[var(--color-danger)]" : bas ? "border-l-4 border-[var(--color-warning)]" : ""}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Package size={16} className="shrink-0 text-[var(--color-outline)]" />
                      <p className="truncate font-display font-bold">{s.nom}</p>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--color-on-surface-soft)]">{s.categorie}</p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--color-on-surface-soft)]">
                      <span>Achat : {fmt(s.prixAchat)} FCFA</span>
                      <span>Vente : {fmt(s.prixVente)} FCFA</span>
                      <span className="font-semibold text-[var(--color-success)]">Marge : +{fmt(marge)} FCFA</span>
                    </div>
                  </div>
                  {/* Compteur quantité */}
                  <div className="flex shrink-0 flex-col items-center gap-1">
                    <p className={`font-display text-2xl font-bold ${vide ? "text-[var(--color-danger)]" : bas ? "text-[var(--color-warning)]" : "text-[var(--color-primary)]"}`}>
                      {s.quantite}
                    </p>
                    <p className="text-[10px] text-[var(--color-outline)]">/{s.seuilAlerte} min</p>
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleDelta(s.id, -1)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-danger-bg)] text-[var(--color-danger)]">
                        <Minus size={14} />
                      </button>
                      <button onClick={() => handleDelta(s.id, 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-success-bg)] text-[var(--color-success)]">
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* ── FORMULAIRE NOUVEL ARTICLE ── */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={() => setShowForm(false)}>
            <div className="w-full max-w-md rounded-t-[var(--radius-card-lg)] bg-white p-6" onClick={e => e.stopPropagation()}>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-lg font-bold">Ajouter un article</h3>
                <button onClick={() => setShowForm(false)}><X size={22} /></button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-3">
                {[
                  ["nom","Nom de l'article *","Ex: Pagne wax","text",true],
                  ["categorie","Catégorie","Ex: Tissus","text",false],
                  ["quantite","Quantité en stock *","Ex: 20","number",true],
                  ["seuilAlerte","Seuil d'alerte (quantité minimum)","Ex: 5","number",false],
                  ["prixAchat","Prix d'achat (FCFA)","Ex: 8 000","number",false],
                  ["prixVente","Prix de vente (FCFA)","Ex: 12 000","number",false],
                ].map(([key, label, placeholder, type, required]) => (
                  <div key={key}>
                    <label className="mb-1 block text-sm font-semibold">{label}</label>
                    <input type={type} required={required} placeholder={placeholder}
                      value={form[key]} onChange={e => setForm(p => ({...p,[key]:e.target.value}))}
                      className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-primary)]" />
                  </div>
                ))}
                <button type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-primary)] py-4 font-display font-bold text-white">
                  Ajouter l'article
                </button>
              </form>
            </div>
          </div>
        )}

        <button onClick={() => setShowForm(true)}
          className="fixed bottom-28 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-secondary)] text-[var(--color-primary)] shadow-[var(--shadow-card)] transition-transform active:scale-95 md:bottom-10 md:right-10">
          <Plus size={26} />
        </button>
      </div>
      <Toast toast={toast}/>
    </AppShell>
  );
}
