# Instructions pour les agents IA

- Lire ce fichier et les instructions proches; `mobile/AGENTS.md` ajoute les règles Expo/React Native.
- Artemis est le dépôt courant. CycleFlow est une référence historique uniquement : ne pas le modifier ni le traiter comme source de vérité.
- Examiner le code et `docs/` avant d'agir. Séparer faits, hypothèses et propositions; écrire « À CONFIRMER » si inconnu.
- Le produit mobile principal est Expo/React Native. Rôle futur du frontend Vite, backend FastAPI et `training_tracker` : à confirmer.
- Respecter la portée demandée. Ne pas modifier code/configuration/données pour une tâche documentaire, ajouter de dépendance, committer ou pousser sans demande.
- Garder les routes Expo dans `mobile/src/app/`, composants partagés ailleurs dans `mobile/src/`.
- Les données de cycle, symptômes, humeur et activité sont sensibles : limiter collecte, exposition, conservation et partage; ne pas les journaliser ni ajouter de données réelles aux exemples.
- Ne pas présenter Artemis comme outil de diagnostic/contraception ni une estimation comme certitude. Avertissements, sources, revue et parcours de soins restent à valider; masquer toute indication qui dépend de critères médicaux non validés.
- Avant de mettre en œuvre stockage distant, authentification, analytique, notifications ou intégration tierce, documenter les données, finalités, protections, suppression/export conformément aux décisions canoniques. Marquer « À CONFIRMER » uniquement les détails effectivement ouverts; ne pas rouvrir ni déclasser une décision validée.
- L'allowlist CORS actuelle est locale, pas une politique de production. Configurer accès, CORS et secrets selon l'environnement avant exposition.
- Rapporter les vérifications réellement exécutées. Pour Expo, suivre `mobile/AGENTS.md` et la documentation correspondant à la version avant de toucher aux API.
