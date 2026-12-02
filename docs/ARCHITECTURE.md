# Architecture Artemis

## Implémentation actuelle observée

Le dépôt contient plusieurs composants distincts. Leur présence ne signifie pas qu'ils font tous partie de l'architecture cible V1.

| Composant | Emplacement | État vérifié |
|---|---|---|
| Application mobile | `mobile/` | Expo SDK 58, React Native 0.88 et Expo Router. TypeScript est configuré. Les routes se trouvent dans `src/app/`; Cycle, Sport, Journal et Statistiques sont des placeholders. Le contexte de thème persiste la préférence avec AsyncStorage. |
| Prototype web | `frontend/` | React 19, TypeScript et Vite; navigation de démonstration. `src/api/health.ts` appelle `VITE_API_URL/health`. |
| API | `backend/app/main.py` | FastAPI 0.1.0 déclaré; seul `GET /health`. CORS autorise les origines localhost du prototype web, avec GET seulement et sans credentials. |
| Module sport | `training_tracker/` | Module Python indépendant : dataclass `Training`, lecture/écriture JSON et totaux de durée/distance. Le main ajoute Volleyball à `trainings.json`. |

Versions Python et déploiement API : **À CONFIRMER**. Aucun accès Supabase, authentification, politique RLS, base de données ou endpoint métier n'est actuellement observé. Le mobile n'appelle pas le backend dans les routes examinées; aucune persistance métier cycle, activité ou journal n'est visible.

## Flux actuel

```mermaid
flowchart LR
 W[Prototype React/Vite] -->|VITE_API_URL/health| A[FastAPI GET /health]
 M[App Expo / React Native] -. aucun appel API observé .-> A
 M -->|préférence de thème| L[AsyncStorage local]
 T[training_tracker] -->|JSON local| J[trainings.json]
```

Le module d'entraînement est indépendant de l'API et du mobile. Supabase, l'authentification et le stockage métier cloud décrits ci-dessous ne sont pas implémentés dans l'état observé.

## Architecture cible mobile V1

Les principes ci-dessous décrivent la cible produit demandée, pas l'implémentation actuelle.

- **Application mobile :** Expo, React Native et TypeScript pour iOS et Android.
- **Interface :** écrans et composants d'interface séparés de la logique métier.
- **Logique métier :** couche TypeScript indépendante de l'interface, portant les règles métier.
- **Services de données :** services dédiés aux accès et mutations de données; l'interface et la logique métier ne réalisent pas directement ces accès.
- **Source de vérité :** Supabase PostgreSQL est la source principale des données produit. L'architecture est cloud-first et le cache local reste minimal; il ne remplace pas l'état serveur.
- **Identité et accès aux données personnelles :** authentification via Supabase Auth. Appliquer des politiques RLS strictes à toutes les données personnelles afin que chaque utilisatrice n'accède qu'à ses propres données; les tables privées comportent un identifiant utilisateur associé au compte propriétaire.
- **Journal :** conserver une séparation stricte entre le journal et les autres données et traitements. Les statistiques et recommandations utilisent les données structurées prévues à cet effet, jamais le texte du journal.
- **Contenus partagés :** appliquer des règles d'accès distinctes aux contenus partagés de la bibliothèque et du catalogue commun, séparées des règles des données personnelles.
- **Données observées et estimations :** les données saisies/enregistrées doivent rester distinctes des prédictions et estimations dans les échanges entre couches et leur présentation.
- **Intégrité :** les modifications et suppressions doivent préserver la cohérence des données.
- **API FastAPI :** non retenue par défaut pour la V1; ne l'ajouter que si un besoin concret le justifie.
- **Accès privilégiés :** la clé Supabase `service_role` et toute autre clé privilégiée ne sont jamais intégrées à l'application mobile. Les opérations privilégiées sont exécutées côté serveur.

```mermaid
flowchart LR
 UI[Interface Expo / React Native] --> D[Logique métier TypeScript indépendante de l'interface]
 D --> S[Services dédiés aux données]
 S --> AUTH[Supabase Auth]
 S --> DB[Supabase PostgreSQL]
 DB --> RLS[RLS : données privées accessibles à leur propriétaire]
 STRUCT[Événements et mesures structurés] --> STATS[Statistiques et recommandations]
 JOURNAL[Contenu du journal] -. exclu .-> STATS
 REC[Enregistrements] --> EST[Prédictions et estimations distinctes]
 PRIV[Opérations sensibles / clés privilégiées] --> SRV[Exécution côté serveur]
 SRV --> DB
```

Le diagramme exprime les responsabilités et frontières cibles. Il ne définit pas le schéma SQL, les interfaces détaillées ni le mécanisme d'exécution côté serveur.

## Flux de données cible V1

Ces règles définissent le comportement attendu du flux cible; elles ne décrivent pas un flux déjà implémenté.

- Supabase PostgreSQL est la source de vérité des données produit.
- L'application échange avec Supabase par les services dédiés et les accès sécurisés prévus par Supabase Auth et RLS.
- Le cache local reste minimal et sert uniquement à soutenir l'expérience; il ne remplace jamais les données serveur ni leur état faisant foi.
- Rendre visibles et récupérables les erreurs réseau et de synchronisation.
- Tant qu'une donnée n'est pas synchronisée avec succès, l'interface la présente comme en attente/non synchronisée, jamais comme sauvegardée sur le serveur.
- Les données enregistrées restent identifiables séparément des données dérivées : statistiques, prédictions et recommandations. Les calculs statistiques utilisent les données sources structurées pertinentes et excluent le journal.

À CONFIRMER : contenu exact du cache, durée et invalidation; comportement et reprise des opérations en cas d'erreur réseau ou de synchronisation; libellés des états d'enregistrement local et serveur; lieu et moment de calcul des données dérivées, et règles de leur actualisation après modification ou suppression des données sources.

## Inventaire conceptuel des entités V1

Les noms et rôles ci-dessous constituent l'inventaire fonctionnel demandé. Ils ne définissent pas le schéma SQL, les colonnes ou les politiques d'accès détaillées; les relations logiques sont décrites dans la section suivante. La sensibilité indique la nature des données attendues d'après les fonctions produit; elle ne constitue pas une qualification réglementaire.

| Entité | Rôle fonctionnel | Données personnelles ou sensibles |
|---|---|---|
| `profiles` | Informations de profil et de compte de l'utilisatrice. | Personnelles; les champs exacts au-delà du nom et de l'âge facultatif restent à confirmer. |
| `periods` | Périodes menstruelles enregistrées, y compris modifications rétroactives. | Oui — données sensibles de santé. |
| `period_days` | Détails quotidiens associés au suivi des règles, dont leur intensité. | Oui — données sensibles de santé. Rattachés à leur période selon les relations logiques ci-dessous. |
| `spotting_logs` | Enregistrements de spotting, distincts des règles et ne démarrant pas un cycle. | Oui — données sensibles de santé. |
| `daily_logs` | Bilan quotidien portant notamment sur sommeil, humeur, stress et énergie. | Oui — données sensibles de santé et de bien-être. |
| `symptom_catalog` | Catalogue Artemis partagé de symptômes, incluant les symptômes liés au sport et à la récupération. | Non par lui-même — contenu de référence commun, sans données d'une utilisatrice. |
| `user_symptom_preferences` | Préférences individuelles, notamment les symptômes favoris. | Oui — données personnelles liées aux symptômes, à protéger comme sensibles. |
| `symptom_entries` | Symptômes consignés par jour et leur intensité. | Oui — données sensibles de santé. |
| `workouts` | Activités sportives saisies ou importées et leurs informations produit. | Oui — données personnelles d'activité, à protéger comme sensibles. |
| `journal_entries` | Entrées de journal en texte libre. | Oui — données personnelles potentiellement très sensibles; elles restent isolées des analyses. |
| `user_feedback` | Suggestions et retours de support envoyés par l'utilisatrice. | Potentiellement personnelles; elles doivent rester séparées des données de santé. La collecte éventuelle d'identifiants ou de coordonnées reste à confirmer. |
| Contenus de la bibliothèque | Articles éducatifs en français ou en anglais, classés par catégories. | Non — contenu éditorial partagé, pas de données personnelles ou de santé propres à une utilisatrice. |

### Relations logiques

- Un profil appartient à un compte utilisateur.
- Un compte utilisateur possède plusieurs périodes (`periods`), bilans quotidiens (`daily_logs`), entrées de symptômes (`symptom_entries`), activités sportives (`workouts`) et entrées de journal (`journal_entries`).
- Une période (`periods`) regroupe ses jours de règles (`period_days`).
- Le spotting (`spotting_logs`) est indépendant des périodes et n'en démarre pas une; il reste une donnée privée rattachée à son utilisatrice selon les règles d'accès par propriétaire.
- Chaque entrée de symptôme (`symptom_entries`) référence un symptôme du catalogue commun (`symptom_catalog`). Les favoris et préférences de symptômes (`user_symptom_preferences`) sont propres à chaque utilisatrice et se rapportent au catalogue commun.
- Chaque activité sportive (`workouts`) a une source : manuelle, Apple Health ou Health Connect.
- Les retours (`user_feedback`) restent séparés des données de santé.
- Les articles de la bibliothèque sont des contenus partagés, pas des données personnelles.

À CONFIRMER : cardinalité exacte entre compte et profil; liens de stockage entre le statut « Règles »/« Spotting » d'un bilan quotidien, `period_days` et `spotting_logs`, ainsi que le lien entre `daily_logs` et `symptom_entries`; association des retours à un compte ou à un profil; rôles autorisés à créer ou modifier les contenus partagés de la bibliothèque.

### Règles d'intégrité des données — cible V1

- Pour une même utilisatrice, une période ne peut pas chevaucher une autre période.
- Chaque jour de règles enregistré appartient à la période qui le regroupe.
- Un bilan quotidien est unique par utilisatrice et par date.
- Plusieurs entrées de symptômes sont permises par jour, mais le même symptôme ne peut pas être dupliqué dans une journée.
- Les activités importées doivent pouvoir être identifiées et dédupliquées.
- Les modifications et suppressions ne doivent pas écraser ni faire perdre silencieusement des données existantes.
- La suppression d'un compte doit couvrir toutes les données personnelles de cette utilisatrice.

À CONFIRMER : définition des bornes d'une période et traitement des périodes qui se touchent; comportement lors d'une modification rétroactive créant un chevauchement; règles temporelles pour vérifier qu'un jour de règles appartient à une période; fuseau/date utilisés pour l'unicité d'un bilan; identité utilisée pour dédupliquer les activités importées et traitement d'une activité déjà modifiée manuellement; comportement à présenter en cas de conflit lors de modifications ou suppressions; délai d'exécution et propagation de la suppression des données personnelles jusque dans les sauvegardes.

### Calcul des statistiques

Les statistiques sont calculées à partir des données sources structurées pertinentes aux vues demandées. Le contenu de `journal_entries` n'est jamais une source de calcul. Aucune table dédiée aux statistiques n'est décidée pour l'instant. Les données sources exactes utilisées par chaque indicateur et le lieu/mode de calcul restent à confirmer.

## Sécurité, confidentialité et cohérence

Les points ci-dessous décrivent les protections attendues de l'architecture cible; ils ne sont pas déjà implémentés dans l'état actuel observé.

- Authentifier les utilisatrices via Supabase Auth.
- Appliquer une RLS stricte à toutes les données personnelles; chaque utilisatrice ne peut accéder qu'à ses propres données.
- Ne jamais intégrer la clé Supabase `service_role` ni aucune clé privilégiée dans l'application mobile. Exécuter les opérations privilégiées uniquement côté serveur.
- Isoler le journal des données structurées et de tous les traitements de statistiques ou recommandations. Ne jamais inclure son contenu dans ces calculs.
- Garder les retours (`user_feedback`) séparés des données de santé.
- Distinguer les contenus partagés des données personnelles et définir des règles d'accès propres à chaque catégorie.
- Préserver la distinction entre les valeurs saisies/enregistrées et les estimations ou prédictions; ne pas transformer une estimation en donnée confirmée.
- Respecter les règles d'intégrité de la cible V1 ci-dessus pour préserver la cohérence lors des modifications et suppressions.
- Minimiser le cache local, notamment pour les données sensibles. Les contenus et durées exacts du cache restent à définir.
- Ne pas journaliser de données de santé ou le texte du journal.
- Supabase, les politiques RLS, les traitements serveur et le stockage cloud doivent être configurés avant un usage de production; cette architecture cible ne vaut pas preuve de configuration existante.

## Autres composants et périmètre

Le prototype Vite, le backend FastAPI actuel et `training_tracker` existent dans le dépôt, mais leur rôle après l'adoption de l'architecture mobile/Supabase n'est pas décidé. FastAPI n'est pas prévu en V1 sans besoin concret. Le maintien, l'intégration ou le retrait futur des composants secondaires reste **À CONFIRMER**.

CycleFlow est une référence historique uniquement; ce n'est ni une dépendance ni une source actuelle de vérité et il ne doit pas être modifié.

## Décisions techniques à confirmer

- Détail du schéma SQL : colonnes, types, relations et conventions de nommage. L'inventaire fonctionnel ci-dessus ne fixe pas le schéma.
- Politiques RLS détaillées et mécanismes de vérification; principes d'accès par propriétaire déjà établis ci-dessus.
- Règles de lecture et de modification des contenus partagés, et permissions d'accès aux retours séparés des données de santé.
- Environnement d'exécution serveur pour les opérations privilégiées, gestion des secrets et liste exacte des opérations concernées.
- Critère concret qui justifierait FastAPI ou un autre composant serveur en V1.
- Données pouvant être mises en cache, durée, invalidation, fonctionnement hors ligne et comportement de synchronisation.
- Règles de cohérence lors des modifications et suppressions, y compris leur effet sur les données ou résultats dérivés.
- Représentation et cycle de vie des prédictions/estimations par rapport aux données enregistrées.
- Séparation technique et vérifications empêchant l'utilisation du journal dans les analyses.
- Environnements, région d'hébergement, sauvegarde, rétention, export et suppression des données.
- Rôle futur du prototype web et de `training_tracker`.

Les règles métier détaillées, les mécanismes de déploiement et les décisions de conformité ne sont pas déduits ici; ils restent **À CONFIRMER**.
