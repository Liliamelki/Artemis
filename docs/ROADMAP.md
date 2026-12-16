# Feuille de route Artemis

Cette feuille de route ordonne les travaux selon leurs dépendances. Elle ne fixe ni dates ni estimations de durée. Les comportements fonctionnels validés sont canoniques dans [`PRODUCT_SPEC.md`](PRODUCT_SPEC.md); le modèle logique et les étapes ouvertes sont dans [`ARCHITECTURE.md`](ARCHITECTURE.md). Cette feuille ne les redéfinit pas.

## Portes de progression V1

### Avant le début du développement

- Le développement de l'interface, de la navigation et de la logique métier isolée peut commencer avec des données synthétiques, sans dépendre des décisions de production.
- Avant toute persistance de données personnelles ou sensibles, arrêter le schéma minimal, les relations et identifiants, les politiques `GRANT`/RLS par table, les services serveur privilégiés, et l'isolation des environnements. Utiliser uniquement des données synthétiques hors production.
- Ne pas brancher de clients ou opérations sensibles à Supabase tant que les règles d'accès, de suppression et de gestion des secrets n'ont pas été définies et testées.

### Avant chaque fonctionnalité

- **Compte et stockage personnel :** modèle Auth/profil, RLS et grants, cache isolé, suppression complète, reprise idempotente et révocation des sessions doivent être conçus avant les parcours de production.
- **Cycle et spotting :** implémenter les déclarations quotidiennes distinctes et les périodes/phases calculées selon les conventions documentées; masquer les indications dont les critères médicaux ne sont pas validés.
- **Sport :** valider un prototype de compatibilité HealthKit/Health Connect, le mappage, les permissions, la déduplication et le marqueur anti-réimport avant d'activer l'import automatique.
- **Statistiques et recommandations :** appliquer les seuils décidés et spécifier les minima restants par indicateur; ne livrer aucune sortie sans suffisance vérifiée.
- **Notifications :** appliquer les règles et horaires validés; concevoir l'orchestration, les préférences persistées, les permissions système et les tests avant intégration.
- **Contrôle des versions :** définir le service de version minimale, le comportement en cas d'indisponibilité et les règles d'obligation avant d'activer le blocage de versions.

### Avant la production

La mise en production exige les critères d'acceptation de la Phase 9, les contrôles opérationnels de la Phase 10, la vérification des objectifs RPO/RTO et un test de restauration réussi en environnement isolé. La collecte de recherche est bloquée jusqu'à validation juridique du consentement, de son périmètre et des exigences applicables aux mineures dans les marchés visés. Aucun seuil médical non validé ne peut être présenté comme une conclusion; les sorties concernées restent masquées.

## Phase 1 — Conception technique et critères d'acceptation

Les principales décisions fonctionnelles et le modèle logique V1 sont consolidés. Cette phase reste à réaliser avant toute persistance métier; elle ne rouvre pas les décisions validées.

- Produire le schéma physique PostgreSQL/Supabase et ses migrations versionnées à partir du modèle logique approuvé. Traduire les invariants de profil, bilans/symptômes, Journal, sports, entraînements, préférences, consentement de recherche et historique en clés, contraintes, index et opérations transactionnelles.
- Définir les `GRANT`/RLS par rôle, table, opération et relation; appliquer le refus par défaut, `user_id` explicite et l'intégrité de propriété. Pour les catalogues partagés, appliquer les décisions validées : lecture des seuls éléments actifs par les comptes authentifiés, refus pour `anon`, lecture seule pour les utilisateurs ordinaires, mutations admin via fonctions serveur contrôlées et vérifiées avec `admin_users`, aucun DELETE physique en V1 et audit minimal sans données de santé ni du Journal.
- Concevoir l'orchestration serveur de suppression de compte selon les décisions validées : blocage immédiat, reprises idempotentes jusqu'à purge complète et registre externe minimal indépendant de la base restaurable. Définir les détails physiques/opérationnels encore ouverts, sans rouvrir ces exigences. Finaliser aussi l'attribution transactionnelle des sports personnels, la purge/tombstones/snapshots, les imports santé et les rappels sportifs idempotents.
- Définir l'idempotence et la réconciliation des requêtes en ligne interrompues, la résolution des conflits et la protection du cache; aucune mutation hors ligne ni file d'attente.
- Prototyper les capacités iOS/Android d'import Apple Health/Health Connect et confirmer les champs, identifiants source, déduplication et permissions sans assumer de capacités non vérifiées.
- Trancher les points encore ouverts répertoriés dans [`ARCHITECTURE.md`](ARCHITECTURE.md), en distinguant modèle logique, schéma physique, implémentation et production. Les indications médicales restent masquées jusqu'à validation appropriée.
- FastAPI reste optionnel; ne pas l'ajouter sans besoin métier concret. Le rôle futur du prototype Vite et `training_tracker` reste à confirmer.

## Phase 2 — Fondations, base de données et sécurité

**Dépend de :** Phase 1 pour les décisions nécessaires au modèle et aux accès.

- Mettre en place les couches mobiles Expo/React Native/TypeScript : interface, logique métier indépendante et services d'accès aux données.
- Construire la base Supabase PostgreSQL depuis le modèle approuvé et établir le processus de migration.
- Configurer Supabase Auth, les identifiants utilisateurs et une RLS stricte pour toutes les données personnelles afin que chaque utilisatrice n'accède qu'aux siennes.
- Définir des règles d'accès distinctes pour les contenus partagés et les données privées.
- Isoler les données du journal et les retours des données de santé; exclure le journal des pipelines statistiques et analytiques.
- Appliquer le consentement facultatif explicite à toute collecte de recherche, exclure le Journal et garantir l'anonymisation irréversible avant l'analyse collective; au retrait, arrêter la collecte et supprimer les données individuelles identifiables, puis supprimer les données identifiables ou pseudonymisées à la suppression du compte.
- Garder les clés privilégiées, dont `service_role`, hors du mobile; exécuter les opérations privilégiées côté serveur.
- Définir le cache de lecture protégé et isolé par compte, les états d'une requête en cours/échouée/au résultat inconnu, et la réconciliation en ligne après interruption; ne créer aucune file locale de mutations.

**Sortie attendue :** modèle physique revu, politiques de permissions documentées, parcours transactionnels et tests d'acceptation spécifiés. La configuration de production et l'offre de sauvegarde restent des travaux ultérieurs.

## Phase 3 — Authentification et profil

**Dépend de :** fondations Supabase Auth, données privées et RLS de la Phase 2.

- Avant de commencer les migrations : terminer la matrice RLS des autres domaines et vérifier l'environnement Supabase local de développement.
- Implémenter inscription par courriel/mot de passe, confirmation obligatoire du courriel, mot de passe d'au moins 10 caractères, réinitialisation et session persistante.
- Dans la première migration Auth + profil, créer `public.profiles` avec `id = auth.users.id`; créer le profil par mécanisme serveur de confiance, atomiquement avec l'inscription, et faire échouer proprement l'inscription si cette création échoue.
- Permettre au client de lire et modifier uniquement son profil, avec `GRANT UPDATE` par colonne limité à `display_name`, `age_band`, `language` et `units`; interdire au client INSERT/DELETE, la modification de l'identifiant et des champs d'attestation. RLS isole la ligne; `anon`, les autres comptes et `admin` n'ont aucun accès aux profils.
- Enregistrer l'attestation de l'âge minimum et la version du texte présenté dans des champs contrôlés par le serveur. Le choix technique du mécanisme de création atomique reste à concevoir.
- Couvrir les huit tests d'acceptation de la première migration décrits dans [`DECISIONS.md`](DECISIONS.md), avec au moins deux comptes synthétiques.
- Présenter l'information sur la recherche collective avant de proposer le consentement facultatif; obtenir une action positive explicite sans case précochée. Ne lancer aucune collecte avant validation juridique du périmètre, de la base applicable et des exigences relatives aux mineures.
- Synchroniser les réglages globaux/par catégorie de notifications selon les règles de création différée; la langue et les unités sont dans le profil. Le thème reste local.
- Mettre en œuvre la suppression sécurisée du compte couvrant toutes les données personnelles de l'utilisatrice.
- Fournir la déconnexion manuelle et révoquer les sessions actives lors de la suppression du compte.

La gestion des appareils connectés et la 2FA ne sont pas incluses en V1; elles sont prévues en V2.

**À CONFIRMER :** types/contraintes physiques des champs du profil et mécanisme SQL précis pour sa création atomique; persistance/renouvellement de session, orchestrateur serveur de suppression et révocation effective des sessions.

## Phase 4 — Cycle, bilans quotidiens et symptômes

**Dépend de :** Phase 3, et des règles de stockage, relations et dates décidées en Phase 1.

- Implémenter les déclarations quotidiennes distinctes de règles et de spotting; calculer les périodes, épisodes, cycles et phases, puis associer le spotting aux cycles au niveau des épisodes conformément aux règles établies, sans tables de données dérivées faisant autorité.
- Appliquer les règles de regroupement et les dates locales immuables établies; le serveur valide le fuseau IANA à chaque mutation et refuse explicitement les dates futures ou un fuseau invalide.
- Garantir par transaction l'unicité `(user_id, local_date)`, le verrouillage des écritures d'une même utilisatrice, les révisions ligne/champ/globales, la fusion des champs distincts, le signalement des conflits et la revalidation d'un aperçu rétroactif devenu obsolète.
- Recalculer immédiatement les résultats dérivés concernés après une correction rétroactive confirmée; ne créer aucune table de périodes, épisodes, cycles, phases ou prévisions faisant autorité.
- Ajouter le bilan progressif pour sommeil (durée), humeur, stress, énergie et saignement; toute donnée non renseignée reste inconnue. Aucun bouton de suppression complète du bilan.
- Mettre en place le catalogue commun des symptômes, les intensités obligatoires, favoris privés et l'état « Aucun symptôme » explicite, distinct de l'inconnu; pas d'état « section terminée ». Le catalogue est lisible uniquement par les comptes authentifiés pour ses éléments actifs; les écritures passent par les fonctions administratives contrôlées, sans suppression physique en V1.
- Ajouter les phases et estimations fondées sur l'historique individuel, l'affichage de l'incertitude et le cercle lumineux. Ne pas utiliser un cycle universel de 28 jours ni présenter les estimations comme garanties.
- Masquer les indications de spotting et toute sortie dépendant de critères médicaux ou de seuils non validés; afficher uniquement les résultats dont les règles et la suffisance sont approuvées.

**À CONFIRMER :** libellés et ordre des échelles, contenu initial du catalogue symptômes, algorithmes et seuils médicaux/scientifiques et minima de suffisance propres aux indicateurs. Les limites des périodes, épisodes, cycles, associations du spotting, dates locales et validations futures sont décidées; les cas limites correspondants doivent être couverts par des tests.

## Phase 5 — Sport et intégrations santé

**Dépend de :** compte/RLS de la Phase 3, fondations de synchronisation de la Phase 2 et décisions d'intégration de la Phase 1.

- Implémenter les entraînements avec référence obligatoire à un sport commun ou personnel, sans sport libre ponctuel; la variante facultative est un texte libre par entraînement.
- Appliquer les types et validations décidés : instant UTC affiché localement, pas d'activité future, durée strictement positive, distance `NULL` ou strictement positive en mètres et intensité facultative sur cinq niveaux. Les sports personnels héritent de la pertinence de distance de leur catégorie.
- Créer les catégories, sports, traductions et synonymes communs séparés; rendre les éléments actifs lisibles uniquement aux comptes authentifiés et confier les créations, modifications, désactivations et réactivations aux fonctions serveur contrôlées des administrateurs, avec audit minimal. Aucun élément partagé n'est supprimé physiquement en V1. Ajouter le catalogue personnel privé avec trois slots fixes, désactivation réversible, suppression récupérable 30 jours, réservation du nom, récupération sous condition et purge avec tombstone/snapshot si l'historique le requiert.
- Garantir en base/transaction les slots, les doublons normalisés et les collisions aux créations/renommages, y compris face aux traductions et synonymes communs.
- Ajouter les historiques calendrier et liste, filtres, consultation, modification et suppression, ainsi que l'identification de la source.
- Intégrer Apple Health sur iOS et Health Connect sur Android après autorisation et importer automatiquement toutes les activités compatibles accessibles.
- Implémenter les rappels sportifs après deux échecs définitifs maximum : attendre deux heures après la fin de l'entraînement, regrouper dans une fenêtre fixe de 15 minutes les rappels associés aux activités admissibles, limiter à un rappel par activité, ne lancer aucun troisième essai automatique et enregistrer le marqueur anti-doublon avant l'unique tentative d'envoi externe.
- Dédupliquer les activités importées par une identité source durable unique; séparer les tentatives conservées sept jours après résolution des tombstones et marqueurs conservés jusqu'à suppression du compte. Rendre la suppression/tombstone atomiques face aux imports concurrents.
- Fusionner les modifications concurrentes de champs distincts avec `workout_field_versions`; présenter les conflits de même champ. Les modifications/suppressions dans Artemis ne doivent pas modifier la source; une modification de source n'écrase pas une activité déjà modifiée localement et une disparition à la source ne supprime pas l'entraînement.
- Sur Health Connect, utiliser l'historique accessible par défaut sans permission historique supplémentaire et afficher la période réellement importable.
- Conserver l'ID du catalogue lors d'un renommage; créer un nouvel ID pour un changement majeur de nature; préserver l'historique à la désactivation.

V1 exclut fréquence cardiaque, calories, notes et plans d'entraînement.
Le suivi GPS avancé est prévu en V2.

**À CONFIRMER :** contenu initial du catalogue, critère opérationnel d'un changement majeur, valeurs initiales de pertinence de distance, capacités/champs/unités des fournisseurs, propriétés de l'empreinte de secours à déterminer après examen des données réelles, critères d'admissibilité d'une activité au rappel, comportement des rappels déjà planifiés si l'activité est ajoutée ou supprimée et détails d'ordonnancement. Les règles de distance, d'identité durable, de conflit et de non-réimport ne sont pas à rouvrir.

## Phase 6 — Journal personnel

**Dépend de :** fondations de données privées/RLS et compte des Phases 2–3.

- Implémenter plusieurs entrées texte libre par jour sans titre, catégorie, mise en forme ni pièce jointe; sauvegarde explicite, 10 000 caractères, date locale avec rétroactivité, modification et suppression définitive après confirmation.
- Charger à l'ouverture, conserver temporairement les entrées en mémoire, présenter la chronologie regroupée par date avec heure de création et limiter la recherche aux entrées chargées; aucune copie persistante supplémentaire sur l'appareil.
- Garantir que chaque entrée appartient exclusivement à son utilisatrice.
- Maintenir une séparation stricte du journal : aucune utilisation de son contenu dans les statistiques, recommandations ou autres analyses; aucune analyse IA du journal en V1.
- Prévoir seulement la possibilité architecturale d'ajouter photos et catégories en V2; ne pas inclure ces fonctions en V1.

**À CONFIRMER :** décompte Unicode, acceptation de texte vide, dates futures, pagination, heure affichée après changement de fuseau et articulation avec les sauvegardes. Ces détails ne modifient pas les règles fonctionnelles validées.

## Phase 7 — Statistiques et recommandations

**Dépend de :** données structurées fiables des Phases 4–5 et séparation du journal de la Phase 6.

- Construire les statistiques, graphiques et résumés prévus par [`PRODUCT_SPEC.md`](PRODUCT_SPEC.md), avec filtres 1/3/6/12 mois ou tout l'historique.
- Appliquer 2 périodes comparables pour l'observation préliminaire et 3 pour la tendance récurrente; pour les symptômes, compter uniquement les journées renseignées (0–4 : ne rien afficher, 5–30 inclus : avertissement, 31+ : sans avertissement fondé sur la quantité seule).
- Produire des recommandations individuelles à partir de règles explicables et testées.
- Présenter pour chaque recommandation les données justificatives et le nombre d'observations.
- Ne rien recommander si les données sont insuffisantes et expliquer pourquoi.
- Exclure le journal. Éviter causalité, diagnostic et généralisation; distinguer les résultats dérivés des données réelles.

**À CONFIRMER :** sources et seuils propres à chaque indicateur, revue et validation scientifique, données justificatives et contenu/période du résumé. Aucune table dédiée aux statistiques n'est décidée.

## Phase 8 — Bibliothèque, retours et notifications

**Dépend de :** fondations Supabase de la Phase 2; compte/RLS pour préférences et retours individuels.

- Héberger une bibliothèque commune dans Supabase, consultable en ligne par tout compte authentifié, sans accès `anon`, personnalisation, restriction d'âge ou niveau d'accès.
- Implémenter les articles éducatifs limités à la nutrition, au cycle menstruel et au bien-être, classés dans une ou plusieurs catégories. Un article unique porte une ou deux versions linguistiques liées (FR/EN), indépendantes et sans traduction requise; prioriser la langue du profil tout en donnant accès aux autres langues, avec filtres FR/EN/toutes.
- Structurer le contenu en blocs de titres, paragraphes, images, liens et listes, sans résumé séparé obligatoire. Afficher l'article intégral avec défilement et rechercher dans le titre et le contenu. Ajouter les références scientifiques obligatoires (titre, auteurs, revue et DOI/lien lorsque disponibles; autres métadonnées facultatives), sans afficher les dates de publication/mise à jour.
- Accepter les images et illustrations téléversées et hébergées par Artemis, le texte et les liens externes; pas de vidéos. Ouvrir les liens externes dans un navigateur intégré Artemis, avec fallback au navigateur externe si incompatible. Ne jamais stocker de contenu de bibliothèque hors connexion.
- Partager via la fonction native du téléphone et un lien profond ouvrant directement l'article dans Artemis; exiger l'authentification/l'inscription si nécessaire et ne fournir aucun accès public.
- Réserver les changements aux fonctions serveur contrôlées d'administrateurs vérifiés par `admin_users`; vérifier identité et autorisation, appliquer le moindre privilège, journaliser les opérations sans données de santé ni Journal et ne placer aucun secret privilégié dans le mobile. L'audit est consultable uniquement par les administrateurs actifs via une opération serveur; chaque trace est purgée 30 jours après sa création. Rendre l'article disponible immédiatement après confirmation de l'enregistrement administrateur; aucun brouillon ni historique de versions.
- À la désactivation, retirer immédiatement l'article de l'accès de tous, y compris historiques/consultations. Permettre aux administrateurs autorisés de consulter/réactiver l'article pendant 30 jours, puis purger automatiquement à J+30 l'article, ses médias et références techniques devenues inutiles, sauf réactivation. Ne pas supprimer les audits en cascade avec le contenu; ils suivent leur délai propre de 30 jours par trace.
- Exclure les favoris de la V1 (envisagés en V2) et ne proposer aucun signalement d'article.
- Valider avec des comptes synthétiques le refus d'accès `anon`, la lecture authentifiée sans restriction d'âge/niveau, les filtres/recherche, l'absence de cache hors ligne, l'accès immédiat après désactivation, la fenêtre de réactivation et la purge automatique; vérifier aussi l'audit minimal, sa consultation réservée aux administrateurs via une opération serveur et sa purge à 30 jours par trace.
- Ajouter dans les paramètres les espaces Suggestions et Support; séparer leurs retours des données de santé.
- Implémenter quatre catégories activées par défaut et l'interrupteur général indépendant; synchroniser les réglages en ne créant leur ligne qu'à la première modification.
- Appliquer les règles horaires validées : bilan à 20 h par défaut et seulement sans donnée renseignée/modifiée; règles estimées jusqu'à trois rappels J-1 à J-10, défaut un à J-3 10 h; insights pertinents au plus un par jour; rappels sportifs selon la Phase 5.
- Respecter langue et fuseau locaux, permission système, contenu explicite, aucun mode discret ni boîte de réception interne.

**À CONFIRMER :** zéro rappel de règles autorisé ou non, textes exacts, comportement d'interface après refus/révocation système, changement d'heure/fuseau, processus de revue éditoriale sans état brouillon, choix physiques et techniques pour citations/médias/recherche, purge automatique et réactivation concurrente, audit (stockage et protection d'intégrité), collecte/réponse/conservation des retours et adresse de support.

**Séquençage technique proposé (sans décision produit nouvelle) :** un premier lot d'interface de consultation/recherche/lecture peut utiliser des fixtures synthétiques locales et ne bloque pas sur Supabase, les téléversements, l'administration ou la purge; choisir le point d'entrée de navigation avant d'exposer le parcours dans l'application. Avant le premier lot persistant, arrêter le schéma physique article/versions linguistiques/blocs/catégories/références, l'environnement Supabase local et les règles d'accès Auth/RLS. Les images nécessitent ensuite les décisions de stockage et d'accès; l'administration nécessite le runtime/privilèges serveur et le stockage des audits; les liens profonds nécessitent le format d'URL/domaine et le retour vers l'article après Auth; la purge de production nécessite un ordonnanceur idempotent et la gestion de concurrence réactivation/purge avec conservation de l'audit.

## Phase 9 — Tests, accessibilité, traductions et bêta

La vérification accompagne chaque phase; cette étape consolide les tests d'intégration et la validation de bout en bout avant bêta.

- **Sécurité/RLS :** exécuter avec comptes synthétiques des tests positifs/négatifs pour chaque table privée et chemin relationnel; prouver qu'une utilisatrice ne lit/modifie/supprime jamais les lignes d'une autre, que les nouvelles valeurs ne permettent pas de changer de propriétaire, que `anon` est refusé, que `admin` n'accède pas aux données privées/journal et que les privilèges serveur sont limités. Aucune clé privilégiée dans le mobile.
- **Suppression de compte :** prouver l'idempotence, l'état « en cours », les reprises après échec, la suppression des lignes/Auth/Storage concernés, le nettoyage du cache et la révocation des sessions. Vérifier qu'une requête utilisant un JWT déjà émis ne redonne pas accès après confirmation de suppression, et que la restauration ne réactive pas le compte.
- **Sauvegardes/restauration :** réussir un test automatisé isolé sur données synthétiques, vérifier intégrité et RLS restaurées, alertes d'échec/retard, et mesurer RPO/RTO. Vérifier qu'une restauration complète en production exige l'approbation explicite de la propriétaire; aucune restauration partielle automatisée en V1. Contrôler que l'audit ne contient aucune donnée privée et que les utilisatrices affectées sont informées.
- **Notifications :** tester les quatre catégories, l'interrupteur global sans perte des préférences par catégorie, la langue de l'application, les horaires/règles Artemis, le plafond d'un rappel quotidien du bilan et les refus/révocations des permissions système.
- **Bilan et symptômes :** tester les états avec symptômes / sans symptôme déclaré / inconnu; exclusivité et atomicité des opérations; recalcul rétroactif et absence d'état « terminé ».
- **Journal :** tester la limite de 10 000 caractères, sauvegarde explicite, dates/modifications, suppression définitive après confirmation, isolation RLS, non-persistance locale et exclusion complète des calculs.
- **Sports :** tester unicité/quota des trois slots en concurrence; normalisation des doublons et collisions aux renommages; réservation 30 jours; récupération slot plein; snapshots/tombstones et purge avec/sans entraînements référents.
- **Rappels sportifs :** tester deux échecs définitifs distincts, exclusion des états incertains, attente de deux heures, regroupement, non-duplication interappareils et retrait avant envoi.
- **Mises à jour :** vérifier la version minimale côté serveur pour chaque plateforme/canal, le blocage des versions trop anciennes, la mise à jour obligatoire en cas de sécurité critique, les avis facultatifs non répétitifs, et la page « À propos » (version installée/minimale, nouveautés, crédits). Tester aussi l'indisponibilité du service de version selon le comportement qui aura été décidé.
- Vérifier les règles métier, imports/dédoublonnage, conflits de modifications en ligne, états de requêtes en cours/échouées/au résultat inconnu et absence de toute file/relecture automatique hors ligne.
- Valider les parcours sur iOS et Android.
- Vérifier VoiceOver, TalkBack, contraste, texte adaptable, zones tactiles et graphiques compréhensibles sans la couleur seule.
- Compléter les traductions françaises et anglaises et relire les contenus, erreurs et notifications dans les deux langues.
- Vérifier les erreurs explicites et récupérables; ne confirmer une sauvegarde/synchronisation qu'après réussite.
- Préparer et recueillir les retours d'une bêta avant publication.

**À CONFIRMER :** critères d'acceptation bêta, appareils/versions à couvrir, méthodes de test et critères d'accessibilité.

## Phase 10 — Publication

**Dépend de :** validation bêta, décisions de distribution et préparation de production.

- Préparer les versions de production iOS et Android, la configuration Supabase de production, l'accès serveur et les secrets.
- Vérifier la suppression, les sauvegardes/restaurations, confidentialité, sécurité et les contenus d'information requis pour les marchés retenus. L'export utilisateur reste hors V1; vérifier son exclusion documentée et conserver son étude/réalisation dans le plan post-lancement.
- Ne publier qu'après réussite des critères de la Phase 9, approbation des procédures d'accès/restauration production, et résolution des exigences réglementaires pour les marchés retenus.
- Publier selon les canaux de distribution décidés et prévoir le suivi des incidents et retours.

**À CONFIRMER :** marchés, exigences réglementaires, processus de publication, environnements, support et plan de mise à jour.

## Périmètre non prévu en V1

- Photos et catégories dans le journal (possibilité future V2 uniquement).
- Plans d'entraînement.
- Favoris d'articles.
- Analyse IA du journal.
- Saisie d'ovulation confirmée.
- Suivi GPS avancé des activités sportives.
- Gestion des appareils connectés et authentification à deux facteurs (2FA).

## État et bloqueurs connus

Le dépôt contient une fondation Expo Router et un prototype local de bilan quotidien, mais pas de persistance métier. Le prototype du bilan ne correspond pas encore à la règle validée de déclaration de l'absence de symptômes; Cycle, Sport, Journal et Statistiques ne sont pas implémentés. Supabase/Auth/RLS ne sont pas configurés dans le dépôt. Le backend FastAPI ne fournit actuellement que `GET /health`; le prototype web et `training_tracker` n'ont pas de rôle cible confirmé.

Le schéma physique, les règles RLS/GRANT détaillées, les intégrations santé, la politique technique de synchronisation, les minima statistiques par indicateur, les choix de production/conformité et le rôle des composants secondaires restent à réaliser ou **À CONFIRMER** comme indiqué dans [`ARCHITECTURE.md`](ARCHITECTURE.md). Les règles fonctionnelles déjà présentes dans [`PRODUCT_SPEC.md`](PRODUCT_SPEC.md) ne sont pas des bloqueurs à rouvrir.
