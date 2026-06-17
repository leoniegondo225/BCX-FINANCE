"use client";

import { useEffect, useState } from "react";
import {
  Clock, CheckCircle, Plus, X, ChevronDown, ChevronUp,
  Phone, User, ShoppingBag, CreditCard,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import Badge from "@/components/Badge";
import Toast, { useToast } from "@/components/Toast";
import { getCredits, addCredit, ajouterPaiementCredit } from "@/lib/creditsStore";

function fmt(n) { return new Intl.NumberFormat("fr-FR").format(Math.abs(n)); }
function dateFr(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("fr-FR",{day:"numeric",month:"short",year:"numeric"});
}

const STATUT_BADGE = {
  en_attente: { text:"En attente", color:"warning" },
  en_retard:  { text:"En retard",  color:"danger"  },
  rembourse:  { text:"Remboursé",  color:"success" },
};

function BarreProgression({ montant, montantPaye }) {
  const pct = montant > 0 ? Math.min(100, Math.round((montantPaye/montant)*100)) : 0;
  const c   = pct>=100?"var(--color-success)":pct>=50?"var(--color-warning)":"var(--color-danger)";
  return (
    <div className="mt-2">
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="text-[var(--color-on-surface-soft)]">Remboursement</span>
        <span className="font-bold" style={{color:c}}>{pct}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-surface-strong)]">
        <div className="h-full rounded-full transition-all duration-500" style={{width:`${pct}%`,backgroundColor:c}}/>
      </div>
    </div>
  );
}

export default function PageCredits() {
  const { toast, showToast } = useToast();
  const [credits, setCredits]       = useState([]);
  const [filtre, setFiltre]         = useState("actif");
  const [showForm, setShowForm]     = useState(false);
  const [ouvert, setOuvert]         = useState(null);
  const [showPaiement, setPaiement] = useState(null);
  const [paiementForm, setPForm]    = useState({ montant:"", note:"", type:"partiel" });
  const [form, setForm]             = useState({ client:"", telephone:"", description:"", montant:"", dateEcheance:"" });

  function charger() { setCredits(getCredits()); }
  useEffect(() => { charger(); }, []);

  const totalDu       = credits.filter(c=>c.statut!=="rembourse").reduce((s,c)=>s+c.resteADu,0);
  const totalRetard   = credits.filter(c=>c.statut==="en_retard").reduce((s,c)=>s+c.resteADu,0);
  const totalEncaisse = credits.reduce((s,c)=>s+c.montantPaye,0);

  const affichés = ({
    actif:     credits.filter(c=>c.statut!=="rembourse"),
    retard:    credits.filter(c=>c.statut==="en_retard"),
    rembourse: credits.filter(c=>c.statut==="rembourse"),
    tout:      credits,
  })[filtre] || credits;

  function handleSubmit(e) {
    e.preventDefault();
    addCredit({
      client:form.client.trim(), telephone:form.telephone.trim(),
      description:form.description.trim(), montant:Number(form.montant),
      dateVente:new Date().toISOString().slice(0,10),
      dateEcheance:form.dateEcheance||new Date().toISOString().slice(0,10),
    });
    setForm({client:"",telephone:"",description:"",montant:"",dateEcheance:""});
    setShowForm(false);
    charger();
    showToast(`✅ Crédit de ${fmt(form.montant)} FCFA enregistré pour ${form.client}`, "success");
  }

  function handlePaiement(e, credit) {
    e.preventDefault();
    const montant = paiementForm.type==="solde" ? credit.resteADu : Number(paiementForm.montant);
    if (montant<=0) return;
    ajouterPaiementCredit(credit.id, montant, paiementForm.note);
    setPForm({montant:"",note:"",type:"partiel"});
    setPaiement(null);
    charger();
    const estSolde = montant >= credit.resteADu;
    showToast(
      estSolde
        ? `✅ Crédit de ${credit.client} entièrement remboursé !`
        : `✅ Paiement de ${fmt(montant)} FCFA enregistré pour ${credit.client}`,
      "success"
    );
  }

  return (
    <AppShell title="Crédits clients">
      <div className="space-y-5 pb-28">

        {/* TOTAUX */}
        <div className="grid grid-cols-3 gap-2">
          {[
            {label:"Reste à encaisser", val:totalDu,       bg:"bg-[var(--color-danger-bg)]",  text:"text-[var(--color-danger)]"  },
            {label:"En retard",          val:totalRetard,   bg:"bg-[var(--color-warning-bg)]", text:"text-[var(--color-warning)]" },
            {label:"Encaissé",           val:totalEncaisse, bg:"bg-[var(--color-success-bg)]", text:"text-[var(--color-success)]" },
          ].map(({label,val,bg,text})=>(
            <div key={label} className={`rounded-[var(--radius-card)] ${bg} p-3 text-center`}>
              <p className="text-[10px] text-[var(--color-on-surface-soft)]">{label}</p>
              <p className={`font-display text-sm font-bold ${text}`}>{fmt(val)}</p>
              <p className={`text-[10px] ${text}`}>FCFA</p>
            </div>
          ))}
        </div>

        {/* FILTRES */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[["actif","Actifs"],["retard","En retard"],["rembourse","Remboursés"],["tout","Tous"]].map(([id,label])=>(
            <button key={id} onClick={()=>setFiltre(id)}
              className={`shrink-0 rounded-[var(--radius-pill)] px-4 py-2 text-sm font-semibold transition-all ${filtre===id?"bg-[var(--color-primary)] text-white":"bg-[var(--color-surface)] text-[var(--color-on-surface-soft)] shadow-sm"}`}>
              {label}
            </button>
          ))}
        </div>

        {/* LISTE */}
        {affichés.length===0 ? (
          <Card className="py-10 text-center">
            <p className="text-3xl">🤝</p>
            <p className="mt-3 font-display font-bold">Aucun crédit dans cette catégorie</p>
            <p className="mt-1 text-sm text-[var(--color-on-surface-soft)]">Appuyez sur + pour enregistrer une vente à crédit.</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {affichés.map((c)=>{
              const badge    = STATUT_BADGE[c.statut];
              const estOuvert  = ouvert===c.id;
              const estPaiement= showPaiement===c.id;
              return (
                <Card key={c.id} className={
                  c.statut==="en_retard" ?"border-l-4 border-[var(--color-danger)]":
                  c.statut==="rembourse"?"border-l-4 border-[var(--color-success)]":
                  "border-l-4 border-[var(--color-warning)]"
                }>
                  <button className="flex w-full items-start justify-between gap-3 text-left"
                    onClick={()=>setOuvert(estOuvert?null:c.id)}>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-display font-bold">{c.client}</p>
                        <Badge text={badge.text} color={badge.color}/>
                      </div>
                      {c.telephone && <p className="mt-0.5 flex items-center gap-1 text-xs text-[var(--color-outline)]"><Phone size={11}/>{c.telephone}</p>}
                      {c.description && <p className="mt-0.5 text-xs text-[var(--color-on-surface-soft)]">🛍 {c.description}</p>}
                      <div className="mt-2 flex flex-wrap items-baseline gap-3">
                        <span className="text-xs text-[var(--color-on-surface-soft)]">Total : <span className="font-display font-bold">{fmt(c.montant)} FCFA</span></span>
                        {c.montantPaye>0 && <span className="text-xs text-[var(--color-success)]">Payé : +{fmt(c.montantPaye)} FCFA</span>}
                        {c.resteADu>0   && <span className="text-xs font-bold text-[var(--color-danger)]">Reste : {fmt(c.resteADu)} FCFA</span>}
                      </div>
                      <BarreProgression montant={c.montant} montantPaye={c.montantPaye}/>
                      <p className="mt-2 flex items-center gap-1 text-xs text-[var(--color-outline)]"><Clock size={11}/> Échéance : {dateFr(c.dateEcheance)}</p>
                    </div>
                    <div className="shrink-0 text-[var(--color-outline)]">{estOuvert?<ChevronUp size={18}/>:<ChevronDown size={18}/>}</div>
                  </button>

                  {estOuvert && (
                    <div className="mt-4 space-y-4 border-t border-[var(--color-surface-strong)] pt-4">
                      {c.paiements.length>0 ? (
                        <div>
                          <p className="mb-2 text-xs font-bold text-[var(--color-on-surface-soft)]">Historique des paiements</p>
                          <div className="space-y-1">
                            {c.paiements.map((p,i)=>(
                              <div key={i} className="flex items-center justify-between rounded-[var(--radius-button)] bg-[var(--color-success-bg)] px-3 py-2">
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-[var(--color-success)]">+{fmt(p.montant)} FCFA</p>
                                  {p.note && <p className="truncate text-[10px] text-[var(--color-on-surface-soft)]">{p.note}</p>}
                                </div>
                                <p className="ml-2 shrink-0 text-[10px] text-[var(--color-outline)]">{dateFr(p.date)}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : <p className="text-xs text-[var(--color-outline)]">Aucun paiement enregistré.</p>}

                      {c.statut!=="rembourse" && (
                        estPaiement ? (
                          <form onSubmit={e=>handlePaiement(e,c)} className="rounded-[var(--radius-card)] bg-[var(--color-surface-soft)] p-4 space-y-3">
                            <p className="font-display font-bold">Enregistrer un paiement</p>
                            <div className="grid grid-cols-2 gap-2">
                              {[["partiel","Montant précis"],["solde",`Tout payer (${fmt(c.resteADu)} FCFA)`]].map(([t,l])=>(
                                <button key={t} type="button" onClick={()=>setPForm(p=>({...p,type:t}))}
                                  className={`rounded-[var(--radius-button)] py-2 text-sm font-semibold ${paiementForm.type===t?"bg-[var(--color-primary)] text-white":"bg-[var(--color-surface)] text-[var(--color-on-surface-soft)]"}`}>
                                  {l}
                                </button>
                              ))}
                            </div>
                            {paiementForm.type==="partiel" && (
                              <div>
                                <label className="mb-1 block text-xs font-semibold">Montant payé — Reste : {fmt(c.resteADu)} FCFA</label>
                                <input required type="number" min="1" max={c.resteADu}
                                  placeholder={`Max : ${fmt(c.resteADu)} FCFA`}
                                  value={paiementForm.montant} onChange={e=>setPForm(p=>({...p,montant:e.target.value}))}
                                  className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-primary)]"/>
                              </div>
                            )}
                            <div>
                              <label className="mb-1 block text-xs font-semibold">Note (facultatif)</label>
                              <input type="text" placeholder='Ex: "Payé en espèces au marché"'
                                value={paiementForm.note} onChange={e=>setPForm(p=>({...p,note:e.target.value}))}
                                className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-primary)]"/>
                            </div>
                            <div className="flex gap-2">
                              <button type="submit" className="flex-1 rounded-[var(--radius-button)] bg-[var(--color-success)] py-3 font-display font-bold text-white">✅ Confirmer</button>
                              <button type="button" onClick={()=>setPaiement(null)} className="rounded-[var(--radius-button)] bg-[var(--color-surface-strong)] px-4 py-3 text-sm">Annuler</button>
                            </div>
                          </form>
                        ) : (
                          <button onClick={()=>{setPaiement(c.id);setPForm({montant:"",note:"",type:"partiel"});}}
                            className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-primary)] py-3 font-display font-bold text-white">
                            <CreditCard size={18}/> Enregistrer un paiement
                          </button>
                        )
                      )}

                      {c.statut==="rembourse" && (
                        <div className="flex items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-success-bg)] py-3">
                          <CheckCircle size={18} className="text-[var(--color-success)]"/>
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

        {/* FORMULAIRE NOUVEAU CRÉDIT */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={()=>setShowForm(false)}>
            <div className="w-full max-w-md rounded-t-[var(--radius-card-lg)] bg-white p-6" onClick={e=>e.stopPropagation()}>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-lg font-bold">Nouvelle vente à crédit</h3>
                <button onClick={()=>setShowForm(false)}><X size={22}/></button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                {[
                  ["client",      "text",   "Nom du client *",                    "Ex: Mme Koné Fatoumata",   true,  <User size={14}/>],
                  ["telephone",   "tel",    "Téléphone (pour relancer)",           "Ex: 07 00 11 22 33",       false, <Phone size={14}/>],
                  ["description", "text",   "Ce qu'il a pris (facultatif)",        "Ex: 3 pagnes wax",         false, <ShoppingBag size={14}/>],
                  ["montant",     "number", "Montant total dû (FCFA) *",           "Ex: 35 000",               true,  <CreditCard size={14}/>],
                  ["dateEcheance","date",   "Date de remboursement prévue",        "",                         false, <Clock size={14}/>],
                ].map(([key,type,label,placeholder,required,icon])=>(
                  <div key={key}>
                    <label className="mb-1 flex items-center gap-1 text-sm font-semibold">{icon} {label}</label>
                    <input required={required} type={type} placeholder={placeholder} min={type==="number"?"1":undefined}
                      value={form[key]} onChange={e=>setForm(p=>({...p,[key]:e.target.value}))}
                      className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--color-primary)]"/>
                  </div>
                ))}
                <button type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-primary)] py-4 font-display font-bold text-white">
                  Enregistrer le crédit
                </button>
              </form>
            </div>
          </div>
        )}

        <button onClick={()=>setShowForm(true)}
          className="fixed bottom-28 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-secondary)] text-[var(--color-primary)] shadow-[var(--shadow-card)] transition-transform active:scale-95 md:bottom-10 md:right-10">
          <Plus size={26}/>
        </button>
      </div>

      <Toast toast={toast}/>
    </AppShell>
  );
}
