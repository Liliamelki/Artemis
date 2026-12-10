# État du projet

## Synthèse
Artemis est au stade fondation/prototype. La cible fonctionnelle V1 est documentée dans [`PRODUCT_SPEC.md`](PRODUCT_SPEC.md), le modèle logique et les questions techniques dans [`ARCHITECTURE.md`](ARCHITECTURE.md), et l'ordre des travaux dans [`ROADMAP.md`](ROADMAP.md). Les décisions documentées ne signifient pas que les fonctions sont implémentées.

## Observé dans le dépôt
- Mobile : Expo `~58.0.26`, React Native `0.88.1`, Expo Router `~58.0.32`; TypeScript configuré selon `mobile/package.json`.
- Le mobile contient une fondation Expo Router, les routes Accueil/Cycle/Sport/Journal/Statistiques et un formulaire prototype de bilan quotidien en mémoire locale seulement. Le formulaire propose encore « Complétée sans symptôme », en contradiction avec la règle produit validée qui exclut tout état de section terminée. Ce prototype ne sauvegarde pas les données.
- Cycle, Sport, Journal et Statistiques ne disposent pas encore de persistance métier; les vues correspondantes sont des placeholders.
- La préférence de thème est persistée avec AsyncStorage dans `mobile/src/contexts/theme-context.tsx`. Explore conserve du contenu de démonstration du template Expo (`mobile/src/app/explore.tsx`).
- Web : React/TypeScript/Vite, quatre sections de démonstration, appel à `VITE_API_URL/health`.
- API : FastAPI, `GET /health`; CORS localhost prévu pour le prototype web.
- Python : `training_tracker` expose `Training(activity, duration, distance, calories)`, lecture/écriture JSON et totaux de durée/distance.
- Aucune intégration Supabase/Auth, RLS ou persistance métier cloud n'est observée dans le dépôt. Le rôle futur du web, de FastAPI et de `training_tracker` reste à confirmer.
- La documentation canonique a été harmonisée dans cette tâche; les changements restent non commités pour revue.

## Non vérifié
- Installation, lancement et compilation iOS/Android/Web.
- Tests applicatifs, builds et intégrations; ils n'ont pas été exécutés pour cette mise à jour documentaire.
- Dépendances Python et exécution/déploiement du backend.
- Configuration des projets Supabase, stockage distant, comptes, synchronisation, sauvegardes et sécurité de production.
- Rôle futur du frontend Vite, de FastAPI et de `training_tracker`.

## Prochaines actions
Voir [`ROADMAP.md`](ROADMAP.md). Le schéma physique, les politiques `GRANT`/RLS, les intégrations, les tests, les minima statistiques propres aux indicateurs et les décisions de production restent à réaliser ou à confirmer dans leurs étapes prévues.
