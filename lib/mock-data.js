/*
  ============================================================
  FICHIER : lib/mock-data.js
  Toutes les données fictives du site BCX Finance.
  Pour modifier le contenu de la démo, éditez ce fichier.
  ============================================================
*/

// ── COMMERÇANT ───────────────────────────────────────────────
export const merchant = {
  firstName: "Aminata", lastName: "Traoré",
  fullName: "Aminata Traoré", businessName: "Boutique Aminata Tissus",
  role: "Gérante", city: "Ouagadougou", initials: "AT",
};

// ── TRANSACTIONS ─────────────────────────────────────────────
export const transactions = [
  { id:"t1",  label:"Vente Boutique",                 category:"Vente en boutique",  date:"15 juin 2026",  isoDate:"2026-06-15", amount:  25000, type:"revenu"  },
  { id:"t2",  label:"Fournisseur Tissu",               category:"Achat marchandises", date:"14 juin 2026",  isoDate:"2026-06-14", amount: -45000, type:"depense" },
  { id:"t3",  label:"Paiement Mobile (Orange Money)",  category:"Mobile Money",        date:"12 juin 2026",  isoDate:"2026-06-12", amount:  12500, type:"revenu"  },
  { id:"t4",  label:"Électricité (SONABEL)",           category:"Charges",             date:"10 juin 2026",  isoDate:"2026-06-10", amount: -18000, type:"depense" },
  { id:"t5",  label:"Transport marchandises",          category:"Logistique",          date:"8 juin 2026",   isoDate:"2026-06-08", amount:  -9500, type:"depense" },
  { id:"t6",  label:"Vente en gros - Client Boukary", category:"Vente en gros",       date:"7 juin 2026",   isoDate:"2026-06-07", amount:  80000, type:"revenu"  },
  { id:"t7",  label:"Vente marché central",            category:"Vente au marché",    date:"20 mai 2026",   isoDate:"2026-05-20", amount:  32000, type:"revenu"  },
  { id:"t8",  label:"Loyer local commercial",          category:"Loyer / Local",       date:"1 mai 2026",    isoDate:"2026-05-01", amount: -55000, type:"depense" },
  { id:"t9",  label:"Vente tissus wax",                category:"Vente en boutique",  date:"15 mai 2026",   isoDate:"2026-05-15", amount:  48000, type:"revenu"  },
  { id:"t10", label:"Achat emballages",                category:"Achat marchandises", date:"10 avr. 2026",  isoDate:"2026-04-10", amount: -12000, type:"depense" },
  { id:"t11", label:"Vente gros lot broderies",        category:"Vente en gros",       date:"5 avr. 2026",   isoDate:"2026-04-05", amount:  95000, type:"revenu"  },
  { id:"t12", label:"Salaire employée",                category:"Salaires",            date:"1 avr. 2026",   isoDate:"2026-04-01", amount: -40000, type:"depense" },
];

// ── CATÉGORIES DE DÉPENSES ───────────────────────────────────
export const expenseCategories = [
  { id:"achat",     label:"Achat marchandises" },
  { id:"transport", label:"Transport" },
  { id:"loyer",     label:"Loyer / Local" },
  { id:"charges",   label:"Charges (eau, électricité)" },
  { id:"salaires",  label:"Salaires" },
  { id:"autre",     label:"Autre" },
];

// ── SCORE DE CRÉDIT ──────────────────────────────────────────
export const creditScore = {
  value: 850, max: 1000, label: "Très bon",
  description: "Votre score fait partie des 15% meilleurs commerçants d'Ouagadougou.",
  updatedAt: "Mis à jour il y a 2h",
  factors: [
    { id:"f1", title:"Historique de paiement", description:"99% de paiements à temps sur 24 mois.", status:"positive", icon:"history" },
    { id:"f2", title:"Ancienneté du compte",   description:"Compte actif depuis 4,2 ans.",          status:"good",     icon:"calendar" },
    { id:"f3", title:"Taux d'endettement",     description:"12% des limites de crédit utilisées.",  status:"positive", icon:"wallet" },
  ],
  tips: [
    { id:"tip1", title:"Augmenter vos limites de crédit",   description:"Demandez une limite plus élevée sur votre carte." },
    { id:"tip2", title:"Regrouper vos petites dettes",      description:"Fusionner vos petits crédits en un seul prêt BCX." },
  ],
};

// ── DOCUMENTS ────────────────────────────────────────────────
export const documentCategories = [
  { id:"ventes", label:"Reçus de vente",        count:12, info:"Mis à jour il y a 2h" },
  { id:"fiscal", label:"Attestations fiscales", count:3,  info:"Vérification en attente" },
  { id:"banque", label:"Relevés bancaires",      count:8,  info:"6 derniers mois" },
];
export const documents = [
  { id:"d1", name:"Declaration_Impots_T3.pdf",  date:"24 Oct 2024", size:"2.4 Mo", type:"PDF",     status:"verifie"    },
  { id:"d2", name:"Inventaire_Sept_2024.jpg",   date:"21 Oct 2024", size:"4.1 Mo", type:"Image",   status:"en_attente" },
  { id:"d3", name:"Tresorerie_Mensuelle.xlsx",  date:"18 Oct 2024", size:"1.2 Mo", type:"Tableur", status:"verifie"    },
];
export const storageStatus = { usedGb: 6.5, totalGb: 10, percent: 65 };

// ── RAPPORTS ─────────────────────────────────────────────────
export const reportTypes = [
  { id:"mensuel",      title:"Rapport mensuel",             description:"Résumé des revenus, dépenses et bénéfices du mois.",      icon:"calendar"     },
  { id:"transactions", title:"Historique des transactions", description:"Liste complète de toutes les opérations enregistrées.",   icon:"receipt"      },
  { id:"credit",       title:"Certificat de crédit",        description:"Document officiel attestant de votre score de confiance.", icon:"shield-check" },
];

// ── STOCKS ───────────────────────────────────────────────────
// Chaque article a : nom, quantité actuelle, seuil d'alerte,
// prix d'achat (coût), prix de vente, catégorie.
export const stocks = [
  { id:"s1", nom:"Pagne wax 6 yards",      categorie:"Tissus",      quantite:45, seuilAlerte:10, prixAchat:8000,  prixVente:12000 },
  { id:"s2", nom:"Pagne bazin riche",       categorie:"Tissus",      quantite:8,  seuilAlerte:10, prixAchat:15000, prixVente:22000 },
  { id:"s3", nom:"Fil à broder (bobine)",   categorie:"Accessoires", quantite:120,seuilAlerte:30, prixAchat:500,   prixVente:900   },
  { id:"s4", nom:"Broderie dorée 5m",       categorie:"Accessoires", quantite:6,  seuilAlerte:10, prixAchat:3500,  prixVente:6000  },
  { id:"s5", nom:"Sac à main cuir",         categorie:"Maroquinerie",quantite:22, seuilAlerte:5,  prixAchat:12000, prixVente:20000 },
  { id:"s6", nom:"Emballage cadeau (lot)",  categorie:"Emballages",  quantite:3,  seuilAlerte:10, prixAchat:2000,  prixVente:3500  },
  { id:"s7", nom:"Pagne kente (importé)",   categorie:"Tissus",      quantite:15, seuilAlerte:5,  prixAchat:25000, prixVente:40000 },
];

// ── CLIENTS EN CRÉDIT (dettes à encaisser) ───────────────────
// Un "crédit client" = vente faite mais pas encore payée.
export const creditsClients = [
  { id:"cc1", client:"Mme Fatoumata Koné",  montant:35000, dateVente:"2026-06-10", dateEcheance:"2026-06-25", description:"3 pagnes wax",          statut:"en_attente" },
  { id:"cc2", client:"M. Ibrahim Sawadogo", montant:80000, dateVente:"2026-06-07", dateEcheance:"2026-06-20", description:"Commande broderies",     statut:"en_retard"  },
  { id:"cc3", client:"Mme Aïssata Diallo",  montant:22000, dateVente:"2026-05-30", dateEcheance:"2026-06-15", description:"2 bazins + accessoires", statut:"rembourse"  },
  { id:"cc4", client:"M. Oumar Traoré",     montant:15000, dateVente:"2026-06-14", dateEcheance:"2026-06-30", description:"Pagne kente",            statut:"en_attente" },
  { id:"cc5", client:"Mme Rose Compaoré",   montant:48000, dateVente:"2026-06-01", dateEcheance:"2026-06-18", description:"Lot sacs à main",        statut:"en_retard"  },
];

// ── FOURNISSEURS ─────────────────────────────────────────────
export const fournisseurs = [
  {
    id:"f1", nom:"Tissu Palace SARL", contact:"07 00 11 22 33",
    ville:"Abidjan", categorie:"Tissus",
    totalAchats:285000, derniereCommande:"2026-06-14",
    soldeRestant:45000, // ce qu'on leur doit encore
    historique:[
      { date:"2026-06-14", montant:45000, statut:"en_attente" },
      { date:"2026-05-10", montant:120000, statut:"paye" },
      { date:"2026-04-02", montant:120000, statut:"paye" },
    ],
  },
  {
    id:"f2", nom:"Marché Central Broderies", contact:"05 55 66 77 88",
    ville:"Ouagadougou", categorie:"Accessoires",
    totalAchats:98000, derniereCommande:"2026-06-08",
    soldeRestant:0,
    historique:[
      { date:"2026-06-08", montant:9500,  statut:"paye" },
      { date:"2026-05-15", montant:42000, statut:"paye" },
      { date:"2026-04-10", montant:46500, statut:"paye" },
    ],
  },
  {
    id:"f3", nom:"Emballages Express", contact:"01 23 45 67 89",
    ville:"Ouagadougou", categorie:"Emballages",
    totalAchats:18000, derniereCommande:"2026-04-10",
    soldeRestant:0,
    historique:[
      { date:"2026-04-10", montant:12000, statut:"paye" },
      { date:"2026-02-20", montant:6000,  statut:"paye" },
    ],
  },
];

// ── ALERTES ──────────────────────────────────────────────────
export const alertes = [
  { id:"a1", type:"credit_retard",  titre:"Crédit en retard",        message:"M. Ibrahim Sawadogo n'a pas payé ses 80 000 FCFA (dû le 20 juin).", priorite:"haute",  lien:"/credits"      },
  { id:"a2", type:"credit_retard",  titre:"Crédit en retard",        message:"Mme Rose Compaoré n'a pas payé ses 48 000 FCFA (dû le 18 juin).",  priorite:"haute",  lien:"/credits"      },
  { id:"a3", type:"stock_bas",      titre:"Stock faible : Bazin",    message:"Il vous reste seulement 8 pagnes bazin (seuil d'alerte : 10).",     priorite:"moyenne",lien:"/stocks"       },
  { id:"a4", type:"stock_bas",      titre:"Stock faible : Broderie", message:"Il vous reste seulement 6 broderies dorées (seuil d'alerte : 10).", priorite:"moyenne",lien:"/stocks"       },
  { id:"a5", type:"stock_bas",      titre:"Stock critique : Emballages", message:"Il vous reste seulement 3 lots d'emballages (seuil : 10).",     priorite:"haute",  lien:"/stocks"       },
  { id:"a6", type:"fournisseur",    titre:"Paiement fournisseur dû", message:"Tissu Palace SARL attend 45 000 FCFA pour la commande du 14 juin.", priorite:"moyenne",lien:"/fournisseurs"  },
];

// ── PRODUITS POUR LA RENTABILITÉ ─────────────────────────────
// Calcul : marge = prixVente - prixAchat, rentabilite = marge/prixAchat*100
export const produitsRentabilite = stocks.map(s => ({
  ...s,
  marge:        s.prixVente - s.prixAchat,
  rentabilite:  Math.round(((s.prixVente - s.prixAchat) / s.prixAchat) * 100),
  chiffreAffaires: s.prixVente * Math.max(0, 20 - s.quantite), // estimation ventes
}));
