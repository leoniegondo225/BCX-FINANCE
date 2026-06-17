# BCX Finance — Espace Marchand

Application web pour les PME (petites et moyennes entreprises) qui ont du
mal à gérer leurs finances. BCX Finance leur permet de suivre simplement
leurs revenus, leurs dépenses, leur score de crédit et leurs documents
importants — **même sans connexion internet**.

Ce projet est construit avec **Next.js 16** (App Router), **React**,
**Tailwind CSS v4** et **pnpm**. Le code est volontairement très simple,
avec beaucoup de commentaires en français, pour qu'une personne débutante
puisse comprendre et modifier le site facilement.

---

## 1. Le contenu du site (côté utilisateur)

Le site s'adresse à des commerçants qui n'ont pas forcément fait d'études
poussées en finance ou en informatique. L'interface doit donc être :

- **simple** : peu de texte, de grosses icônes, des couleurs qui ont du sens
  (vert = argent qui rentre, rouge = argent qui sort, or = éléments importants)
- **rapide** : peu de clics pour faire une action courante (ex: ajouter une dépense)
- **fiable hors-ligne** : les coupures internet ne doivent pas bloquer l'utilisateur

### Pages du site

| Page | Adresse | Description |
|---|---|---|
| Tableau de bord | `/` | Vue d'ensemble : solde, revenus, dépenses, score, évolution, dernières transactions |
| Transactions | `/transactions` | Liste complète des revenus et dépenses |
| Ajouter une dépense | `/depenses/nouvelle` | Formulaire pour enregistrer une nouvelle dépense (fonctionne hors-ligne) |
| Score de crédit | `/score-credit` | Note de confiance financière (sur 1000), facteurs et conseils |
| Documents | `/documents` | Gestion des documents (reçus, attestations, relevés bancaires...) |
| Rapports | `/rapports` | Génération de rapports PDF (mensuel, transactions, certificat de crédit) |
| Profil | `/profil` | Informations du commerçant et liens vers les autres sections |

### Identité visuelle (design)

- **Bleu nuit** (`#0D1B2A`) : couleur principale, header, cartes importantes
- **Or** (`#D4AF37`) : éléments de prestige, succès, score de crédit
- **Vert** : revenus / montants positifs
- **Rouge** : dépenses / montants négatifs
- Police **Montserrat** pour les titres et les gros chiffres
- Police **Inter** pour le texte courant

Toutes ces valeurs sont définies dans **un seul fichier** :
`app/globals.css` (section `@theme`).

---

## 2. Installation et lancement (pour débutant)

### Prérequis

- [Node.js](https://nodejs.org/) version 18 ou plus récente
- [pnpm](https://pnpm.io/) (gestionnaire de paquets)

Si vous n'avez pas pnpm, installez-le une fois avec :

```bash
npm install -g pnpm
```

### Étapes

1. Ouvrir un terminal dans le dossier du projet (`bcx-finance`)
2. Installer les dépendances :

   ```bash
   pnpm install
   ```

3. Lancer le site en mode développement :

   ```bash
   pnpm dev
   ```

4. Ouvrir votre navigateur à l'adresse :
   [http://localhost:3000](http://localhost:3000)

Toute modification du code est visible immédiatement dans le navigateur
(pas besoin de relancer la commande).

### Construire le site pour la mise en ligne (production)

```bash
pnpm build
pnpm start
```

---

## 3. Structure du projet (où trouver quoi ?)

```
bcx-finance/
├── app/                      → Toutes les PAGES du site
│   ├── layout.js             → Le "moule" commun à toutes les pages (polices, titre du site)
│   ├── globals.css           → Couleurs, polices, styles généraux (design system BCX)
│   ├── page.js                → Page d'accueil "/" (tableau de bord)
│   ├── transactions/page.js   → Page "/transactions"
│   ├── depenses/nouvelle/     → Page "/depenses/nouvelle" (formulaire dépense)
│   ├── score-credit/page.js   → Page "/score-credit"
│   ├── documents/page.js      → Page "/documents"
│   ├── rapports/page.js       → Page "/rapports"
│   └── profil/page.js         → Page "/profil"
│
├── components/               → Petits "blocs" réutilisés sur plusieurs pages
│   ├── AppShell.js            → Structure commune (en-tête + menus + contenu)
│   ├── Navigation.js          → Menu du bas (mobile) et menu latéral (ordinateur)
│   ├── Card.js                → Une simple "carte" blanche arrondie
│   ├── Badge.js                → Petite pastille de statut (Vérifié, En attente...)
│   ├── Avatar.js               → Cercle avec les initiales du commerçant
│   └── OfflineBadge.js         → Badge "Hors ligne" qui apparaît si pas d'internet
│
├── lib/                       → Fonctions et données utilisées par les pages
│   ├── mock-data.js            → ⭐ TOUTES les données fictives du site (à modifier ici !)
│   ├── format.js               → Mise en forme des montants (ex: "450 000 FCFA")
│   ├── useOnlineStatus.js       → Détecte si l'utilisateur a internet ou pas
│   └── localStore.js            → Sauvegarde des dépenses dans le navigateur (hors-ligne)
│
└── public/                    → Fichiers statiques (icônes, images...)
```

### Comment modifier les données affichées ?

Tout est centralisé dans **`lib/mock-data.js`**. Par exemple, pour changer
le nom du commerçant ou son solde, il suffit de modifier les valeurs dans
ce fichier :

```js
export const merchant = {
  firstName: "Aminata",
  lastName: "Traoré",
  // ...
};

export const financeSummary = {
  balance: 330000, // <- changez ce nombre pour changer le solde affiché
  // ...
};
```

Aucune autre partie du code n'a besoin d'être modifiée : les pages lisent
automatiquement ces valeurs.

---

## 4. Comment fonctionne le mode hors-ligne ?

BCX Finance est conçu pour des commerçants qui n'ont pas toujours une
connexion internet stable. Deux mécanismes simples assurent ça :

1. **Détection de la connexion** (`lib/useOnlineStatus.js`)
   Un petit "hook" React qui surveille si l'appareil est connecté à
   internet. Quand ce n'est pas le cas, un badge **"Hors ligne"** apparaît
   en haut de l'écran (`components/OfflineBadge.js`), pour informer
   l'utilisateur sans bloquer son travail.

2. **Sauvegarde locale** (`lib/localStore.js`)
   Quand un commerçant ajoute une dépense via la page
   `/depenses/nouvelle`, celle-ci est immédiatement enregistrée dans le
   navigateur (via `localStorage`), **même sans internet**. Elle apparaît
   ensuite dans la liste des transactions (`/transactions`).

Plus tard, quand BCX Finance connectera une vraie base de données, il
suffira de :
- envoyer les données sauvegardées localement vers le serveur dès que la
  connexion revient (synchronisation)
- remplacer les fonctions de `lib/mock-data.js` par de vrais appels à
  une API

---

## 5. Pourquoi pas de photos / images externes ?

Le design d'origine utilisait des photos hébergées sur des serveurs
externes (Google). Pour que le site fonctionne bien hors-ligne et reste
rapide, ces photos ont été remplacées par des **avatars simples** (cercle
avec les initiales du commerçant, `components/Avatar.js`) et par des
**icônes** de la bibliothèque [lucide-react](https://lucide.dev/), qui
sont incluses directement dans le code du site (pas de chargement
externe nécessaire après la première visite).

---

## 6. Glossaire pour débutant

- **Composant** : un petit morceau de page réutilisable (ex: une carte, un bouton)
- **Page** : un fichier `page.js` dans `app/` qui correspond à une adresse du site
- **Props** : les "réglages" qu'on donne à un composant (ex: `<Avatar initials="AT" />`)
- **Hook** (`useXxx`) : une fonction spéciale de React qui ajoute un
  comportement à un composant (ex: lire l'état de la connexion internet)
- **localStorage** : un petit espace de stockage dans le navigateur, qui
  garde les données même après avoir fermé l'onglet
- **Tailwind CSS** : une façon d'écrire le style (couleurs, espacements...)
  directement dans le code HTML/JSX avec des classes comme `bg-primary`,
  `rounded-xl`, `flex`...

---

## 7. Prochaines étapes possibles

- Connecter une vraie base de données (les transactions, documents, etc.)
- Ajouter une authentification (connexion par téléphone / mot de passe)
- Générer de vrais fichiers PDF pour la page Rapports
- Ajouter une vraie synchronisation des données ajoutées hors-ligne
- Transformer le site en PWA installable (icône sur l'écran d'accueil du
  téléphone)
