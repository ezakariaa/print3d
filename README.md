# PrintMa3D

Site et boutique d'un atelier d'impression 3D au Maroc : services d'impression sur devis, objets prêts à commander, pièces à personnaliser, et un Espace Client qui sert aussi de back-office à l'atelier.

- **Site** : https://printma3d-7b4c7.web.app
- **API** : https://print3d-api.vercel.app/api (santé : `/api/health`)

> Le projet s'appelait auparavant « 3alam3D » ; seul le nom du dossier local le rappelle encore.

---

## Fonctionnalités

### Site public

- **Accueil** : vidéos en fond, « Sélection atelier » (5 colonnes sur grand écran, onglets Tous / Prêts à commander / À personnaliser), avis clients en défilement.
- **Boutique** (`/boutique`) : catégories, recherche, tri, thèmes populaires (#tags), filtres conservés dans l'URL, pagination.
- **Fiche produit** (`/produit/:slug`) : galerie avec défilement automatique, options (couleur, taille, texte), favoris. Un ancien slug redirige vers le nouveau.
- **Personnaliser** (`/personnaliser`) : carrousel de photos, parcours en 3 étapes, modèles personnalisables.
- **Services** et **Contact / devis** : envoi de fichiers STL ou OBJ (50 Mo maximum) vers un stockage privé.
- **Panier et commande** en 3 étapes : informations, livraison (transporteurs), paiement.
  - Paiement : à la livraison, virement bancaire, transfert Wafacash ou transfert Cash Plus. Le paiement en ligne n'est pas activé.
- **Thème clair / sombre**, bouton WhatsApp, bandeau cookies avec page `/cookies`.

### Espace Client (compte client)

- Inscription avec e-mail de vérification, et marque « vérifié » à côté de l'adresse.
- Profil, adresses, « Mes commandes » avec facture PDF, favoris, panier synchronisé entre appareils, notifications.

### Back-office (compte `ADMIN_EMAIL` uniquement)

| Section | Chemin | Contenu |
|---|---|---|
| Produits | `/admin/produits` | catalogue, images, slug unique, publication |
| Options | `/admin/options` | options de personnalisation (listes de choix, texte…) proposées sur les fiches |
| Commandes | `/admin/commandes` | filtres par statut de commande et de livraison, modification, facture |
| Devis | `/admin/devis` | demandes reçues, téléchargement des fichiers 3D |
| Services | `/admin/services` | services d'impression affichés sur le site |
| Livraison | `/admin/livraison` | transporteurs et tarifs |
| Ventes | `/admin/ventes` | chiffre d'affaires, répartition par mode de paiement |
| Charges | `/admin/charges` | dépenses de l'atelier |
| Utilisateurs | `/admin/utilisateurs` | aperçu, modification, activation, suppression |
| Avis clients | `/admin/avis` | ajout, ordre, publication des témoignages |

---

## Architecture

```
Navigateur ──► Firebase Hosting (client React, fichiers statiques)
     │
     ├──► Firebase Authentication (connexion, vérification e-mail)
     │
     └──► API Express sur Vercel ──► Firestore (base « default »)
                                 ├─► Vercel Blob (images produits)
                                 ├─► Vercel Runtime Cache (versions du catalogue)
                                 └─► Cloud Storage (fichiers de devis)
```

- **Les clients n'écrivent jamais directement dans Firestore** : `firestore.rules` refuse toute écriture côté navigateur. Tout passe par l'API, qui vérifie le jeton Firebase. Les routes `/api/admin/*` sont réservées à `ADMIN_EMAIL`.
- **Cache du catalogue** : produits, services, options, transporteurs et avis sont mis en cache par l'API, puis par le CDN.
  - Chaque modification depuis l'admin incrémente une version partagée (`_meta/cacheVersions` et le Runtime Cache) et purge le CDN.
  - Les changements apparaissent ainsi en quelques secondes, sans redéploiement.
- **Images** : les photos sont stockées en WebP sur Vercel Blob. Pour Safari et les anciens navigateurs, `/api/image.jpg?src=…` fournit une version JPEG (via sharp) quand le WebP ne s'affiche pas.

### Collections Firestore

`products`, `services`, `Options`, `orders`, `quotes`, `Users`, `Carts` (sous-collection `items`), `Wishlists`, `Notifications`, `Carriers`, `Expenses`, `Testimonials`, `_meta`.

---

## Stack

| | |
|---|---|
| Client | React 19, TypeScript, Vite, React-Bootstrap, SCSS (`client/src/styles/main.scss`), React Router, jsPDF (factures) |
| API | Node.js, Express, TypeScript, firebase-admin, sharp, `@vercel/blob` |
| Données | Firebase Authentication, Cloud Firestore, Cloud Storage |
| Hébergement | Firebase Hosting (client), Vercel (API) |

## Structure

```
.
├── client/                 # site React (Vite)
│   ├── public/             # fichiers servis tels quels (crédits photos…)
│   └── src/
│       ├── api/client.ts   # tous les appels à l'API
│       ├── components/     # Navbar, ProductCard, CookieBanner, AuthModal…
│       ├── config/         # company.ts (coordonnées, WhatsApp, bénéficiaire des transferts), avis d'exemple
│       ├── context/        # panier et favoris
│       ├── pages/          # une page par route, et les sections Admin*
│       ├── styles/         # main.scss (thèmes clair et sombre)
│       ├── utils/          # prix, factures PDF, images, consentement cookies
│       └── firebase.ts     # initialisation et fonctions d'authentification
├── server/
│   ├── src/index.ts        # l'API Express (toutes les routes)
│   ├── api/index.js        # point d'entrée Vercel (importe dist/)
│   └── vercel.json
├── firebase.json           # Hosting, règles Firestore et Storage
├── firestore.rules
├── storage.rules
└── FIREBASE_SETUP.md       # pas-à-pas de la configuration Firebase
```

---

## Démarrage en local

Prérequis : Node.js 22 ou plus récent, un projet Firebase configuré (voir [FIREBASE_SETUP.md](FIREBASE_SETUP.md)).

```bash
# 1. Dépendances
npm install --prefix server
npm install --prefix client

# 2. Variables d'environnement (voir plus bas)
cp server/.env.example server/.env
cp client/.env.example client/.env

# 3. Lancer l'API (http://localhost:4000) et le site (http://localhost:5173)
npm run dev --prefix server
npm run dev --prefix client
```

Pour travailler sur le site seulement, avec les vraies données, pointez le client vers l'API en ligne :

```bash
cd client
VITE_API_URL=https://print3d-api.vercel.app/api npx vite
```

### Variables d'environnement

**`client/.env`** (publiques, intégrées au build)

| Variable | Rôle |
|---|---|
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_APP_ID` | configuration de l'application Web Firebase |
| `VITE_API_URL` | URL de l'API, par exemple `http://localhost:4000/api` en local |
| `VITE_GA_MEASUREMENT_ID` | facultatif : identifiant Google Analytics (`G-…`), chargé seulement après « Tout accepter » |

**`server/.env`** (secrètes, jamais dans le dépôt)

| Variable | Rôle |
|---|---|
| `PROJECT_ID`, `STORAGE_BUCKET` | projet et bucket Firebase |
| `FIRESTORE_DATABASE_ID` | `default` pour ce projet |
| `ADMIN_EMAIL` | l'adresse du compte qui gère le site |
| `GOOGLE_APPLICATION_CREDENTIALS` | en local : chemin vers la clé du compte de service |
| `FIREBASE_SERVICE_ACCOUNT` | sur Vercel : le JSON de la clé du compte de service |
| `BLOB_READ_WRITE_TOKEN` | accès à Vercel Blob pour les images |
| `CLIENT_ORIGIN` | origine autorisée par CORS quand le site et l'API sont sur des domaines différents |

> Ne jamais committer `server/service-key.json` ni les fichiers `.env` : ils sont dans `.gitignore`.

---

## Déploiement

**Site (Firebase Hosting)**

```bash
npm run build --prefix client
firebase deploy --only hosting --project printma3d-7b4c7
```

**API (Vercel)**. Il faut compiler avant de déployer : `api/index.js` importe `dist/`.

```bash
cd server
npm run build
npx vercel deploy --prod
```

**Règles Firestore et Storage**

```bash
firebase deploy --only firestore:rules,storage --project printma3d-7b4c7
```

Après un déploiement, un Ctrl+F5 suffit pour voir la nouvelle version du site.

---

## À compléter

- `client/src/config/company.ts` :
  - adresse, téléphone et e-mail réel (l'e-mail actuel est un exemple) ;
  - ICE, RC et IF imprimés sur les factures ;
  - bénéficiaire Wafacash / Cash Plus (`cashTransfer`).
- `VITE_GA_MEASUREMENT_ID` pour activer la mesure d'audience.
- Avis clients : la section de l'accueil reste masquée tant qu'aucun avis n'est publié. Les avis d'exemple sont des brouillons, à ne pas publier comme de vrais avis.
