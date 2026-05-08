# Application Web de Gestion de Notes Personnelles

Projet full-stack : API REST **Laravel 11** avec **Laravel Sanctum** (jetons), base **SQLite ou MySQL**, et interface **React** (Vite, React Router, Axios, Tailwind CSS).

## Arborescence

- `backend/` — Application Laravel (API uniquement)
- `frontend/` — Single Page Application React

## Prérequis

- PHP 8.2+, Composer
- Node.js 18+ et npm
- SQLite *ou* MySQL / MariaDB

## Configuration du backend

```bash
cd backend
composer install
copy .env.example .env   # ou cp sous Unix / macOS
php artisan key:generate
```

### Base de données

**SQLite (simple)** — dans `.env` :

```env
DB_CONNECTION=sqlite
```

Créer le fichier si besoin : `New-Item database/database.sqlite` (PowerShell) ou `touch database/database.sqlite`.

**MySQL** — renseigner `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, puis créer la base vide.

Puis :

```bash
php artisan migrate:fresh --seed
```

### Comptes créés par le seeder

| Email                | Mot de passe      |
| -------------------- | ----------------- |
| `demo@example.com`   | `DemoNotes2026!`  |
| `test@example.com`   | `TestNotes2026!`  |

Lancer le serveur API :

```bash
php artisan serve
```

L’API est disponible sous `http://localhost:8000/api`.

## Configuration du frontend

```bash
cd frontend
npm install
copy .env.example .env
```

En développement, **`VITE_API_URL` doit rester vide** dans `frontend/.env` : Vite envoie alors `/api` vers Laravel sur `http://127.0.0.1:8000`, ce qui évite la plupart des erreurs « Network Error » et les problèmes CORS / `localhost` (IPv6) sous Windows.

Si vous appelez l’API sans le proxy, utilisez de préférence :

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

### Démarrage recommandé (un seul terminal)

À la **racine** du dossier `gestionnotes` (pas dans `frontend/` seulement) :

```bash
npm install
npm run dev
```

Cela démarre **Laravel** sur `127.0.0.1:8000`, attend que le port réponde, puis lance **Vite**. Le proxy `/api` fonctionne sans erreur `ECONNREFUSED`.

### Démarrage manuel (deux terminaux)

Si vous préférez séparer :

1. Terminal 1 — `cd backend` puis `php artisan serve --host=127.0.0.1 --port=8000`
2. Terminal 2 — `cd frontend` puis `npm run dev`

Ouvrir l’URL affichée par Vite (souvent `http://localhost:5173`).

### Erreur `ECONNREFUSED 127.0.0.1:8000` (proxy Vite)

Cela signifie que **rien n’écoute sur le port 8000** au moment où Vite proxifie `/api`.

1. Utilisez **`npm run dev` à la racine** du projet (voir ci-dessus), **ou**
2. Lancez **`php artisan serve`** dans `backend/` **avant** `npm run dev` dans `frontend/`.

Si le port 8000 est pris, utilisez par exemple `php artisan serve --port=8001`, puis dans `frontend/.env` :

```env
VITE_PROXY_TARGET=http://127.0.0.1:8001
```

Redémarrez le frontend. Pour un autre hôte (WSL, IP locale), mettez la même URL dans `VITE_PROXY_TARGET`.

**XAMPP (Apache)** : si l’API est servie sur le port 80, mettez par exemple `VITE_PROXY_TARGET=http://127.0.0.1` (et adaptez la config Apache pour que `/api` pointe vers Laravel).

## Endpoints API

| Méthode | Route             | Description                                              |
| ------- | ----------------- | -------------------------------------------------------- |
| POST    | `/api/register`   | Inscription (nom, email, mot de passe)                   |
| POST    | `/api/login`      | Connexion ; réponse avec jeton Bearer                    |
| POST    | `/api/logout`     | Révoque le jeton courant (authentifié)                   |
| GET     | `/api/notes`      | Liste des notes de l’utilisateur (tri date décroissante) |
| POST    | `/api/notes`      | Création                                                 |
| PUT     | `/api/notes/{id}` | Mise à jour                                              |
| DELETE  | `/api/notes/{id}` | Suppression                                              |

Les priorités en base : `low`, `medium`, `high`.

## Fonctionnalités de l’interface

- Pages `/login`, `/register`, `/notes` (protégée)
- CRUD, toasts, filtre par priorité, recherche, tri des dates, réinitialisation des filtres
- Export **JSON** et **CSV**
- **Duplication** d’une note
- **Modale** de confirmation avant suppression définitive
- **Thème clair / sombre** (mémorisé dans le navigateur)
- Cartes de statistiques (après filtres)
- Dates en français côté API (`APP_LOCALE=fr` recommandé dans `backend/.env`)

## Build de production du frontend

```bash
cd frontend
npm run build
```

Sortie dans `frontend/dist`.
