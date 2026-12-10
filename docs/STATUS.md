# État du projet

## Synthèse
Artemis est au stade fondation/prototype. La cible fonctionnelle V1 est documentée dans [`PRODUCT_SPEC.md`](PRODUCT_SPEC.md), le modèle logique et les questions techniques dans [`ARCHITECTURE.md`](ARCHITECTURE.md), et l'ordre des travaux dans [`ROADMAP.md`](ROADMAP.md). Les décisions documentées ne signifient pas que les fonctions sont implémentées.

## Observé dans le dépôt
- Mobile : Expo `~58.0.26`, React Native `0.88.1`, Expo Router `~58.0.32`; TypeScript configuré selon `mobile/package.json`.
- Le mobile contient une fondation Expo Router, les routes Accueil/Cycle/Sport/Journal/Statistiques et un formulaire prototype de bilan quotidien en mémoire seulement. Les symptômes distinguent l'état inconnu, les symptômes déclarés et la déclaration explicite « Aucun symptôme »; aucun état de bilan ou de section terminée n'existe. La réponse symptômes peut être enregistrée ou effacée en mémoire et l'écran Statistiques reflète immédiatement le nombre de jours ainsi que les seuils produit. Aucune sauvegarde persistante, sélection de symptômes du catalogue ni statistique détaillée n'est encore intégrée.
- Cycle, Sport, Journal et Statistiques ne disposent pas encore de persistance métier; les vues correspondantes sont des placeholders.
- La préférence de thème est persistée avec AsyncStorage dans `mobile/src/contexts/theme-context.tsx`. Explore conserve du contenu de démonstration du template Expo (`mobile/src/app/explore.tsx`).
- Web : React/TypeScript/Vite, quatre sections de démonstration, appel à `VITE_API_URL/health`.
- API : FastAPI, `GET /health`; CORS localhost prévu pour le prototype web.
- Python : `training_tracker` expose `Training(activity, duration, distance, calories)`, lecture/écriture JSON et totaux de durée/distance.
- Aucune intégration Supabase/Auth, RLS ou persistance métier cloud n'est observée dans le dépôt. Le rôle futur du web, de FastAPI et de `training_tracker` reste à confirmer.
- La documentation canonique a été harmonisée dans cette tâche; les changements restent non commités pour revue.

## Vérifications récentes
- `cd mobile; npm run lint` : réussi.
- `cd mobile; npx tsc --noEmit` : réussi.
- `cd mobile; node --test src/features/daily-check-in/symptom-response.test.mjs` : 10 tests réussis.
- Vérification web manuelle du parcours bilan → sauvegarde mémoire → écran Statistiques : le compteur et le seuil 0–4 jours s'actualisent.
- `git diff --check` : réussi après les dernières modifications.

## Non vérifié
- Installation, lancement et compilation iOS/Android/Web.
- Tests applicatifs, builds et intégrations; ils n'ont pas été exécutés pour cette mise à jour documentaire.
- Dépendances Python et exécution/déploiement du backend.
- Configuration des projets Supabase, stockage distant, comptes, synchronisation, sauvegardes et sécurité de production.
- Rôle futur du frontend Vite, de FastAPI et de `training_tracker`.

## Prochaines actions
Voir [`ROADMAP.md`](ROADMAP.md). Le schéma physique, les politiques `GRANT`/RLS, les intégrations, les tests, les minima statistiques propres aux indicateurs et les décisions de production restent à réaliser ou à confirmer dans leurs étapes prévues.
