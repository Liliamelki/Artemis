# Spécification produit Artemis

## Intention
Artemis vise à aider ses utilisatrices à suivre cycle menstruel, sport et bien-être (README racine et contexte fourni). Produit en développement; l'interface n'atteste pas que le suivi fonctionne.

## Fonctions et état

| Domaine | État dans le dépôt |
|---|---|
| Accueil | Bilan vide, raccourcis journal/sport et texte éducatif; présentation/navigation seulement |
| Cycle | Route mobile et section web; placeholder, calendrier/saisie/prédictions à construire ou confirmer |
| Sport | Écran placeholder; outil Python autonome sur JSON, `Training(activity, duration, distance, calories)`; intégration à confirmer |
| Journal/bien-être | Placeholder; champs, échelles et sauvegarde à confirmer |
| Statistiques | Placeholder; indicateurs à confirmer |
| Ressources | Explore contient actuellement le contenu de démonstration du template Expo; ce n'est pas encore une bibliothèque éducative Artemis. Contenu, sources et revue à confirmer |
| Apparence | Choix mobile clair/sombre/système via contexte |
| État API | Indicateur web vérifiant seulement `GET /health` |

Le README cite statistiques et ressources comme objectifs, non capacités livrées. Public cible et inclusion ne sont pas spécifiés.

## Principes
- Présenter observations et estimations comme telles; ne pas suggérer diagnostic, traitement, contraception ou prédiction garantie.
- Donner le contrôle des données sensibles à l'utilisatrice et limiter la collecte au nécessaire.
- Accessibilité, langues, marchés, âge minimum et critères d'inclusion : **À CONFIRMER**.
- Distinguer contenus éducatifs des conseils médicaux personnalisés; sources, revue et parcours de soins à confirmer.
- Grossesse, fertilité, pathologies, partage, intégrations santé, notifications et monétisation : **À CONFIRMER**; ne pas les ajouter implicitement.

## Décisions produit requises
1. Public, terminologie, âge et marchés.
2. Données saisies, fréquence, unités, modification/suppression, erreurs.
3. Sens de « prédiction »/« bilan », règles, incertitude, revue et messages de sécurité.
4. Compte, stockage, hors ligne, export, suppression et synchronisation.
5. Sources éducatives et responsabilité éditoriale.
6. Critères de réussite et priorités.
