# Architecture Artemis

## Implémentation actuelle observée

Le dépôt contient plusieurs composants distincts. Leur présence ne signifie pas qu'ils font tous partie de l'architecture cible V1.

| Composant | Emplacement | État vérifié |
|---|---|---|
| Application mobile | `mobile/` | Expo SDK 58, React Native 0.88 et Expo Router. TypeScript est configuré. Les routes se trouvent dans `src/app/`; Cycle, Sport, Journal et Statistiques sont des placeholders. Le contexte de thème persiste la préférence avec AsyncStorage. |
| Prototype web | `frontend/` | React 19, TypeScript et Vite; navigation de démonstration. `src/api/health.ts` appelle `VITE_API_URL/health`. |
| API | `backend/app/main.py` | FastAPI 0.1.0 déclaré; seul `GET /health`. CORS autorise les origines localhost du prototype web, avec GET seulement et sans credentials. |
| Module sport | `training_tracker/` | Module Python indépendant : dataclass `Training`, lecture/écriture JSON et totaux de durée/distance. Le main ajoute Volleyball à `trainings.json`. |

La version Python et le déploiement de l'API restent à confirmer avant l'implémentation de ces composants. Aucun accès Supabase, authentification, politique RLS, base de données ou endpoint métier n'est actuellement observé. Le mobile n'appelle pas le backend dans les routes examinées; aucune persistance métier cycle, activité ou journal n'est visible.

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
- **Modèle de données modulaire :** séparer les tables de données privées propres à une utilisatrice des tables de contenus et catalogues partagés. Organiser les données par entité fonctionnelle afin de préserver les responsabilités et relations; ne pas fusionner les données privées et partagées dans une table commune par commodité.
- **Préférences :** langue, unités et préférences de notifications sont des données privées synchronisées entre appareils. Les préférences de notifications conservent séparément l'activation générale et les réglages individuels; le thème reste local à chaque appareil. Les tables et colonnes physiques restent à définir.
- **RLS par table privée :** chaque table privée comporte un `user_id` explicite, lié à son propriétaire, et reçoit ses propres politiques RLS selon les opérations nécessaires. Vérifier la propriété de la ligne et la cohérence du `user_id` dans les nouvelles valeurs et relations; aucun accès entre utilisatrices. Les contenus/catalogues partagés ont des règles distinctes correspondant à leur lecture et à leur gestion autorisée.
- **Environnements :** séparer les projets/configurations Supabase de développement, staging et production. Utiliser des données synthétiques en développement et staging; les données réelles des utilisatrices restent en production et ne sont pas recopiées vers les environnements hors production.
- **Disponibilité réseau :** toute création, modification ou suppression exige une connexion Internet; aucune mutation hors ligne n'est mise en attente. Hors ligne, la lecture des données personnelles déjà en cache reste possible uniquement depuis un cache protégé et isolé par compte, effacé avec les jetons de session à la déconnexion.
- **Version minimale :** le serveur vérifie que la version installée est autorisée et bloque l'accès si elle est inférieure à la version minimale configurée. Une correction de sécurité critique peut imposer la mise à jour avant toute nouvelle utilisation; les mises à jour normales restent facultatives et sont signalées sans répétition excessive.
- **Informations de version :** la page « À propos » présente la version installée, la version minimale requise, les nouveautés et les crédits.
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
- Une mutation ne peut être envoyée qu'en ligne; ne conserver aucune mutation hors ligne ni file de reprise locale. Présenter une requête envoyée sans réponse certaine comme « résultat à vérifier », jamais comme réussie. À la reconnexion, lire l'état faisant foi sur le serveur avant d'offrir une nouvelle tentative; ne pas rejouer automatiquement une mutation dont l'issue est inconnue.
- Pour les modifications provenant de plusieurs appareils, fusionner automatiquement les champs différents lorsqu'ils peuvent être appliqués sans conflit. Si le même champ d'un même enregistrement a été modifié sur plusieurs appareils depuis leur dernier état commun, conserver les versions en conflit et demander à l'utilisatrice de choisir la valeur à garder; aucune version ne peut être écrasée ou perdue silencieusement. Signaler les conflits et le résultat de leur résolution. Cette règle couvre les éditions concurrentes en ligne; hors ligne, l'accès est en lecture seule et aucune mutation n'est mise en attente.
- Les données enregistrées restent identifiables séparément des données dérivées : statistiques, prédictions et recommandations. Les calculs statistiques utilisent les données sources structurées pertinentes et excluent le journal.

Les étapes de résolution des points encore ouverts concernant le cache, la synchronisation, les versions minimales, les environnements et les données dérivées sont précisées dans le registre des points ouverts ci-dessous. Aucune mutation hors ligne n'est conservée ni rejouée.

## Sauvegardes et restaurations

Les objectifs et contrôles cibles de sauvegarde sont les suivants :

- Viser un RPO inférieur à 1 heure et un RTO de 4 heures. Ce sont des objectifs de service à valider avec la configuration retenue; ils ne constituent pas une garantie du fournisseur.
- Exécuter automatiquement chaque mois un test de restauration dans un environnement isolé de la production, avec des données synthétiques. Vérifier l'intégrité référentielle et fonctionnelle ainsi que l'application effective des politiques RLS après restauration. Ne jamais connecter l'environnement de test aux services ou utilisateurs de production.
- Déclencher des alertes en cas d'échec ou de retard de sauvegarde, de restauration ou de test de restauration.
- Exiger le chiffrement des sauvegardes et des transferts, ainsi que la protection des clés par des mécanismes sécurisés. Les clés et secrets ne doivent pas figurer dans l'application cliente ni dans les journaux.
- N'effectuer une restauration complète en production qu'après approbation explicite de la propriétaire du projet.
- Ne pas automatiser la restauration partielle de données en V1. Toute demande de récupération de données est instruite par un administrateur fonctionnel, qui ne reçoit pas pour autant un accès général aux données privées; seuls les services techniques autorisés exécutent la restauration selon une procédure approuvée.
- Conserver un journal d'audit des demandes, approbations, opérations et résultats sans contenu privé ni données de santé. Informer les utilisatrices concernées après une restauration qui affecte leurs données.

Les étapes de résolution des choix d'offre, de rétention, de restauration, d'alertes et de gouvernance opérationnelle sont précisées dans le registre des points ouverts ci-dessous. Les objectifs de reprise restent des objectifs à vérifier, pas une garantie du fournisseur. Voir les références Supabase consignées dans [`DECISIONS.md`](DECISIONS.md).

## Inventaire conceptuel des entités V1

Le modèle logique V1 décrit les domaines fonctionnels, leurs dépendances et les distinctions utiles sans décider de leur représentation SQL. Les noms en code ci-dessous sont des repères fonctionnels, pas des noms de tables adoptés. La classification de sensibilité est indicative et ne constitue pas une qualification réglementaire. Les choix de stockage physique et d'accès déjà validés ou encore ouverts sont consignés dans [`DECISIONS.md`](DECISIONS.md) et dans le registre de la présente page.

| Domaine / repère fonctionnel | Rôle dans le modèle logique | Classe des données |
|---|---|---|
| Compte et `profiles` | Inscription réservée aux personnes de 14 ans et plus, avec déclaration obligatoire du respect de l'âge minimum. Un compte possède exactement un profil : nom d'affichage obligatoire et tranche d'âge facultative et modifiable (14–17, 18–24, 25–34, 35–44, 45–54, 55+). Aucun âge exact ni date de naissance n'est enregistré. | Personnelles. |
| `daily_logs` | Bilan quotidien progressif des réponses structurées. Les déclarations de règles (`rules_declared`) et de spotting (`spotting_declared`) y sont deux champs distincts; la durée de sommeil est en minutes entières, l'intensité des règles facultative uniquement lorsque des règles sont déclarées. L'interface affiche « Légère », « Moyenne » et « Abondante », correspondant respectivement aux valeurs numériques 1, 2 et 3 stockées en base. L'humeur comporte 5 niveaux et le stress/l'énergie 3 niveaux; les libellés et l'ordre de ces niveaux restent à définir. Les réponses manquantes restent inconnues, jamais zéro. | Sensibles : santé et bien-être. |
| Périodes et phases calculées | Résultats dérivés calculés à la demande à partir des bilans quotidiens; aucune table `periods` ni `period_days` en V1. Ils ne constituent pas une seconde source de saignement et ne sont pas gérés manuellement. | Sensibles : santé. |
| `symptom_entries` | Symptômes structurés avec une intensité propre à chaque entrée. Chaque entrée est liée à un bilan quotidien; un même symptôme ne peut apparaître qu'une fois par bilan. L'échelle commune comprend léger, modéré et fort. | Sensibles : santé. |
| `user_symptom_preferences` | Préférences propres à l'utilisatrice, notamment ses favoris; leur retrait n'efface pas l'historique de symptômes. | Personnelles et potentiellement sensibles. |
| Catalogue personnel de sports (repère fonctionnel; nom SQL à définir) | Sports créés et réutilisés par une seule utilisatrice, synchronisés avec son compte et jamais partagés. Trois emplacements fixes (1, 2, 3), avec unicité en base par utilisatrice et emplacement; la restauration n'est possible que si un emplacement est libre. Les entrées supprimées logiquement restent restaurables et leurs noms réservés pendant 30 jours, puis sont purgées. | Privé et rattaché à une utilisatrice. |
| `workouts` | Activités sportives saisies ou importées, avec source, identifiant d'origine et indicateur de modification dans Artemis. Durée en secondes entières et distance en mètres entiers. Une activité peut utiliser un sport commun, un sport personnel ou un nom ponctuel non enregistré. Les activités liées à un sport personnel conservent `personal_sport_id` et `sport_name_snapshot`; le renommage actualise les snapshots, suppression logique/restauration conserve le lien, et la purge détache le lien sans perdre le snapshot. Aucune modification n'est répercutée vers la source. | Personnelles et à protéger comme sensibles. |
| Tombstones d'import sportif | Marqueurs d'exclusion à la réimportation, conservés tant que le compte existe et supprimés avec ses autres données. | Privés et rattachés à une utilisatrice. |
| `journal_entries` | Entrées de journal en texte libre appartenant à leur autrice; entièrement exclues des statistiques et recommandations. | Potentiellement très sensibles. |
| `symptom_catalog` | Référentiel partagé de symptômes, y compris ceux liés au sport et à la récupération. | Contenu partagé, non personnel en lui-même. |
| `sport_catalog` | Référentiel partagé à identifiants stables; un élément référencé est désactivé plutôt que supprimé physiquement. L'équivalence avec les sports personnels repose sur une liste de synonymes validée et maintenue par Artemis; aucun rapprochement approximatif ni recours à l'IA en V1. | Contenu partagé, non personnel en lui-même. |
| Contenus de la bibliothèque | Chaque article commun peut avoir plusieurs catégories; ses traductions FR/EN sont des entrées distinctes reliées à l'article et publiées indépendamment. | Contenu éditorial partagé. |
| Préférences de compte | Langue et unité de distance (`km` ou `mi`) synchronisées au compte; aucune autre unité en V1. Les notifications sont synchronisées, avec réglage global indépendant des préférences par catégorie; thème local à chaque appareil. | Personnelles; sans données de santé par elles-mêmes. |

### Relations logiques

- Le compte utilisateur est propriétaire de ses données privées, notamment profil, bilans quotidiens, symptômes, préférences de symptômes, activités et journal.
- Le catalogue personnel de sports appartient exclusivement à une utilisatrice, est synchronisé avec son compte et n'est jamais partagé. Il comporte exactement trois emplacements fixes (1, 2, 3), avec unicité en base par utilisatrice et emplacement; seuls les emplacements occupés sont actifs. Ni le catalogue commun ni les sports supprimés logiquement ne comptent dans le quota. Une restauration pendant les 30 jours n'est possible que si un emplacement est libre. Les noms sont normalisés en retirant les espaces périphériques et en réduisant les espaces consécutifs, comparés sans distinction de casse en préservant les accents; ils restent réservés durant la suppression logique. Une saisie ponctuelle peut rester sans entrée de catalogue.
- Un compte possède exactement un profil. L'inscription requiert la déclaration que la personne a au moins 14 ans. La tranche d'âge du profil est facultative et modifiable (14–17, 18–24, 25–34, 35–44, 45–54, 55+); aucun âge exact ni date de naissance n'est enregistré.
- Les règles et le spotting sont déclarés dans `daily_logs` par deux champs distincts. Les périodes et phases sont calculées à la demande à partir des bilans; aucune table `periods` ou `period_days` n'est créée en V1. Les conventions de cycle et de spotting restent celles déjà validées.
- Chaque entrée de symptôme référence un élément du catalogue partagé et un bilan quotidien; une même entrée de catalogue ne peut apparaître qu'une fois dans un bilan. Les intensités propres aux symptômes restent distinctes.
- Chaque activité sportive conserve sa source, son identifiant d'origine et l'indicateur de modification dans Artemis. Elle peut être liée au catalogue commun, au catalogue personnel de son utilisatrice ou porter un nom ponctuel non enregistré. Pour un lien personnel, `workouts` conserve `personal_sport_id` et `sport_name_snapshot`; le renommage actualise tous les snapshots, la suppression logique/restauration conserve le lien, et la purge détache le lien sans supprimer le snapshot ni l'entraînement. Aucune écriture n'est faite vers Apple Health ou Health Connect.
- Les activités importées sont dédupliquées par identifiant source stable lorsqu'il existe, sinon par empreinte des propriétés disponibles. Toute correspondance incertaine est laissée à l'utilisatrice; ne jamais fusionner ni supprimer automatiquement. Les tombstones d'exclusion sont conservés pendant toute la durée de vie du compte.
- Pour proposer un sport du catalogue commun à la place d'un sport personnel, utiliser la liste de synonymes validée et maintenue par Artemis; aucun rapprochement approximatif ni recours à l'IA en V1. Désactiver plutôt que supprimer physiquement un élément de catalogue partagé lorsqu'il est référencé.
- Les articles et catalogues sont des données partagées. Les catégories se lient à l'article commun; les traductions FR/EN sont des entrées distinctes dont la publication est indépendante.
- Les préférences synchronisées comprennent la langue et l'unité de distance `km`/`mi` seulement; le thème reste local. L'activation générale et les réglages par catégorie sont synchronisés et indépendants.
- Suggestions et Support sont accessibles depuis les paramètres au moyen de deux Google Forms externes; ils ne constituent pas une entité de données Artemis et aucune table Supabase de feedback n'est prévue en V1, conformément à [`DECISIONS.md`](DECISIONS.md).

Les questions encore ouvertes sur les cardinalités, liens et règles logiques sont listées avec leur étape de résolution dans le registre ci-dessous.

### Règles d'intégrité des données — cible V1

- Pour une même utilisatrice, une période ne peut pas chevaucher une autre période.
- Les périodes sont calculées à la demande; aucun enregistrement de période ou de jour de période n'est persisté en V1.
- Un bilan quotidien est unique par utilisatrice et par date.
- Les déclarations de règles et de spotting sont distinctes dans `daily_logs`; l'intensité des règles est facultative, comprise entre 1 et 3, et n'est admissible que si `rules_declared` est vrai.
- Plusieurs entrées de symptômes sont permises par bilan, mais le même symptôme ne peut pas y être dupliqué; chaque entrée est liée à son bilan et conserve sa propre intensité.
- Le sommeil est stocké en minutes entières; la durée d'un entraînement en secondes entières et sa distance en mètres entiers.
- Les activités importées doivent pouvoir être identifiées et dédupliquées.
- Les modifications/suppressions d'activités dans Artemis ne modifient pas leur source; les activités supprimées localement ne sont pas réimportées.
- Les références historiques à un sport désactivé restent valides; les changements majeurs de nature du catalogue utilisent un nouvel identifiant.
- Un élément de catalogue partagé référencé est désactivé plutôt que supprimé physiquement.
- Le catalogue personnel a exactement trois emplacements fixes (1, 2, 3); la base garantit l'unicité de l'emplacement par utilisatrice, et le serveur garantit aussi le quota. La restauration n'est possible que si un emplacement est libre.
- Les noms personnels sont comparés sans distinction de casse, après retrait des espaces de début/fin et réduction des espaces consécutifs, accents préservés. Un nom supprimé logiquement reste réservé pendant 30 jours; après purge, il redevient disponible.
- Pour un entraînement lié à un sport personnel, conserver `personal_sport_id` et `sport_name_snapshot`. Renommer met à jour les snapshots; suppression logique/restauration conserve le lien; la purge détache le lien et conserve le snapshot.
- Dédupliquer les imports par identifiant source stable si disponible, sinon par empreinte des propriétés disponibles. Ne jamais fusionner ou supprimer automatiquement sur une correspondance incertaine. Conserver les tombstones jusqu'à la suppression du compte.
- Les modifications et suppressions ne doivent pas écraser ni faire perdre silencieusement des données existantes.
- La suppression d'un compte doit couvrir toutes les données personnelles de cette utilisatrice.
- La suppression du compte utilise des cascades contrôlées pour les relations privées simples et une orchestration serveur explicite pour les cas particuliers. Aucune cascade n'est initiée par le client et aucune donnée partagée n'est supprimée.

Les détails ouverts de ces invariants, ainsi que leur étape de résolution, figurent dans le registre des points ouverts. Les règles produit déjà décidées restent référencées dans [`PRODUCT_SPEC.md`](PRODUCT_SPEC.md) et [`DECISIONS.md`](DECISIONS.md); elles ne sont pas redéfinies ici.

### Calcul des statistiques

Les statistiques sont calculées à partir des données sources structurées pertinentes aux vues demandées. Le contenu de `journal_entries` n'est jamais une source de calcul. Aucune table dédiée aux statistiques n'est décidée pour l'instant. Les données sources par indicateur sont à résoudre au stade du modèle logique; le lieu et le mécanisme de calcul, au stade de l'implémentation (voir le registre ci-dessous).

## Sécurité, confidentialité et cohérence

Les points ci-dessous décrivent les protections attendues de l'architecture cible; ils ne sont pas déjà implémentés dans l'état actuel observé.

- Authentifier les utilisatrices via Supabase Auth.
- V1 : permettre la déconnexion manuelle et révoquer les sessions actives lors de la suppression du compte. La gestion des appareils connectés et la 2FA sont prévues en V2.
- Après confirmation de suppression, refuser les accès aux données sensibles provenant de toutes les sessions, y compris les requêtes portant un JWT déjà émis; la révocation Auth seule ne suffit pas si un jeton existant reste valide. Le mécanisme de vérification serveur/RLS est à choisir et tester.
- Appliquer une RLS stricte à toutes les données personnelles; chaque utilisatrice ne peut accéder qu'à ses propres données.
- Garder le catalogue personnel de sports isolé par propriétaire; il n'est pas visible par les autres utilisatrices ni partagé avec le catalogue commun.
- Ne jamais intégrer la clé Supabase `service_role` ni aucune clé privilégiée dans l'application mobile. Exécuter les opérations privilégiées uniquement côté serveur.
- Isoler le journal des données structurées et de tous les traitements de statistiques ou recommandations. Ne jamais inclure son contenu dans ces calculs.
- Les retours externes V1 ne sont pas une table Artemis; leurs paramètres de confidentialité sont à vérifier avant production, conformément à [`DECISIONS.md`](DECISIONS.md).
- Distinguer les contenus partagés des données personnelles et définir des règles d'accès propres à chaque catégorie.
- Préserver la distinction entre les valeurs saisies/enregistrées et les estimations ou prédictions; ne pas transformer une estimation en donnée confirmée.
- Respecter les règles d'intégrité de la cible V1 ci-dessus pour préserver la cohérence lors des modifications et suppressions.
- Minimiser le cache local, notamment pour les données sensibles. Les contenus et durées exacts du cache restent à définir.
- Ne pas journaliser de données de santé ou le texte du journal.
- Supabase, les politiques RLS, les traitements serveur et le stockage cloud doivent être configurés avant un usage de production; cette architecture cible ne vaut pas preuve de configuration existante.

## Autres composants et périmètre

Le prototype Vite, le backend FastAPI actuel et `training_tracker` existent dans le dépôt, mais leur rôle après l'adoption de l'architecture mobile/Supabase n'est pas décidé. FastAPI n'est pas prévu en V1 sans besoin concret. Le maintien, l'intégration ou le retrait futur de ces composants est à résoudre au stade du modèle logique, avant de leur attribuer une responsabilité V1.

CycleFlow est une référence historique uniquement; ce n'est ni une dépendance ni une source actuelle de vérité et il ne doit pas être modifié.

## Registre des points ouverts et étapes de résolution

Chaque ligne indique l'étape la plus précoce à laquelle la question doit être résolue. Les décisions déjà validées restent dans [`DECISIONS.md`](DECISIONS.md); cette table ne les reformule pas comme de nouvelles exigences.

| Point ouvert | Étape nécessaire | Limite de ce qui peut être fait avant résolution |
|---|---|---|
| Représentation physique de la déclaration d'âge minimum et des tranches d'âge déjà validées. | Schéma physique et implémentation | L'inscription exige une déclaration de 14 ans ou plus; le profil peut stocker une tranche facultative parmi 14–17, 18–24, 25–34, 35–44, 45–54, 55+. Ne pas stocker d'âge exact ni de date de naissance. |
| Libellés et ordre des niveaux d'humeur (5), de stress (3) et d'énergie (3). | Modèle logique | Respecter le nombre de niveaux déjà décidé sans leur attribuer de libellés ou d'ordre supposés. |
| Représentation physique de la préférence d'unité de distance. | Schéma physique | Seules les valeurs `km` et `mi` sont décidées; ne pas ajouter d'autres unités en V1. |
| Fuseau et conversion applicables aux événements sportifs importés. | Modèle logique | Garder les dates de bilan locales et ne pas inventer de conversion des instants importés. |
| Bornes métier des périodes calculées, périodes qui se touchent, effets d'une correction rétroactive créant un chevauchement et cas limites calendaires. | Modèle logique | Appliquer les règles déjà validées; aucune table de période n'est prévue en V1. |
| Dérivation des épisodes et statistiques de spotting à partir des champs distincts de `daily_logs`. | Implémentation | Appliquer les conventions fonctionnelles existantes sans les rouvrir ni en déduire une conclusion médicale. |
| Sources de données et minimums de suffisance propres à chaque indicateur statistique, ainsi que les observations dérivées à afficher. | Modèle logique | Garder le journal exclu, les champs manquants inconnus et les seuils produit déjà validés; masquer les sorties insuffisamment définies. |
| Critère opérationnel définissant un changement majeur de nature dans le catalogue sportif; la décision qu'un tel changement crée un nouvel identifiant est validée. | Modèle logique | Appliquer la règle du nouvel identifiant à tout changement majeur, sans inventer le critère qui qualifie ce changement. |
| Contenu initial du catalogue sportif. | Modèle logique | Garder la liste à définir sans modifier la règle d'identité déjà validée. |
| Association logique des synonymes validés aux sports du catalogue commun. | Modèle logique | Déterminer l'équivalence à partir de la liste maintenue par Artemis; aucun rapprochement approximatif ni recours à l'IA en V1. |
| Rôle V1 du prototype Vite, FastAPI et `training_tracker`; besoin concret éventuel d'une API métier. | Modèle logique | Traiter ces composants comme indépendants; FastAPI n'est pas ajouté par défaut. |
| Clés, contraintes, relations physiques, déclaration d'âge minimum, champs de profil et de préférences, emplacements du catalogue personnel et garanties d'intégrité du propriétaire. | Schéma physique | Respecter le profil unique, l'âge minimum déclaré, les champs de bilan validés, les périodes calculées à la demande, les trois emplacements fixes, le quota et la réservation des noms; ne pas ajouter d'unités hors `km`/`mi`. |
| Représentation physique de la liste de synonymes du catalogue commun et contraintes nécessaires à son usage. | Schéma physique | La liste validée et maintenue par Artemis est la seule base d'équivalence en V1; ne pas introduire de rapprochement approximatif ni d'IA. |
| Découpage physique des préférences synchronisées de langue, unités et notifications. | Schéma physique | Le thème reste local; ne pas le transformer en préférence distante. Les valeurs d'unités non décidées restent à confirmer. |
| Noms de tables/colonnes et champs éditoriaux des traductions; représentation physique de l'association multi-catégories. | Schéma physique | Conserver une entrée distincte par traduction et la possibilité de plusieurs catégories par article; ne pas imposer de noms ni de format de contenu non décidés. |
| Contraintes exactes des FK d'entraînement vers les catalogues et détails de l'opération transactionnelle de purge du sport personnel. | Schéma physique | Conserver `personal_sport_id` et `sport_name_snapshot`; suppression logique/restauration garde le lien, purge le détache et conserve le snapshot. Ne jamais supprimer l'entraînement avec le sport personnel. |
| Politiques `GRANT`/RLS par table, relation et opération, contraintes de cohérence de propriétaire, droits sur les contenus partagés et détails physiques d'`admin_users`. | Schéma physique | Appliquer uniquement les principes déjà décidés; ne pas créer de privilège implicite. |
| Actions de suppression par relation, migrations, index et séparation des projets/configurations Supabase. | Schéma physique | Appliquer les cascades contrôlées seulement aux relations privées simples; les cas particuliers relèvent de l'orchestration serveur. Aucune cascade client ni suppression de données partagées. |
| Disponibilité et mapping des identifiants d'origine, propriétés d'empreinte, marqueur anti-réimport et traitement technique des conflits HealthKit/Health Connect. | Implémentation | Dédupliquer par identifiant stable si disponible, sinon empreinte des propriétés disponibles; aucune fusion/suppression automatique en cas d'incertitude. Conserver les tombstones jusqu'à la suppression du compte. |
| Détails d'implémentation de la clé normalisée des noms personnels et de la vérification des doublons. | Implémentation | Retirer les espaces périphériques, réduire les espaces consécutifs, comparer sans distinction de casse et préserver les accents; réserver le nom durant la suppression logique et jusqu'à la purge après 30 jours. |
| Attribution transactionnelle des emplacements fixes 1, 2 et 3 et traitement de la restauration. | Implémentation | La base impose l'unicité de l'emplacement par utilisatrice et le serveur garantit le quota; restaurer seulement lorsqu'un emplacement est libre. |
| Représentation physique des tombstones d'import et suppression de ceux-ci avec le compte. | Schéma physique et implémentation | La durée de conservation est décidée : tant que le compte existe. Ne conserver que les données minimales requises pour exclure la réimportation. |
| Représentation et processus de validation/mise à jour de la liste de synonymes du catalogue commun. | Implémentation | N'utiliser que la liste validée et maintenue par Artemis; aucun rapprochement approximatif ni recours à l'IA en V1. |
| Environnement serveur privilégié, opérations autorisées, gestion des secrets, version et déploiement de l'API. | Implémentation | Aucun secret privilégié dans le client; ne pas retenir FastAPI sans besoin démontré. |
| Contenu/protection/durée du cache, isolation par compte, synchronisation en ligne, versions, idempotence, réconciliation des réponses interrompues, conflits et suppressions. | Implémentation | Lecture hors ligne seulement; aucune mutation mise en file ou rejouée automatiquement. |
| Lieu et moment de calcul des données dérivées, déclencheurs de recalcul, cycle de vie des estimations et tests garantissant l'exclusion du journal. | Implémentation | Séparer faits enregistrés et estimations; le journal ne devient pas une entrée d'analyse. |
| Orchestration idempotente de la suppression du compte, reprise après échec partiel, révocation des sessions et refus des requêtes déjà munies d'un JWT émis. | Implémentation | Respecter le blocage immédiat d'accès décidé; ne pas assimiler la suppression Auth seule à la suppression complète. Ne pas ajouter `account_deletion_jobs` pour l'instant; réévaluer ce besoin lors de la conception du mécanisme serveur. |
| Contrôle de version minimale : service, configuration, comportement en panne, états d'interface et publication du minimum. | Implémentation | Ne pas activer un blocage de version avant d'avoir défini et testé le comportement en cas d'indisponibilité. |
| Version/runtime Python et mode d'exécution de l'API, si celle-ci est retenue. | Implémentation | Les versions et déploiements ne sont pas déduits du `version` de l'application FastAPI. |
| Région, offre et coût Supabase, exigences réglementaires/marchés, accès de production et vérification de la rétention des formulaires externes. | Production | Garder ces choix ouverts; ne pas transférer de données réelles vers les environnements hors production. |
| Rétention et couverture des sauvegardes, atteinte des objectifs RPO/RTO, restauration isolée, alertes, approbations, audit et prévention de la restauration de comptes supprimés. | Production | Les objectifs sont des cibles à mesurer, pas une garantie fournisseur; test de restauration requis avant publication. |
| Critères d'acceptation de production, procédures de suppression/restauration, confidentialité, support et conformité pour les marchés retenus. | Production | Pas de mise en production avant clôture des contrôles de la Phase 9 et validations requises. |

Ce modèle logique ne définit pas les règles métier encore ouvertes ni leur validation clinique. Les règles non validées restent **À CONFIRMER** et aucune sortie qui en dépend ne doit être présentée comme établie.
