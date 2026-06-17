"use client";

import { useEffect, useState } from "react";
import { Phone, MapPin, Plus, X, ChevronDown, ChevronUp } from "lucide-react";
import Toast, { useToast } from "@/components/Toast";
import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import Badge from "@/components/Badge";
import { getFournisseurs, addFournisseur, ajouterCommandeFournisseur } from "@/lib/localStore";

function fmt(n) { return new Intl.NumberFormat("fr-FR").format(n); }

export default function PageFournisseurs() {
  const { toast, showToast } = useToast();
  const [fournisseurs, setFourns] = useState([]);
  const [ouvert, setOuvert]       = useState(null);
  const [showForm, setShowForm]   = useState(false);
  const [showCmd, setShowCmd]     = useState(null); // id fournisseur pour la commande
  const [form, setForm]           = useState({ nom:"", contact:"", ville:"", categorie:"" });
  const [cmdForm, setCmdForm]     = useState({ montant:"", statut:"en_attente" });

  function charger() { setFourns(getFournisseurs()); }
  useEffect(() => { charger(); }, []);

  const totalDu = fournisseurs.reduce((s, f) => s + (f.soldeRestant || 0), 0);

  function handleAjouterFourn(e) {
    e.preventDefault();
    addFournisseur(form);
    setForm({ nom:"", contact:"", ville:"", categorie:"" });
    setShowForm(false);
    charger();
    showToast("✅ Fournisseur \"" + form.nom + "\" ajouté !", "success");
  }

  function handleCommande(e, fId) {
    e.preventDefault();
    const today = new Date().toISOString().slice(0, 10);
    ajouterCommandeFournisseur(fId, { date: today, montant: Number(cmdForm.montant), statut: cmdForm.statut });
    setCmdForm({ montant:"", statut:"en_attente" });
    setShowCmd(null);
    charger();
    showToast("✅ Commande enregistrée !", "success");
  }

  return (
    <AppShell title="Fournisseurs">
      <div className="space-y-5 pb-28">

        {/* ── RÉSUMÉ ── */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="text-center">
            <p className="font-display text-2xl font-bold text-[var(--color-primary)]">{fournisseurs.length}</p>
            <p className="text-xs text-[var(--color-on-surface-soft)]">Fournisseurs</p>
          </Card>
          <Card className={`text-center ${totalDu > 0 ? "border-l-4 border-[var(--color-warning)]" : ""}`}>
            <p className={`font-display text-2xl font-bold ${totalDu > 0 ? "text-[var(--color-warning)]" : "text-[var(--color-success)]"}`}>
              {fmt(totalDu)}
            </p>
            <p className="text-xs text-[var(--color-on-surface-soft)]">FCFA dus</p>
          </Card>
        </div>

        {/* ── LISTE ── */}
        {fournisseurs.length === 0 ? (
          <Card className="py-10 text-center">
            <p className="text-3xl">🏭</p>
            <p className="mt-3 font-display font-bold">Aucun fournisseur enregistré</p>
            <p className="mt-1 text-sm text-[var(--color-on-surface-soft)]">
              Appuyez sur + pour ajouter votre premier fournisseur.
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {fournisseurs.map((f) => (
              <Card key={f.id}>
                {/* En-tête fournisseur */}
                <button className="flex w-full items-start justify-between" onClick={() => setOuvert(ouvert === f.id ? null : f.id)}>
                  <div className="min-w-0 flex-1 text-left">
                    <p className="font-display font-bold">{f.nom}</p>
                    <p className="text-xs text-[var(--color-on-surface-soft)]">{f.categorie}</p>
                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-[var(--color-outline)]">
                      {f.contact && <span className="flex items-center gap-1"><Phone size={11} />{f.contact}</span>}
                      {f.ville   && <span className="flex items-center gap-1"><MapPin size={11} />{f.ville}</span>}
                    </div>
                  </div>
                  <div className="ml-3 shrink-0 text-right">
                    {f.soldeRestant > 0 ? (
                      <Badge text={`Doit ${fmt(f.soldeRestant)} FCFA`} color="warning" />
                    ) : (
                      <Badge text="À jour" color="success" />
                    )}
                    <div className="mt-2 flex justify-end text-[var(--color-outline)]">
                      {ouvert === f.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </div>
                  </div>
                </button>

                {/* Détails dépliés */}
                {ouvert === f.id && (
                  <div className="mt-4 space-y-3 border-t border-[var(--color-surface-strong)] pt-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-[var(--radius-button)] bg-[var(--color-surface-soft)] p-3 text-center">
                        <p className="font-display font-bold text-[var(--color-primary)]">{fmt(f.totalAchats)}</p>
                        <p className="text-xs text-[var(--color-on-surface-soft)]">FCFA achetés (total)</p>
                      </div>
                      <div className="rounded-[var(--radius-button)] bg-[var(--color-surface-soft)] p-3 text-center">
                        <p className="font-display font-bold text-[var(--color-primary)]">
                          {f.derniereCommande ? new Date(f.derniereCommande).toLocaleDateString("fr-FR",{day:"numeric",month:"short"}) : "—"}
                        </p>
                        <p className="text-xs text-[var(--color-on-surface-soft)]">Dernière commande</p>
                      </div>
                    </div>

                    {/* Historique commandes */}
                    {(f.historique || []).length > 0 && (
                      <div>
                        <p className="mb-2 text-xs font-semibold text-[var(--color-on-surface-soft)]">Historique</p>
                        <div className="space-y-1">
                          {f.historique.slice(0,5).map((h, i) => (
                            <div key={i} className="flex items-center justify-between rounded-[var(--radius-button)] bg-[var(--color-surface-soft)] px-3 py-2">
                              <span className="text-xs">{new Date(h.date).toLocaleDateString("fr-FR",{day:"numeric",month:"short",year:"numeric"})}</span>
                              <span className="text-xs font-bold">{fmt(h.montant)} FCFA</span>
                              <Badge text={h.statut === "paye" ? "Payé" : "En attente"} color={h.statut === "paye" ? "success" : "warning"} />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Ajouter une commande */}
                    {showCmd === f.id ? (
                      <form onSubmit={e => handleCommande(e, f.id)} className="space-y-2 rounded-[var(--radius-card)] bg-[var(--color-surface-soft)] p-3">
                        <p className="text-sm font-semibold">Nouvelle commande</p>
                        <input required type="number" min="1" placeholder="Montant (FCFA)"
                          value={cmdForm.montant} onChange={e => setCmdForm(p=>({...p,montant:e.target.value}))}
                          className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-3 py-2 text-sm" />
                        <select value={cmdForm.statut} onChange={e => setCmdForm(p=>({...p,statut:e.target.value}))}
                          className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-3 py-2 text-sm">
                          <option value="en_attente">Pas encore payé</option>
                          <option value="paye">Déjà payé</option>
                        </select>
                        <div className="flex gap-2">
                          <button type="submit" className="flex-1 rounded-[var(--radius-button)] bg-[var(--color-primary)] py-2 text-sm font-bold text-white">Enregistrer</button>
                          <button type="button" onClick={() => setShowCmd(null)} className="rounded-[var(--radius-button)] bg-[var(--color-surface-strong)] px-4 py-2 text-sm">Annuler</button>
                        </div>
                      </form>
                    ) : (
                      <button onClick={() => setShowCmd(f.id)}
                        className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] py-2 text-sm font-semibold text-[var(--color-on-surface-soft)]">
                        <Plus size={16} /> Ajouter une commande
                      </button>
                    )}
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}

        {/* ── FORMULAIRE NOUVEAU FOURNISSEUR ── */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={() => setShowForm(false)}>
            <div className="w-full max-w-md rounded-t-[var(--radius-card-lg)] bg-white p-6" onClick={e => e.stopPropagation()}>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-lg font-bold">Nouveau fournisseur</h3>
                <button onClick={() => setShowForm(false)}><X size={22} /></button>
              </div>
              <form onSubmit={handleAjouterFourn} className="space-y-3">
                {[
                  ["nom","Nom du fournisseur *","Ex: Tissu Palace SARL",true],
                  ["contact","Numéro de téléphone","Ex: 07 00 11 22 33",false],
                  ["ville","Ville","Ex: Abidjan",false],
                  ["categorie","Catégorie","Ex: Tissus, Accessoires...",false],
                ].map(([key, label, placeholder, required]) => (
                  <div key={key}>
                    <label className="mb-1 block text-sm font-semibold">{label}</label>
                    <input required={required} type="text" placeholder={placeholder}
                      value={form[key]} onChange={e => setForm(p=>({...p,[key]:e.target.value}))}
                      className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-primary)]" />
                  </div>
                ))}
                <button type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-primary)] py-4 font-display font-bold text-white">
                  Ajouter le fournisseur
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
