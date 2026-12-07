# Feuille de route Artemis

Cette feuille de route ordonne les travaux selon leurs dépendances. Elle ne fixe ni dates ni estimations de durée. Les détails produit et techniques encore ouverts restent indiqués **À CONFIRMER**.

## Portes de progression V1

### Avant le début du développement

- Le développement de l'interface, de la navigation et de la logique métier isolée peut commencer avec des données synthétiques, sans dépendre des décisions de production.
- Avant toute persistance de données personnelles ou sensibles, arrêter le schéma minimal, les relations et identifiants, les politiques `GRANT`/RLS par table, les services serveur privilégiés, et l'isolation des environnements. Utiliser uniquement des données synthétiques hors production.
- Ne pas brancher de clients ou opérations sensibles à Supabase tant que les règles d'accès, de suppression et de gestion des secrets n'ont pas été définies et testées.

### Avant chaque fonctionnalité

- **Compte et stockage personnel :** modèle Auth/profil, RLS et grants, cache isolé, suppression complète, reprise idempotente et révocation des sessions doivent être conçus avant les parcours de production.
- **Cycle et spotting :** relations/date, règles de calcul et gestion des historiques insuffisants doivent être spécifiées; masquer les sorties dont les seuils ou critères médicaux ne sont pas validés.
- **Sport :** valider un prototype de compatibilité HealthKit/Health Connect, le mappage, les permissions, la déduplication et le marqueur anti-réimport avant d'activer l'import automatique.
- **Statistiques et recommandations :** définir les minima et tests par indicateur; ne livrer aucune sortie sans suffisance vérifiée.
- **Notifications :** définir les déclencheurs, horaires planifiés par Artemis, persistance des réglages par catégorie/interrupteur global, permissions système et langue avant intégration.
- **Contrôle des versions :** définir le service de version minimale, le comportement en cas d'indisponibilité et les règles d'obligation avant d'activer le blocage de versions.

### Avant la production

La mise en production exige les critères d'acceptation de la Phase 9, les contrôles opérationnels de la Phase 10, la vérification des objectifs RPO/RTO et un test de restauration réussi en environnement isolé. Aucun seuil médical non validé ne peut être présenté comme une conclusion; les sorties concernées restent masquées.

## Phase 1 — Recherches techniques et décisions restantes

Le choix cloud-first avec Supabase PostgreSQL comme source de vérité est validé; les détails d'implémentation restent **À CONFIRMER**.

À mener avant de figer l'implémentation des données et des flux :

- Détailler le schéma de données à partir de l'inventaire et des relations déjà établis dans `docs/ARCHITECTURE.md`, sans traiter les colonnes SQL comme décidées.
- Définir les politiques RLS détaillées, les droits sur les contenus partagés, l'environnement serveur pour les opérations privilégiées et les exigences de suppression.
- Appliquer la règle déjà décidée de lecture seule hors ligne et d'absence de file de mutations; définir l'idempotence et la réconciliation des requêtes en ligne interrompues ainsi que les conflits de suppression.
- Réaliser un prototype de compatibilité Apple Health/Health Connect : permissions, champs/mappage, identifiants source, limites d'import automatique, déduplication et non-réimport après suppression.
- Préciser les calculs de cycle et les seuils de suffisance propres à chaque indicateur; faire valider les critères médicaux avant d'afficher les indications de spotting, qui restent masquées jusque-là. Les seuils généraux de 2/3 périodes et les seuils produit de symptômes sont déjà décidés.
- Définir les horaires et déclencheurs de notifications gérés par Artemis, les comportements liés aux permissions, ainsi que les détails de profil, contenus éditoriaux, retours et exigences de publication encore ouverts.
- Choisir l'environnement serveur pour les opérations privilégiées et le contrôle de version minimale; FastAPI reste optionnel tant qu'un besoin concret ne le justifie pas.
- Évaluer tout besoin concret de FastAPI en V1; ne pas l'ajouter par défaut.

**Dépendance :** ces décisions alimentent la conception de la base, des accès, des interfaces entre couches et des parcours. Les inconnues non bloquantes peuvent rester ouvertes avec une portée explicitement limitée.

## Phase 2 — Fondations, base de données et sécurité

**Dépend de :** Phase 1 pour les décisions nécessaires au modèle et aux accès.

- Mettre en place les couches mobiles Expo/React Native/TypeScript : interface, logique métier indépendante et services d'accès aux données.
- Construire la base Supabase PostgreSQL depuis le modèle approuvé et établir le processus de migration.
- Configurer Supabase Auth, les identifiants utilisateurs et une RLS stricte pour toutes les données personnelles afin que chaque utilisatrice n'accède qu'aux siennes.
- Définir des règles d'accès distinctes pour les contenus partagés et les données privées.
- Isoler les données du journal et les retours des données de santé; exclure le journal des pipelines statistiques et analytiques.
- Garder les clés privilégiées, dont `service_role`, hors du mobile; exécuter les opérations privilégiées côté serveur.
- Définir le cache de lecture protégé et isolé par compte, les états d'une requête en cours/échouée/au résultat inconnu, et la réconciliation en ligne après interruption; ne créer aucune file locale de mutations.

**À CONFIRMER :** détails physiques du schéma, grants/RLS et tests négatifs, service serveur privilégié, configuration de cache protégé, protocole d'idempotence/réconciliation des requêtes interrompues, et offre/rétention de sauvegarde compatible avec les objectifs approuvés.

## Phase 3 — Authentification et profil

**Dépend de :** fondations Supabase Auth, données privées et RLS de la Phase 2.

- Implémenter inscription par courriel/mot de passe, confirmation obligatoire du courriel, mot de passe d'au moins 10 caractères, réinitialisation et session persistante.
- Créer le profil avec nom obligatoire et âge facultatif; permettre sa modification.
- Ajouter les préférences personnalisables de langue, unités et thème, ainsi que le tutoriel facultatif.
- Mettre en œuvre la suppression sécurisée du compte couvrant toutes les données personnelles de l'utilisatrice.
- Fournir la déconnexion manuelle et révoquer les sessions actives lors de la suppression du compte.

La gestion des appareils connectés et la 2FA ne sont pas incluses en V1; elles sont prévues en V2.

**À CONFIRMER :** champs de profil au-delà du nom et de l'âge, options d'unités, détails de persistance/renouvellement de session et procédure de suppression, notamment sa propagation aux sauvegardes et la révocation effective des sessions.

## Phase 4 — Cycle, bilans quotidiens et symptômes

**Dépend de :** Phase 3, et des règles de stockage, relations et dates décidées en Phase 1.

- Implémenter la saisie, modification et suppression rétroactives des périodes, de leurs jours et du spotting, en préservant leur distinction.
- Appliquer les règles d'intégrité : pas de chevauchement de périodes; jours de règles rattachés à leur période; bilan quotidien unique par utilisatrice et par date.
- Ajouter le bilan quotidien progressif pour sommeil (durée), humeur, stress, énergie et saignement; traiter les données non renseignées comme inconnues selon les règles produit.
- Mettre en place le catalogue de symptômes, leurs intensités, plusieurs symptômes par jour sans doublon, et les favoris personnels sans effacer l'historique.
- Ajouter les phases et estimations fondées sur l'historique individuel, l'affichage de l'incertitude et le cercle lumineux. Ne pas utiliser un cycle universel de 28 jours ni présenter les estimations comme garanties.
- Masquer les indications de spotting et toute sortie dépendant de critères médicaux ou de seuils non validés; afficher uniquement les résultats dont les règles et la suffisance sont approuvées.

**À CONFIRMER :** libellés des échelles, modèle temporel, relations exactes entre bilans et entrées de saignement/symptômes, règles d'estimation et contenu/catégories du catalogue.

## Phase 5 — Sport et intégrations santé

**Dépend de :** compte/RLS de la Phase 3, fondations de synchronisation de la Phase 2 et décisions d'intégration de la Phase 1.

- Implémenter les activités manuelles avec catalogue de sports, choix « Autre », date/heure et durée obligatoires, intensité facultative et distance conditionnelle.
- Ajouter les historiques calendrier et liste, filtres, consultation, modification et suppression, ainsi que l'identification de la source.
- Intégrer Apple Health sur iOS et Health Connect sur Android après autorisation et importer automatiquement toutes les activités compatibles accessibles.
- Dédupliquer les activités importées, identifier leur source, et empêcher le réimport après une suppression dans Artemis. Les modifications/suppressions dans Artemis ne doivent pas modifier les données de la source; afficher « Modifié » après modification et ne jamais écraser silencieusement une modification manuelle.
- Conserver l'ID du catalogue lors d'un renommage; créer un nouvel ID pour un changement majeur de nature; préserver l'historique à la désactivation.

V1 exclut fréquence cardiaque, calories, notes et plans d'entraînement.
Le suivi GPS avancé est prévu en V2.

**À CONFIRMER :** catalogue initial et définition opérationnelle d'un changement majeur, unités, sports autorisant la distance, mapping/identifiants des fournisseurs, fréquence et déclencheurs de l'import automatique, conservation des marqueurs anti-réimport, filtres et résolution des conflits.

## Phase 6 — Journal personnel

**Dépend de :** fondations de données privées/RLS et compte des Phases 2–3.

- Implémenter plusieurs entrées texte libre par jour, sans titre ni catégorie, consultables, modifiables et supprimables.
- Garantir que chaque entrée appartient exclusivement à son utilisatrice.
- Maintenir une séparation stricte du journal : aucune utilisation de son contenu dans les statistiques, recommandations ou autres analyses; aucune analyse IA du journal en V1.
- Prévoir seulement la possibilité architecturale d'ajouter photos et catégories en V2; ne pas inclure ces fonctions en V1.

**À CONFIRMER :** longueur du texte, conservation, suppression définitive et limites éventuelles des futurs ajouts V2.

## Phase 7 — Statistiques et recommandations

**Dépend de :** données structurées fiables des Phases 4–5 et séparation du journal de la Phase 6.

- Construire courbes sommeil/humeur/stress/énergie, répartitions symptômes/sports, comparaisons entre phases et cycles, filtres 1/3/6/12 mois ou tout l'historique, et résumé hebdomadaire.
- Produire des recommandations individuelles à partir de règles explicables et testées.
- Présenter pour chaque recommandation les données justificatives et le nombre d'observations.
- Ne rien recommander si les données sont insuffisantes et expliquer pourquoi.
- Exclure le journal. Éviter causalité, diagnostic et généralisation; distinguer les résultats dérivés des données réelles.

**À CONFIRMER :** sources exactes par indicateur, règles et seuils de suffisance, validation des règles, présentation des justifications et contenu du résumé. Aucune table dédiée aux statistiques n'est décidée.

## Phase 8 — Bibliothèque, retours et notifications

**Dépend de :** fondations Supabase de la Phase 2; compte/RLS pour préférences et retours individuels.

- Héberger la bibliothèque dans Supabase, avec articles français/anglais dont la langue est indiquée, catégories prévues et modification sans mise à jour de l'application.
- Garder la nutrition en V1 éducative uniquement; ne pas ajouter de favoris d'articles en V1.
- Ajouter dans les paramètres les espaces Suggestions et Support; séparer leurs retours des données de santé.
- Implémenter les quatre catégories de notifications configurables séparément et l'interrupteur général qui préserve leurs préférences, avec horaires planifiés et gérés par Artemis, textes dans la langue de l'application, au plus un rappel quotidien pour le bilan, contenu explicite, sans boîte interne ni mode discret en V1, en respectant les permissions et limites iOS/Android.

**À CONFIRMER :** catégories et processus éditorial de la bibliothèque, rôles d'édition, collecte/réponse/conservation des retours, adresse courriel de support à ajouter, règles de planification et textes des notifications, comportement quand les permissions sont refusées.

## Phase 9 — Tests, accessibilité, traductions et bêta

La vérification accompagne chaque phase; cette étape consolide les tests d'intégration et la validation de bout en bout avant bêta.

- **Sécurité/RLS :** exécuter avec comptes synthétiques des tests positifs/négatifs pour chaque table privée et chemin relationnel; prouver qu'une utilisatrice ne lit/modifie/supprime jamais les lignes d'une autre, que les nouvelles valeurs ne permettent pas de changer de propriétaire, que `anon` est refusé, que `admin` n'accède pas aux données privées/journal et que les privilèges serveur sont limités. Aucune clé privilégiée dans le mobile.
- **Suppression de compte :** prouver l'idempotence, l'état « en cours », les reprises après échec, la suppression des lignes/Auth/Storage concernés, le nettoyage du cache et la révocation des sessions. Vérifier qu'une requête utilisant un JWT déjà émis ne redonne pas accès après confirmation de suppression, et que la restauration ne réactive pas le compte.
- **Sauvegardes/restauration :** réussir un test automatisé isolé sur données synthétiques, vérifier intégrité et RLS restaurées, alertes d'échec/retard, et mesurer RPO/RTO. Vérifier qu'une restauration complète en production exige l'approbation explicite de la propriétaire; aucune restauration partielle automatisée en V1. Contrôler que l'audit ne contient aucune donnée privée et que les utilisatrices affectées sont informées.
- **Notifications :** tester les quatre catégories, l'interrupteur global sans perte des préférences par catégorie, la langue de l'application, les horaires/règles Artemis, le plafond d'un rappel quotidien du bilan et les refus/révocations des permissions système.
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

Le mobile a une structure Expo Router, navigation et thème, mais les domaines de suivi sont des placeholders. Supabase/Auth/RLS et la persistance métier ne sont pas encore implémentés. Le backend FastAPI ne fournit actuellement que `GET /health`; le prototype web et `training_tracker` n'ont pas de rôle cible confirmé.

Les détails de stockage/suppression, schéma et RLS, calculs de cycle et recommandations, intégrations santé, politique de synchronisation, exigences de conformité et rôle des composants secondaires restent **À CONFIRMER**.
