# TERRA-MÈTRE — Vente & location de matériel topographique

Site vitrine (React + Vite) et API (Python FastAPI + base de données) pour la vente et la location de drones RTK, stations totales, récepteurs GNSS et accessoires, avec la fiche métrologique de chaque appareil.

```
terra-metre/
├── src/                      # Front React
│   ├── data/equipments.js    # Données vitrine (mode statique)
│   ├── services/api.js       # Bascule API ⇄ mode vitrine selon VITE_API_URL
│   ├── utils/format.js       # FCFA + remises location (-10 % ≥4 j, -20 % ≥8 j, -30 % ≥22 j)
│   ├── components/ pages/ context/
├── public/images/equipements # Photos .webp (front statique)
├── backend/                  # API FastAPI + SQLModel + Alembic
│   ├── app/ (main, models, schemas, pricing, db)
│   ├── seed.py  seed_data.json  tests/  alembic/  Dockerfile
│   └── media/equipements     # Photos servies par l'API (/media/...)
├── scripts/convertir_photos.py
└── .github/workflows/deploy-pages.yml
```

## 1. Front en local

```bash
npm install
npm run dev            # http://localhost:5173  (mode vitrine, sans API)
```

Pour brancher l'API locale, crée un fichier `.env` à la racine :
```
VITE_API_URL=http://localhost:8000
```

## 2. Back-end Python en local (Windows / WSL / Linux)

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows  (Linux/WSL : source .venv/bin/activate)
pip install -r requirements.txt
copy .env.example .env          # Linux : cp .env.example .env
alembic upgrade head            # crée les tables
python seed.py                  # 19 équipements + unités + historique de calibrage
uvicorn app.main:app --reload   # http://localhost:8000/docs
pytest                          # 16 tests (remises, chevauchements, devis)
```

### Endpoints
| Méthode | Route | Rôle |
|---|---|---|
| GET | `/api/health` | État du service |
| GET | `/api/equipements?category=&mode=&discipline=&in_stock=&q=` | Catalogue filtré |
| GET | `/api/equipements/{slug}` | Fiche + historique de calibrage |
| POST | `/api/locations/disponibilite` | Unités libres, prix remisé, caution |
| POST | `/api/devis` | Vérifie le stock, recalcule les montants, réserve les unités |
| PATCH | `/api/admin/equipements/{id}` | Prix, stock, image… (header `X-Admin-Token`) |
| POST | `/api/admin/equipements/{id}/calibrages` | Nouveau passage au banc |
| GET/PATCH | `/api/admin/devis[/{reference}]` | Liste / statut des devis |
| GET/PATCH | `/api/admin/reservations[/{id}]` | Suivi des locations |

L'interface Swagger `/docs` permet de tester les routes admin (bouton « Try it out », renseigner `X-Admin-Token`).

## 3. Photos des produits

1. Mets tes photos dans un dossier `photos/`, nommées avec le slug :
   `dji-matrice-350-rtk-p1`, `dji-mavic-3-enterprise-rtk`, `topcon-gt-1200`, `topcon-gm-55`, `trimble-r12i`, `trimble-r580`, `trepied-leica-gst20-9`, `prisme-leica-gpr121-ctp104` (+ `.jpg` / `.png`).
2. `pip install pillow` puis `python scripts/convertir_photos.py photos`
   → crée les `.webp` 4:3 dans `public/images/equipements/` **et** `backend/media/equipements/`.

Sans photo, le site affiche automatiquement un schéma de l'appareil.

## 4. Déployer l'API (Render, gratuit)

1. render.com → **New → PostgreSQL** (copie l'« Internal Database URL »).
2. **New → Web Service** → ton dépôt GitHub → *Root Directory* : `backend` → *Runtime* : **Docker**.
3. Variables d'environnement :
   - `DATABASE_URL` = URL PostgreSQL
   - `ALLOWED_ORIGINS` = `https://<ton-username>.github.io`
   - `ADMIN_TOKEN` = un long mot de passe aléatoire
4. Le Dockerfile lance automatiquement `alembic upgrade head`, `seed.py` puis l'API.
5. Note l'URL, par ex. `https://terra-metre-api.onrender.com`.

## 5. Publier le site sur GitHub Pages

```bash
git init
git add .
git commit -m "TERRA-MÈTRE : site vitrine + API"
git branch -M main
git remote add origin https://github.com/<ton-username>/terra-metre.git
git push -u origin main
```

Puis sur GitHub :
1. **Settings → Pages → Source : GitHub Actions**.
2. (Quand l'API est en ligne) **Settings → Secrets and variables → Actions → New repository secret** : `VITE_API_URL` = URL Render.
3. Onglet **Actions** → relancer le workflow si besoin. Le site est publié sur `https://<ton-username>.github.io/terra-metre/`.

Sans `VITE_API_URL`, le site reste en **mode vitrine** : catalogue, calcul des remises et demande de devis confirmée par WhatsApp (pense à remplacer le numéro dans `src/pages/Quote.jsx`).
