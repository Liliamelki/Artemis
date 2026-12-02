# État du projet

## Synthèse
Artemis est au stade fondation/prototype. Le mobile a structure Expo Router, navigation et thème; cycle, sport, journal et statistiques sont des placeholders. Le web est une maquette navigable reliée au contrôle de santé. L'API fournit uniquement ce contrôle. Le module Python manipule indépendamment un JSON d'entraînements.

## Observé
- Branche consultée : `feat/mobile-foundation`; dépôt propre au moment de l'analyse.
- Mobile : Expo `~58.0.26`, React Native `0.88.1`, Expo Router `~58.0.32` selon `mobile/package.json`.
- Routes : accueil, paramètres du thème, Explore, placeholders Cycle/Sport/Journal/Statistiques.
- Web : React/TypeScript/Vite, quatre sections de démonstration, appel à `VITE_API_URL/health`.
- API : FastAPI, `GET /health`, CORS localhost pour prototype web.
- Python : `Training(activity, duration, distance, calories)`, JSON et totaux de durée/distance.
- README de sous-projets encore issus de templates. Leurs commandes n'ont pas été exécutées ici.

## Non vérifié / à confirmer
- Installation, lancement et compilation iOS/Android/Web.
- Tests automatisés : aucun lancé pendant cette analyse.
- Stockage global des données métier non vérifié. La préférence de thème est persistée avec AsyncStorage dans `mobile/src/contexts/theme-context.tsx`. Explore contient encore le contenu de démonstration du template Expo (`mobile/src/app/explore.tsx`).
- Dépendances Python et exécution/déploiement du backend.
- Intégration mobile/API, comptes, base de données, sync et sécurité production.
- Fonctions produit, règles de cycle, ressources, conformité.

## Prochaines actions
Voir [ROADMAP.md](ROADMAP.md). Décisions de cadrage sur public, données, stockage et rôle des composants secondaires restent ouvertes.
