# Registre des décisions Artemis

Ce registre sépare les exigences et choix cible explicitement validés, les recherches techniques encore nécessaires, les points produit à confirmer et les faits actuels du dépôt. Une décision cible n'implique pas que la fonction soit déjà implémentée.

## Décisions validées

| Sujet | Décision cible validée | Portée et référence |
|---|---|---|
| Produit et plateformes | Application mobile Artemis de suivi du cycle menstruel, du sport et du bien-être, pour iOS et Android; français et anglais. | `docs/PRODUCT_SPEC.md` |
| Navigation et technologies mobiles | Cinq onglets : Accueil, Cycle, Sport, Journal et Statistiques. Cible mobile : Expo, React Native et TypeScript. Interface, logique métier TypeScript et services d'accès aux données sont séparés. | `docs/PRODUCT_SPEC.md` et `docs/ARCHITECTURE.md` |
| Source des données | Architecture cloud-first avec Supabase PostgreSQL comme source de vérité; cache local minimal, qui ne remplace pas l'état serveur. | `docs/PRODUCT_SPEC.md` et `docs/ARCHITECTURE.md` |
| Authentification et accès privé | Authentification via Supabase Auth; RLS stricte sur les données personnelles afin que chaque utilisatrice n'accède qu'aux siennes. Aucune clé `service_role` dans le mobile; opérations privilégiées côté serveur. | Exigence d'architecture cible. Politiques précises et environnement serveur non définis ci-dessous. |
| Confidentialité et analyses | Le journal est exclu des statistiques, recommandations et autres analyses. Les statistiques utilisent les données structurées. Les retours sont séparés des données de santé. | `docs/PRODUCT_SPEC.md` et `docs/ARCHITECTURE.md` |
| Données réelles et résultats | Données saisies/enregistrées distinctes des prédictions, estimations, statistiques et recommandations. Estimations de cycle fondées sur l'historique personnel, incertitude visible; ni cycle universel de 28 jours, ni garantie, ni usage contraceptif. | Exigences produit et architecture. Calculs exacts encore à rechercher/confirmer. |
| Cycle et bilans | Quatre phases; spotting distinct des règles et ne démarrant pas un cycle; saisie rétroactive; bilan quotidien unique par utilisatrice/date; périodes non chevauchantes et jours de règles associés à leur période. Données non renseignées inconnues, sauf absence de choix de saignement dans un bilan enregistré. | `docs/PRODUCT_SPEC.md` et `docs/ARCHITECTURE.md` |
| Symptômes | Catalogue Artemis partagé; plusieurs symptômes possibles par jour sans doublon du même symptôme; favoris propres à chaque utilisatrice. | Exigences produit et intégrité V1. |
| Sport | Saisie manuelle et import autorisé depuis Apple Health/Health Connect; source identifiable; déduplication; conflits visibles et aucune écriture silencieuse par-dessus une modification manuelle. | Exigences produit et intégrité V1. |
| Journal et V1/V2 | Entrées texte libre personnelles, plusieurs par jour; pas d'analyse IA ni d'utilisation analytique du contenu en V1. Photos et catégories de journal sont envisagées pour V2, pas pour V1. | `docs/PRODUCT_SPEC.md` |
| Statistiques et recommandations | Vues/comparaisons et filtres définis dans la spécification; recommandations individuelles sur règles explicables et testées, avec données justificatives et nombre d'observations. Pas de recommandation si données insuffisantes; aucune causalité, aucun diagnostic, aucune généralisation. Aucune table dédiée aux statistiques décidée. | `docs/PRODUCT_SPEC.md` et `docs/ARCHITECTURE.md` |
| Bibliothèque et retours | Bibliothèque éditoriale dans Supabase, modifiable sans mise à jour de l'app; articles français/anglais avec langue indiquée. Pas de favoris d'articles V1. Espaces Suggestions et Support distincts; retours séparés des données de santé. | `docs/PRODUCT_SPEC.md` |
| Notifications et accessibilité | Quatre catégories de notifications réglables séparément; au plus un rappel quotidien pour le bilan; contenu explicite, pas de mode discret ni de boîte interne V1. Exigences d'accessibilité VoiceOver/TalkBack, texte adaptable, contraste, zones tactiles et graphiques lisibles sans couleur seule. | `docs/PRODUCT_SPEC.md` |
| Intégrité et suppression | Modifications/suppressions sans perte silencieuse; déduplication des activités importées; suppression de compte couvrant toutes les données personnelles de l'utilisatrice. | `docs/ARCHITECTURE.md` et `docs/PRODUCT_SPEC.md` |

**Ancienne mention remplacée :** une version antérieure de ce registre marquait le choix « local ou distant » **À CONFIRMER**. Cette hésitation est dépassée par la décision cloud-first avec Supabase PostgreSQL. L'intégration réelle n'est toutefois pas présente dans l'état actuel du dépôt.

## Recherches et choix techniques encore ouverts

Ces sujets demandent une conception ou une vérification technique; aucun mécanisme précis n'est arrêté :

- Schéma PostgreSQL détaillé, colonnes, relations physiques, contraintes et processus de migration. L'inventaire et certaines relations fonctionnelles sont documentés dans `docs/ARCHITECTURE.md`; ils ne constituent pas le schéma SQL.
- Définition et validation des politiques RLS détaillées, notamment pour contenus partagés et données personnelles.
- Environnement serveur, gestion des secrets et liste des opérations privilégiées qui doivent s'y exécuter.
- Besoin concret éventuel de FastAPI en V1; il n'est pas retenu par défaut.
- Étendue/durée du cache, fonctionnement hors ligne, reprise de synchronisation, statuts d'enregistrement, déduplication et résolution des conflits.
- Identité technique des activités importées et correspondance des données Apple Health/Health Connect.
- Mode et lieu de calcul des statistiques, prédictions et recommandations; actualisation des résultats après modification ou suppression.
- Méthodes de test des règles de recommandation et de l'isolation du journal des analyses.
- Sauvegarde, rétention, export, suppression, environnements et région d'hébergement.

## Points produit À CONFIRMER

Les détails non décidés restent ouverts dans `docs/PRODUCT_SPEC.md`, notamment :

- Champs modifiables du profil, options d'unités et de thème, comportement détaillé des sessions et parcours de suppression sécurisée.
- Libellés des échelles, dates/fuseaux des bilans, contenu des catalogues, critères de calcul et affichage de l'incertitude.
- Seuil de données suffisantes, règles concrètes des recommandations, contenu du résumé hebdomadaire et filtres calendaires.
- Catégories, format, sources et validation éditoriale de la bibliothèque.
- Contenu et conservation des retours, éventuelles coordonnées, rattachement éventuel à un compte et adresse courriel de support à ajouter.
- Horaires, fréquences, déclencheurs et textes des notifications; comportement si les permissions système sont refusées.
- Critères d'accessibilité, marchés, âge minimum, exigences de conformité et critères de bêta/publication.
- Limites et modalités futures des photos/catégories du journal en V2.

Ne pas convertir ces inconnues en décisions sans confirmation ou vérification requise.

## Faits et historique du dépôt (ne sont pas des décisions cible)

| Sujet | Fait observé | Source |
|---|---|---|
| Mobile | Expo SDK 58, React Native 0.88, Expo Router et TypeScript configuré. Plusieurs écrans de domaine sont encore des placeholders; la préférence de thème est persistée localement avec AsyncStorage. | `mobile/package.json`, `mobile/src/app/`, contexte de thème |
| Prototype web | React/TypeScript/Vite; la maquette appelle l'endpoint de santé. Son avenir n'est pas décidé. | `frontend/` |
| Backend | FastAPI n'implémente actuellement que `GET /health`; aucune authentification, base Supabase ou API métier observée. | `backend/app/main.py` |
| Module Python | `training_tracker` lit/écrit localement des entraînements JSON et n'est pas intégré au mobile ou à l'API. | `training_tracker/` |
| CycleFlow | Ancien projet de référence uniquement; ne pas le modifier ni l'utiliser comme source actuelle de vérité. | Contexte projet |

L'état du dépôt est distinct des choix cible : Supabase Auth, PostgreSQL/RLS, les services métier et la persistance cloud ne sont pas encore implémentés.

## Format pour les prochaines décisions

Ajouter une entrée datée seulement lorsqu'une date est connue, avec le sujet, la décision, son fondement et ses conséquences. Distinguer explicitement décision validée, recherche technique et point **À CONFIRMER**; ne pas inférer une décision de la seule présence d'un composant dans le dépôt.
