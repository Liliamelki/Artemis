# Architecture Artemis

## État observé

| Composant | Emplacement | État vérifié |
|---|---|---|
| Mobile | `mobile/` | Expo SDK 58, React Native 0.88, Expo Router; routes dans `src/app/`; thème clair/sombre/système. Cycle, sport, journal, statistiques sont des placeholders. |
| Prototype web | `frontend/` | React 19, TypeScript, Vite; navigation de démonstration; `src/api/health.ts` appelle `VITE_API_URL/health`. |
| API | `backend/app/main.py` | FastAPI 0.1.0 déclaré; seul `GET /health`; CORS localhost pour frontend, GET seulement, sans credentials. |
| Module sport | `training_tracker/` | Python autonome : dataclass `Training`, lecture/écriture JSON, totaux durée/distance. Le main ajoute Volleyball à `trainings.json`. |

Versions Python et déploiement API : **À CONFIRMER**. Aucun endpoint métier cycle/journal/sport ou persistance de ces domaines dans le mobile n'a été observé.

## Flux actuel

```mermaid
flowchart LR
 W[Prototype React/Vite] -->|VITE_API_URL/health| A[FastAPI GET /health]
 M[App Expo] -. aucun appel API observé .-> A
 T[training_tracker JSON local] -. indépendant .-> A
```

## Architecture cible (à confirmer)

La direction produit est une app mobile Expo/React Native de suivi du cycle, sport et bien-être. Rôle futur du web, backend, module Python, modèle de données, persistance, compte, synchronisation et déploiement : **À CONFIRMER**. Ce schéma est une possibilité, pas une décision.

```mermaid
flowchart LR
 UI[App mobile] --> D[Logique métier à définir] --> S[Persistance/sync à confirmer]
 S -. si retenu .-> API[FastAPI, rôle à confirmer]
 WEB[Web, maintien à confirmer] -. destination à confirmer .-> API
```

## Contraintes
- Les données de cycle/bien-être exigent une politique de confidentialité avant choix stockage, sauvegarde, télémétrie ou synchronisation.
- Pas d'authentification, base de données ou endpoint métier observé dans l'API.
- Règles de calcul et validation métier/clinique non définies.
- Hors ligne, export/suppression, migration et sauvegarde : **À CONFIRMER**.
- CycleFlow n'est ni dépendance ni source actuelle de vérité.
