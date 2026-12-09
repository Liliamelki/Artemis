# Spécification produit Artemis

## Intention et périmètre

Artemis est une application mobile de suivi du cycle menstruel, du sport et du bien-être. Les exigences ci-dessous sont les décisions fournies par le propriétaire du projet; elles décrivent la cible produit et ne signifient pas que les fonctions sont déjà implémentées. Le prototype reste en développement.

- Plateformes cibles : iOS et Android.
- Langues : français et anglais.
- Données et services : approche cloud-first avec Supabase.
- Navigation principale : cinq onglets — Accueil, Cycle, Sport, Journal, Statistiques.
- Nutrition en V1 : contenu éducatif uniquement.
- Direction visuelle : scientifique, douce et moderne, sans emojis.

Le rôle futur du prototype web, du backend FastAPI et du module Python `training_tracker` reste **À CONFIRMER**.

## Compte et accès

Exigences confirmées :

- Inscription par courriel et mot de passe, avec confirmation du courriel obligatoire.
- Nom d'affichage obligatoire. L'inscription est réservée aux personnes de 14 ans et plus, avec déclaration obligatoire du respect de cet âge minimum.
- La tranche d'âge du profil est facultative et modifiable : 14–17, 18–24, 25–34, 35–44, 45–54 ou 55+. Aucun âge exact ni date de naissance n'est demandé ou enregistré.
- Mot de passe d'au moins 10 caractères.
- Réinitialisation du mot de passe et session persistante.
- Déconnexion manuelle disponible en V1.
- Profil modifiable.
- Tutoriel facultatif.
- Langue et unité de distance (`km` ou `mi`) synchronisées au compte; aucun autre choix d'unité en V1. Le thème reste local à chaque appareil.
- Suppression sécurisée du compte.

Le fournisseur retenu pour l'approche cloud-first est Supabase. Les modalités techniques et de sécurité de son intégration ne sont pas détaillées par les exigences fournies.

### Suppression de compte

- La suppression est immédiate, sans possibilité d'annulation, après que l'utilisatrice a saisi exactement `SUPPRIMER MON COMPTE`. Le mot de passe n'est pas demandé systématiquement; une vérification supplémentaire est effectuée si nécessaire.
- Dès confirmation, déconnecter l'utilisatrice, effacer le cache local et bloquer tout accès au compte et à ses données.
- Révoquer les sessions actives du compte lors de la suppression.
- Le serveur supprime les données du compte et le compte Supabase Auth. Si une étape échoue, conserver l'état « en cours », maintenir l'accès bloqué et réessayer jusqu'à la suppression complète.
- Afficher la réussite et envoyer un courriel de confirmation uniquement après la suppression complète des données et du compte Auth.
- Les sauvegardes ont un objectif de rétention de 30 jours, à vérifier selon l'offre et la configuration Supabase retenues; leur purge immédiate n'est pas requise. Une restauration ne doit pas rétablir les comptes supprimés.
- Réduire les journaux techniques au minimum, exclure toute donnée personnelle ou de santé et limiter leur rétention à 30 jours maximum.
- Supprimer les données de recherche identifiables lors du retrait du consentement ou de la suppression du compte. Les agrégats irréversiblement anonymisés peuvent être conservés.

La gestion des appareils connectés et l'authentification à deux facteurs (2FA) sont hors V1 et prévues en V2.

À CONFIRMER : champs modifiables du profil au-delà du nom d'affichage et de la tranche d'âge; persistance éventuelle de la déclaration d'âge minimum; options de thème au-delà de celles déjà visibles dans le prototype; détails de la persistance et du renouvellement de session; critères déclenchant une vérification supplémentaire; exigences de récupération si l'adresse courriel n'est pas confirmée; mécanisme serveur de révocation des sessions à la suppression.

### Conservation, cache local et export

- Les comptes inactifs et leurs données sont conservés indéfiniment; l'inactivité seule ne déclenche pas une suppression.
- Le cache local conserve les préférences de l'application. Les catalogues partagés sont actualisés régulièrement; la bibliothèque éducative est mise en cache temporairement.
- Les données personnelles peuvent être mises en cache temporairement pour les besoins de l'application, mais doivent être protégées contre tout accès non autorisé. À la déconnexion, effacer le cache personnel et les jetons de session; conserver les préférences de l'application.
- L'export des données n'est pas inclus au lancement de la V1; son étude et sa réalisation sont reportées après le lancement.

À CONFIRMER : durées exactes et règles d'expiration des caches temporaires; mécanisme de protection du cache personnel et actualité attendue des catalogues.

### Environnements et synchronisation multi-appareils

- Séparer les environnements de développement, staging et production. Utiliser uniquement des données synthétiques hors production; ne pas recopier les données réelles des utilisatrices vers le développement ou le staging.
- Lors d'une synchronisation entre appareils, fusionner automatiquement les modifications portant sur des champs différents du même enregistrement.
- Si le même champ du même enregistrement a été modifié sur plusieurs appareils, signaler le conflit et demander à l'utilisatrice de choisir la valeur à conserver. Préserver les valeurs concurrentes jusqu'à sa résolution; ne jamais écraser une modification sans avertissement ni perdre silencieusement une donnée.
- Indiquer clairement les requêtes en cours, terminées, en échec ou au résultat à vérifier; ne confirmer une sauvegarde serveur qu'après confirmation du serveur.

À CONFIRMER : comportement des conflits portant sur suppression et modification, gestion d'éditions simultanées ou répétées avant résolution, possibilité d'annuler/revenir sur un choix, mécanisme d'idempotence et de vérification d'une requête dont la réponse a été interrompue, et méthode technique d'isolation et de promotion des environnements. Aucune mutation hors ligne n'est conservée ni mise en attente.

### Accès hors ligne et mises à jour de l'application

- Une connexion Internet est obligatoire pour toute création, modification ou suppression de données. Aucune mutation n'est mise en file d'attente hors ligne.
- Si Internet est absent avant l'envoi, refuser la mutation et l'indiquer; ne pas modifier ni persister les données localement. Si la connexion est interrompue après l'envoi sans réponse certaine, ne pas déclarer l'opération réussie, ne pas la rejouer automatiquement et vérifier l'état serveur lors du retour en ligne avant de proposer une nouvelle tentative.
- Hors ligne, permettre uniquement la lecture des données personnelles déjà présentes dans le cache protégé et isolé par compte. Effacer les données personnelles mises en cache et les jetons de session à la déconnexion; ne jamais les réutiliser pour un autre compte.
- En cas de problème de sécurité critique, rendre obligatoire l'installation d'une version corrigée avant de poursuivre l'utilisation. Les mises à jour normales restent facultatives; les signaler sans répétition excessive.
- Vérifier côté serveur que la version installée respecte la version minimale autorisée. Bloquer l'accès lorsque la version est inférieure au minimum et orienter l'utilisatrice vers la mise à jour.
- Fournir une page « À propos » indiquant la version installée, la version minimale requise, les nouveautés et les crédits.

À CONFIRMER : définition du niveau de criticité déclenchant une mise à jour obligatoire, cadence et canal des rappels facultatifs, comportement lorsque le serveur de vérification de version est indisponible, formats de version par plateforme/canal, mécanisme serveur de publication du minimum, et contenu détaillé/formats des nouveautés et crédits.

## Fonctions produit et état actuel du dépôt

| Domaine | Cible / exigence | État observé dans le dépôt |
|---|---|---|
| Navigation | Cinq onglets : Accueil, Cycle, Sport, Journal, Statistiques | Le mobile possède des routes Accueil, Cycle, Sport, Journal et Statistiques; la navigation/configuration doit être vérifiée par rapport à la cible. |
| Cycle | Suivi du cycle menstruel | Route mobile placeholder; calendrier, saisie et règles de calcul non définis/implémentés. |
| Sport | Saisie et import d'activités avec historique et gestion des conflits, selon les exigences V1 ci-dessous | Écran mobile placeholder. Le module Python autonome utilise `Training(activity, duration, distance, calories)` et un fichier JSON; il n'est pas relié au mobile ou au backend. |
| Journal / bien-être | Bilan quotidien (un par jour) et entrées de journal libre (plusieurs par jour) | Écrans placeholder; champs et persistance métier à définir. |
| Statistiques | Courbes, répartitions, comparaisons, filtres, recommandations individuelles et résumé hebdomadaire selon les exigences V1 ci-dessous | Écran placeholder; indicateurs et calculs non implémentés. |
| Nutrition | Éducation nutritionnelle uniquement en V1 | Aucun parcours/contenu nutritionnel Artemis identifié dans le dépôt. |
| Ressources | Bibliothèque éducative hébergée dans Supabase, modifiable sans mise à jour de l'application; articles en français ou anglais avec langue indiquée | Explore contient actuellement du contenu de démonstration du template Expo; ce n'est pas encore une bibliothèque éducative Artemis. |
| Apparence | Thème personnalisable | Mobile implémente clair/sombre/système et persiste la préférence avec AsyncStorage; le choix de thème cible reste à confirmer. |
| Langue et unités | Langue et unité de distance `km`/`mi` synchronisées; aucune autre unité en V1 | À implémenter; thème conservé localement sur chaque appareil. |
| Compte | Inscription, confirmation, réinitialisation, session persistante, profil et suppression selon les exigences ci-dessus | Aucun parcours de compte observé dans le mobile/backend. |
| Notifications | Quatre catégories configurables selon les exigences V1 ci-dessous | Aucun système de notification produit observé dans les écrans examinés. |
| État API | Pas une fonction produit utilisateur confirmée | Le prototype web affiche l'état de `GET /health`; le backend ne fournit actuellement que cet endpoint. |

## Bibliothèque éducative — exigences V1

- Héberger la bibliothèque dans Supabase afin que son contenu puisse être modifié sans mise à jour de l'application.
- Chaque article est en français ou en anglais et indique explicitement sa langue.
- Classer les articles par catégories comprenant cycle, sport, bien-être et nutrition éducative, ainsi que d'autres catégories à définir.
- Les catégories sont liées à l'article commun; chaque traduction FR/EN est publiée ou dépubliée indépendamment.
- Les favoris d'articles ne sont pas inclus en V1.

À CONFIRMER : catégories supplémentaires et règles de classement; format et champs des articles; processus éditorial, sources, validation et rôles autorisés à modifier le contenu.

## Suggestions et support — paramètres

Les paramètres comportent deux espaces distincts :

1. **Suggestions** : recueillir des idées de sports, de fonctionnalités, d'améliorations et d'autres idées.
2. **Support** : recevoir des signalements de bugs, problèmes d'affichage, problèmes techniques et demandes d'aide.

- Les retours sont séparés des données de santé et ne sont pas rattachés aux dossiers de santé.
- L'adresse courriel du support sera ajoutée ultérieurement.

À CONFIRMER : modalités d'envoi et de réponse, collecte éventuelle d'informations de contact, conservation et traitement des retours, ainsi que l'adresse courriel du support à ajouter.

## Bilan quotidien — exigences V1

- Un seul bilan par jour; il peut être modifié et complété progressivement.
- La saisie et les corrections rétroactives sont possibles sans limite de profondeur dans l'historique.
- Aucun bouton ne permet de supprimer complètement un bilan quotidien. L'utilisatrice peut modifier ou vider chaque réponse individuellement; cela ne supprime ni ne modifie les autres données de la journée.
- Toute modification d'une réponse déclenche automatiquement le recalcul des données dérivées qui en dépendent.
- Avant d'appliquer une correction dont l'impact réel, direct ou indirect, peut modifier une période menstruelle, les limites d'un cycle ou les phases, demander confirmation à l'utilisatrice et lui expliquer les conséquences possibles. Une correction sans impact sur ces calculs ne demande pas de confirmation; après confirmation, recalculer automatiquement les données dérivées concernées.
- L'état de la section symptômes doit distinguer une section explicitement complétée sans symptôme sélectionné d'une section non remplie. La première compte comme une section renseignée sans symptôme; la seconde reste inconnue.
- Les bilans quotidiens utilisent une date calendaire locale qui reste fixe lorsqu'une utilisatrice voyage; cette date métier n'est pas convertie comme un horodatage UTC. Les calculs du cycle utilisent ces dates locales.
- Une nouvelle saisie quotidienne propose par défaut la date locale actuelle du téléphone; l'utilisatrice peut la modifier pour enregistrer une donnée rétrospective.
- Les timestamps techniques de création, de dernière modification et de synchronisation sont stockés en UTC. Après modification ou effacement individuel d'une réponse, conserver le timestamp de dernière modification, mais ne pas garder les anciennes valeurs effacées dans un historique de versions.
- Sommeil : enregistrer la durée uniquement.
- Humeur : proposer cinq niveaux.
- Stress et énergie : proposer trois niveaux chacun.
- Les symptômes proviennent d'un catalogue prédéfini Artemis. Plusieurs symptômes peuvent être sélectionnés pour une même journée.
- Le catalogue distingue « Changements d'appétit », « Envies alimentaires » et « Perte d'appétit » comme trois symptômes distincts.
- Chaque symptôme enregistré doit avoir une intensité : légère, modérée ou forte.
- Les symptômes liés au sport et à la récupération appartiennent au même catalogue.
- Les symptômes favoris sont personnalisables. Retirer un symptôme des favoris ne supprime pas son historique.
- Toute donnée non renseignée reste inconnue; ne pas lui attribuer de valeur ni l'interpréter comme une absence. Pour les règles, l'absence d'une entrée « Règles » signifie qu'aucun flux menstruel n'a été déclaré ce jour-là, même sans bilan quotidien; cela ne permet pas de conclure à une absence physiologique de tout saignement, et un spotting peut être enregistré séparément (voir « Suivi du cycle »). Les autres champs sans bilan restent inconnus.

À CONFIRMER : libellés et ordre des niveaux d'humeur, de stress et d'énergie; contenu, catégories et évolution du catalogue de symptômes; représentation d'une journée où aucun symptôme n'est sélectionné; cas limites de calendrier et fuseaux horaires applicables aux événements horodatés ou importés. Le sommeil est stocké en minutes entières; la date locale du bilan et sa valeur par défaut sont définies ci-dessus.

## Journal personnel — exigences V1

- Plusieurs entrées de journal peuvent être créées par jour.
- Chaque entrée est du texte libre, sans titre ni catégorie.
- Une utilisatrice peut consulter, modifier et supprimer ses entrées.
- Chaque entrée appartient exclusivement à l'utilisatrice qui l'a créée; une utilisatrice ne peut consulter ou modifier les entrées d'une autre.
- Le texte libre du journal personnel est entièrement exclu de tout calcul et de toute statistique, y compris recommandations, résumés et données dérivées; seuls les bilans et autres données structurés prévus pour ces traitements peuvent les alimenter.
- Aucune analyse par IA du journal en V1.

### Évolution envisagée pour V2

Prévoir une architecture qui pourra accueillir éventuellement des photos et des catégories en V2. Ces fonctions ne font pas partie du périmètre V1.

À CONFIRMER : longueur maximale et éventuelles règles de conservation du texte; modalités de suppression définitive d'une entrée individuelle et leur articulation avec la rétention normale des sauvegardes (la suppression du compte suit les règles dédiées ci-dessus); caractéristiques et limites éventuelles des photos en V2; forme et gestion des catégories en V2.

## Activités sportives — exigences V1

### Saisie et champs

- Les activités peuvent être saisies manuellement ou importées automatiquement depuis Apple Health sur iOS et Health Connect sur Android, après autorisation de l'utilisatrice. Importer toutes les activités compatibles accessibles à la source autorisée.
- Le type d'activité, sa date/heure et sa durée sont obligatoires.
- Le type peut être choisi dans le catalogue commun Artemis ou dans le catalogue personnel de l'utilisatrice. La saisie ponctuelle d'un sport non enregistré reste possible sans l'ajouter au catalogue personnel.
- La durée d'entraînement est stockée en secondes entières et la distance en mètres entiers.
- L'intensité est facultative et comporte cinq niveaux.
- La distance est facultative et n'est proposée que pour les sports pertinents.
- La fréquence cardiaque, les calories et les notes ne sont pas incluses en V1.
- Le titre est généré à partir du sport, de l'intensité et de la distance; l'utilisatrice peut le modifier.
- Aucun plan d'entraînement n'est inclus en V1.

### Catalogue personnel de sports

- Chaque utilisatrice peut créer et réutiliser ses propres sports; ce catalogue est synchronisé avec son compte et n'est jamais partagé avec d'autres utilisatrices.
- Le catalogue personnel contient au maximum trois sports actifs. Les entrées temporairement supprimées et les sports du catalogue commun Artemis ne comptent pas dans cette limite.
- Les trois emplacements actifs sont fixes (1, 2 et 3) et l'unicité de l'emplacement par utilisatrice est garantie en base de données. Le serveur applique également la limite, y compris lors de créations simultanées depuis plusieurs appareils.
- Les noms en doublon sont interdits après retrait des espaces en début/fin et réduction des espaces consécutifs; la comparaison est insensible à la casse et préserve les accents.
- Un nom supprimé reste réservé pendant les 30 jours de récupération. Après la purge définitive, il redevient disponible.
- Pour reconnaître un sport équivalent du catalogue commun et le proposer plutôt qu'un doublon personnel, utiliser une liste de synonymes validée et maintenue par Artemis. Aucun rapprochement approximatif ni recours à l'IA en V1.
- Chaque entraînement conserve le lien `personal_sport_id` et un `sport_name_snapshot`. Un renommage actualise les snapshots; la suppression logique et la restauration conservent le lien. La restauration n'est possible que si un emplacement est libre.
- La suppression retire immédiatement le sport du catalogue actif et permet sa restauration pendant 30 jours. À la purge définitive, détacher `personal_sport_id` et conserver le snapshot; ne pas supprimer l'entraînement ni son nom.

### Historique et gestion

- L'historique est consultable en vues calendrier et liste, avec des filtres.
- Chaque activité peut être consultée, modifiée et supprimée.
- La source de chaque activité est identifiable.
- Après modification d'une activité importée, afficher la mention « Modifié ».
- Modifier ou supprimer une activité importée dans Artemis ne modifie jamais l'activité dans sa source d'origine.
- Après suppression dans Artemis, ne pas réimporter automatiquement cette activité lors d'une synchronisation ultérieure.
- Dans le catalogue commun Artemis, un renommage conserve le même identifiant; un changement majeur de nature crée une nouvelle entrée avec un nouvel identifiant. Désactiver une entrée conserve l'historique des activités qui la référencent.

### Import et synchronisation

- Synchroniser automatiquement les activités compatibles et éviter les doublons entre synchronisations.
- Une synchronisation ne doit jamais écraser silencieusement une modification manuelle; préserver les modifications effectuées dans Artemis et présenter les conflits à l'utilisatrice.
- Les données et permissions de la source restent sous le contrôle de la source et de l'utilisatrice; Artemis ne pousse aucune modification ni suppression vers Apple Health ou Health Connect.
- Dédupliquer par identifiant source stable lorsqu'il est disponible; sinon utiliser une empreinte des propriétés disponibles. En cas de correspondance incertaine, ne jamais fusionner ni supprimer automatiquement.
- Conserver les marqueurs d'exclusion à la réimportation tant que le compte existe; les supprimer avec le compte.
- Le suivi GPS avancé n'est pas inclus en V1; il est prévu en V2.

À CONFIRMER : sports du catalogue commun et critères de pertinence de la distance; contenu de la liste de synonymes et processus de validation/mise à jour par Artemis; détail technique de calcul de la clé normalisée des noms et de représentation/utilisation de la liste de synonymes; libellés des cinq niveaux d'intensité; contenu du titre lorsque l'intensité ou la distance facultative n'est pas renseignée; champs réellement disponibles et mappage depuis Apple Health/Health Connect; propriétés disponibles pour l'empreinte en l'absence d'identifiant source stable; fréquence/déclencheurs d'import automatique selon les capacités des plateformes; filtres proposés et actions de résolution des conflits; critère opérationnel définissant un changement majeur du sport.

## Suivi du cycle — exigences V1

### Saisie des saignements

- L'utilisatrice peut ajouter, modifier et corriger ses bilans quotidiens, y compris pour des dates historiques; les bilans quotidiens sont la source de vérité des données de saignement.
- Le cycle commence au premier jour de véritable flux menstruel enregistré comme « Règles », jamais au spotting qui le précède.
- Artemis déduit automatiquement les périodes à partir des déclarations de règles et les recalcule après chaque correction rétroactive des données de saignement, y compris pour les périodes déjà clôturées. Ces corrections recalculent également les phases, statistiques et prévisions qui en dépendent. Les utilisatrices ne créent, ne modifient et ne suppriment pas les périodes manuellement.
- Une période peut rester ouverte malgré plusieurs jours sans flux déclaré. La règle des 7 jours porte sur les jours sans entrée « Règles »; une entrée « Spotting » ne l'interrompt pas. Si les règles sont de nouveau déclarées au plus 7 jours calendaires après le dernier jour de règles déclaré, la reprise appartient à la même période : par exemple, après un dernier jour déclaré le 1er décembre, une reprise le 8 décembre reste dans la même période. Une reprise le 9 décembre démarre une nouvelle période. La date de fin correspond au dernier jour de règles déclaré. Cette règle est une convention de regroupement des données, pas une conclusion médicale.
- L'intervalle sans enregistrement ainsi regroupé reste dans la période et reçoit un indicateur discret dans le calendrier.
- Le début du cycle, la durée de l'épisode de saignement, la durée des règles et les bornes de la période sont des notions distinctes : le cycle commence au premier jour de véritable flux; le spotting adjacent appartient au même épisode de saignement; la période se termine au dernier jour de règles déclaré. Le spotting, y compris lorsqu'il est adjacent après le flux, ne prolonge jamais les bornes de la période. Le spotting qui précède directement le flux ne démarre ni le cycle ni la période menstruelle et ne compte pas dans la durée des règles. La modalité technique de représentation et de calcul de la durée de l'épisode reste à définir.
- L'intensité des règles est facultative, stockée dans `daily_logs` uniquement lorsqu'une déclaration de règles est présente. L'interface utilise les libellés « Légère », « Moyenne » et « Abondante », correspondant respectivement aux valeurs numériques 1, 2 et 3 stockées en base.
- Les règles et le spotting sont deux types distincts de saignement, enregistrés séparément. Un spotting isolé ne démarre pas une période et ne compte pas comme premier jour de règles. Un spotting directement adjacent aux règles (juste avant ou juste après, sans journée intermédiaire) appartient au même épisode de saignement. Le spotting qui précède le flux ne démarre ni le cycle ni la période menstruelle et ne compte pas dans la durée des règles; il compte dans la durée de l'épisode de saignement. Un spotting après le flux reste une entrée distincte et ne compte pas comme jour de règles dans les statistiques ni ne prolonge la période, qui se termine au dernier jour de règles déclaré. Un spotting séparé du flux par au moins un jour sans règles déclarées constitue un épisode distinct. Le spotting doit rester identifiable afin de distinguer les cas isolés, adjacents et distincts; il ne démarre pas à lui seul un cycle.
- Dans le bilan quotidien, les choix proposés sont « Règles » et « Spotting ».
- Sans entrée « Règles », le jour est considéré sans règles déclarées, même en l'absence de bilan quotidien. Cela ne signifie pas qu'aucun spotting ni autre saignement n'a été déclaré séparément, ni ne constitue une conclusion physiologique. L'absence de bilan laisse les autres données quotidiennes inconnues.

À CONFIRMER : représentation des périodes déduites et des intervalles regroupés en mémoire; détails techniques du recalcul rétroactif et des dépendances entre périodes, phases, statistiques et prévisions; cas limites calendaires du calcul sur dates locales et traitement des événements horodatés; modalités techniques de représentation et de calcul de la durée d'un épisode de spotting, d'association des épisodes aux cycles et de stockage/calcul des indicateurs V1. Leur portée fonctionnelle est décidée : nombre moyen de jours de spotting par cycle, évolution au fil des cycles et nombre de cycles pris en compte, en tenant compte du moment du spotting; les épisodes impossibles à associer à un cycle restent dans l'historique mais sont exclus de la moyenne.

### Phases et estimations

- Le cycle comprend quatre phases : menstruelle, folliculaire, ovulatoire et lutéale.
- Les estimations s'appuient sur l'historique personnel disponible; ne pas appliquer un cycle universel de 28 jours.
- Les prédictions affichent leur incertitude et ne doivent pas être présentées comme certaines.
- La fenêtre fertile et l'ovulation sont des estimations, jamais garanties et jamais présentées comme méthode contraceptive.
- Toute date ou position d'ovulation calculée reste une estimation; le moment du spotting dans le cycle doit être présenté au regard de cette incertitude, sans le traiter comme une preuve d'ovulation.
- La saisie d'une ovulation confirmée n'est pas incluse en V1.

### Représentation visuelle

- Représenter le cycle par un cercle lumineux, avec des transitions progressives entre les couleurs associées aux phases.
- Les couleurs exactes, leur correspondance aux phases, l'affichage de l'incertitude et les comportements d'accessibilité visuelle sont **À CONFIRMER**.

## Statistiques et recommandations individuelles — exigences V1

### Organisation de la page Statistiques V1

La page comporte un tableau de bord **Vue d'ensemble**, puis quatre sections : **Cycle**, **Symptômes**, **Bien-être** et **Sport**. La Vue d'ensemble synthétise les indicateurs disponibles : durée moyenne des derniers cycles, symptômes les plus fréquents, tendance de bien-être disponible (sommeil, humeur ou énergie), résumé de l'activité sportive et observation personnalisée pertinente. Chaque élément repose sur l'historique réellement disponible; ne pas inventer ni extrapoler des données. Omettre un élément insuffisamment étayé et expliquer pourquoi.

Chacune des quatre sections Cycle, Symptômes, Bien-être et Sport comprend deux sous-parties, dans cet ordre :

1. **Comprendre ma situation** : présenter les moyennes, répartitions, comparaisons entre phases et observations personnalisées pertinentes pour les indicateurs de la section.
2. **Voir mon évolution** : présenter des graphiques historiques interactifs; le filtre « tout l'historique » couvre toute la période d'utilisation de l'application, selon les données disponibles et les règles propres aux indicateurs.

Chaque sous-partie n'affiche que les indicateurs, graphiques et observations pertinents selon les règles de quantité et de qualité des données ci-dessous. Lorsqu'un élément ne peut pas être affiché faute de données suffisantes, l'expliquer à l'utilisatrice.

### Visualisations et comparaisons

- Afficher des courbes pour le sommeil, l'humeur, le stress et l'énergie.
- Pour le sommeil, l'humeur, le stress et l'énergie, afficher les moyennes et leur évolution dans le temps; comparer ces indicateurs entre les phases du cycle lorsque les données le permettent. Inclure ces tendances dans les résumés personnalisés prudents, selon les données disponibles, et expliquer lorsque les données ne suffisent pas.
- Statistiques sportives V1 : nombre d'entraînements, durée totale et durée moyenne; répartition par sport et par intensité; comparaison par phase du cycle de la fréquence des entraînements (nombre de séances) et de leur durée.
- Les résumés sportifs personnalisés décrivent les tendances observées sans en inventer la causalité. N'afficher statistiques, comparaisons ou résumés que lorsque les données satisfont les seuils de suffisance applicables; signaler lorsque les données sont limitées ou insuffisantes.
- Afficher des graphiques de répartition des symptômes et des sports.
- Ajouter des graphiques d'évolution consultables sur tout l'historique : les données liées au cycle et les symptômes évoluent par cycle; le sport et le bien-être évoluent par semaine ou par mois, et par cycle lorsque cela est pertinent. Prévoir un graphique distinct pour chaque indicateur.
- Utiliser des courbes pour les évolutions temporelles et des histogrammes pour les quantités. Harmoniser les couleurs des graphiques avec celles des phases du cycle.
- Les graphiques sont interactifs : toucher un point ou une période affiche les détails disponibles pour les données correspondantes. Ne jamais convertir une donnée manquante en zéro; préserver les lacunes et expliquer lorsque les données sont insuffisantes pour afficher une évolution.
- Rendre les graphiques accessibles avec leurs valeurs, légendes et libellés; l'information ne doit jamais dépendre uniquement des couleurs. Garder l'interface épurée, espacer les graphiques et les présenter dans une page à défilement vertical.
- Tout changement effectivement enregistré dans les données sources qui affecte un indicateur déclenche l'actualisation automatique des graphiques, statistiques et résumés personnalisés concernés; une donnée manquante ne devient jamais zéro.
- Permettre les comparaisons entre phases du cycle et entre cycles.
- Proposer dans chacune des cinq sections les filtres temporels suivants : 1 mois, 3 mois, 6 mois, 12 mois et tout l'historique. La période sélectionnée par défaut est 3 mois.
- Présenter un résumé hebdomadaire dans l'application.
- Pour les statistiques cycliques (cycle, spotting et comparaisons par phase), afficher une observation disponible à partir de 2 cycles documentés avec un avertissement sur le faible nombre de cycles; avec moins de 2 cycles, ne pas afficher de moyenne cyclique personnalisée. Pour les statistiques non cycliques de bien-être et de sport, utiliser les périodes pertinentes définies pour l'indicateur (semaine ou mois) sans imposer un minimum de cycles.
- Distinguer une observation préliminaire d'une tendance récurrente : une observation comparable dans 2 cycles peut être présentée comme préliminaire; parler de tendance récurrente exige qu'elle soit observée dans au moins 3 cycles. Pour les indicateurs non cycliques, appliquer le même principe sur des périodes comparables : semaines pour les indicateurs hebdomadaires et mois pour les indicateurs mensuels (2 périodes pour une observation préliminaire, 3 pour une tendance récurrente). Ces seuils sont des règles de présentation produit; ils ne remplacent pas le minimum de données pertinentes propre à chaque indicateur.
- Chaque indicateur doit également satisfaire son propre minimum de données pertinentes. Deux cycles documentés ne garantissent donc pas à eux seuls qu'une statistique soit suffisamment étayée. Lorsqu'une statistique n'est pas disponible faute de données suffisantes, l'expliquer clairement à l'utilisatrice.
- Pour les statistiques de symptômes, compter uniquement les jours où la section symptômes du bilan est renseignée; une section explicitement complétée sans symptôme sélectionné compte aussi, tandis qu'une section non remplie reste inconnue et ne compte pas. De 0 à 4 jours renseignés, ne montrer aucune statistique personnalisée de symptômes; de 5 à 29 jours, afficher les statistiques avec un avertissement de données limitées; à partir de 30 jours, les afficher sans avertissement de faible quantité de journées renseignées. Ces seuils sont des règles produit et ne garantissent pas une fiabilité médicale ou statistique. Ils mesurent la quantité de données de symptômes; les comparaisons par phase restent soumises aux seuils de cycles et de suffisance propres à l'indicateur.
- Pour chaque symptôme, afficher sa fréquence, mesurée par le nombre de jours où il est déclaré, ainsi que son intensité moyenne. Calculer cette moyenne uniquement avec les intensités effectivement enregistrées les jours où ce symptôme est présent; ne pas assimiler l'absence du symptôme ou une intensité non renseignée à une intensité nulle.
- Comparer, pour chaque symptôme, sa fréquence et son intensité moyenne entre les phases du cycle; indiquer dans quelles phases il est le plus fréquent et le plus intense. Présenter ces tendances comme des constats personnels explicables à partir des bilans et de l'historique disponibles. Ne pas les présenter comme des diagnostics, comme la preuve d'une cause hormonale ou comme la preuve que le symptôme est médicalement normal. Ne pas afficher une comparaison par phase lorsque les données pertinentes sont insuffisantes; en expliquer la raison.
- Pour le spotting, afficher comme statistiques V1 le nombre moyen de jours de spotting par cycle, son évolution au fil des cycles et le nombre de cycles pris en compte. Tenir compte du moment où le spotting survient dans le cycle. Les épisodes qui ne peuvent pas être associés à un cycle restent visibles dans l'historique, mais sont exclus de la moyenne; ne pas leur attribuer un cycle par supposition.
- Toute correction rétroactive d'une donnée de spotting déclenche le recalcul des statistiques et des indications associées.

### Résumés personnalisés en langage naturel

- Fournir des résumés personnalisés des statistiques de symptômes, de bien-être (sommeil, humeur, stress et énergie) et de sport.
- Décrire uniquement les tendances réellement observées et indiquer clairement la période et les données prises en compte. Les formulations doivent rester prudentes et explicables, sans inventer de causalité ni poser de diagnostic.
- Ne pas afficher de résumé lorsque les données pertinentes sont insuffisantes au regard des règles de disponibilité propres aux indicateurs; expliquer cette insuffisance.
- Toute modification pertinente des données utilisées déclenche l'actualisation automatique des statistiques et des résumés associés. Le texte libre du journal personnel n'est utilisé dans aucun calcul ni aucune statistique.

### Recommandations

- Les recommandations sont individuelles et fondées sur des règles explicables et testées.
- Chaque recommandation présente les données qui la justifient ainsi que le nombre d'observations utilisées.
- Ne formuler aucune recommandation personnalisée si les preuves ou les données pertinentes sont insuffisantes. Si des sources ou résultats crédibles se contredisent, présenter les divergences, leur contexte et leurs limites sans choisir arbitrairement un résultat; s'abstenir de recommandation personnalisée tant que ces éléments ne permettent pas une conclusion suffisamment étayée.
- Pour toute information scientifique présentée, privilégier les recommandations et consensus d'organismes reconnus et les revues systématiques/méta-analyses de qualité, puis les études primaires pertinentes et robustes; utiliser les autres sources comme contexte seulement. Évaluer notamment la méthodologie, le risque de biais, la taille et la représentativité des échantillons, la cohérence et la précision des résultats, leur applicabilité à la population visée, leur actualité, ainsi que les conflits d'intérêts et le financement lorsqu'ils sont disponibles. Présenter les limites et le degré d'incertitude avec les résultats; ne pas transformer une association en causalité ni un seuil produit en norme médicale.
- Le contenu scientifique fait l'objet d'une révision au moins annuelle, avec vérification des corrections et rétractations des publications citées. Afficher la date de dernière révision scientifique.
- Les seuils et règles médicales non validés restent provisoires et ne sont pas présentés comme des résultats établis. Masquer toute indication personnalisée qui dépend de critères cliniques ou de suffisance non validés.

À CONFIRMER : responsable et processus de revue scientifique, méthode et registre de suivi des révisions, emplacement et forme de la date affichée, outils/sources de vérification des rétractations, seuils propres aux indicateurs non cycliques (distincts des seuils généraux de 2/3 périodes), et critères opérationnels permettant de conclure que les preuves sont suffisantes pour une recommandation.
- Ne formuler aucune causalité, aucun diagnostic ni aucune généralisation.
- Si les données sont insuffisantes, ne présenter aucune recommandation et expliquer à l'utilisatrice pourquoi.
- Après validation médicale des critères et des sources, fournir pour le spotting une indication strictement informative parmi « habituel », « à surveiller » ou « avis médical », accompagnée d'une explication compréhensible et de références fiables. Avant cette validation, masquer ces catégories. Signaler explicitement quand les données sont insuffisantes pour produire l'indication; ne pas inventer de seuil ni présenter l'indication comme un diagnostic.
- Les critères qui déterminent ces indications et leurs seuils cliniques éventuels restent provisoires jusqu'à leur validation par un médecin. La position du spotting dans le cycle s'appuie sur les dates/cycle estimés disponibles; l'ovulation calculée reste une estimation.
- Respecter l'exclusion du contenu du journal définie dans « Journal personnel ».

#### Suggestions Sport V1

- Organiser les suggestions sportives en cinq catégories :
  1. **Adaptation au cycle** — priorité 1.
  2. **Progression** — priorité 2.
  3. **Récupération**.
  4. **Régularité**.
  5. **Diversité** — à proposer uniquement lorsque la suggestion est soutenue par des études scientifiques crédibles.
- Pour toute suggestion fondée sur des données scientifiques, rendre la source consultable avec son titre, ses auteurs, son année et un lien; expliquer les résultats pertinents et les limites de la source.
- Distinguer clairement les éléments issus de preuves scientifiques des tendances personnelles observées dans les données de l'utilisatrice. Ne pas présenter de causalité qui n'est pas démontrée.
- Les suggestions sont dynamiques et ne sont affichées que lorsqu'elles sont pertinentes et suffisamment fondées. En afficher une seule à la fois; n'en afficher aucune si les données ou les preuves sont insuffisantes.

À CONFIRMER : définition du cycle et des phases utilisée pour les comparaisons; minimum de données nécessaires par phase pour comparer la fréquence et l'intensité des symptômes; calcul des répartitions et gestion des données manquantes; méthode de calcul/présentation de l'intensité moyenne à partir des intensités enregistrées; règles, périmètre et validation des tests des recommandations; méthode d'association des épisodes de spotting à un cycle et calcul de la moyenne; minimum de données pertinentes propre à chaque indicateur autre que les seuils produit des statistiques de symptômes, et méthode pour déterminer la disponibilité des statistiques; critères médicaux et seuils éventuels des indications « habituel », « à surveiller » et « avis médical », à valider par un médecin, ainsi que les références fiables retenues; présentation des données justificatives et du message lorsque les données sont insuffisantes; contenu et période de référence du résumé hebdomadaire; limites calendaires des filtres.

## Notifications — exigences V1

- Proposer quatre catégories : bilan quotidien, règles estimées, saisie sportive et insights personnalisés.
- Chaque catégorie peut être activée ou désactivée séparément.
- Une utilisatrice peut activer ou désactiver chaque catégorie indépendamment.
- Un interrupteur général permet de désactiver ou réactiver toutes les notifications. Le désactiver ne modifie pas les préférences enregistrées par catégorie; les rétablir à la réactivation.
- Artemis gère la planification et les horaires de ses notifications selon les règles de chaque catégorie; les notifications utilisent la langue sélectionnée dans l'application.
- Pour le bilan quotidien, envoyer au maximum un rappel par jour.
- Le contenu des notifications est explicite; aucun mode discret n'est proposé en V1.
- Ne pas fournir de boîte de notifications interne à l'application.
- Respecter les autorisations accordées ou refusées par l'utilisatrice ainsi que les permissions, réglages et limites de notification d'iOS et d'Android.

À CONFIRMER : règles et événements déclenchant chaque catégorie et horaires décidés par Artemis; textes exacts des notifications; comportement lorsque les permissions système sont refusées ou retirées; règles de fuseau horaire et de changement d'heure; comportement de l'interrupteur général en cas de refus ou révocation de la permission système.

## Accessibilité, erreurs et fiabilité des données

- Concevoir les parcours pour VoiceOver sur iOS et TalkBack sur Android.
- Assurer un contraste suffisant, prendre en charge le texte adaptable et prévoir des zones tactiles confortables.
- Les graphiques doivent rester compréhensibles sans dépendre uniquement des couleurs.
- Expliquer clairement les erreurs et permettre de réessayer l'action concernée.
- Conserver les saisies qui n'ont pas encore été envoyées.
- Ne jamais afficher une confirmation de sauvegarde ou de synchronisation si l'opération n'a pas abouti.
- Distinguer clairement les données réelles enregistrées des estimations affichées.

À CONFIRMER : seuils de contraste et dimensions minimales des zones tactiles; comportement et annonces accessibles des graphiques; conservation des brouillons non soumis dans l'interface courante; modalités de nouvelle tentative explicite après vérification de l'état serveur; états d'interface distinguant envoi, échec, résultat à vérifier et confirmation serveur. Aucun brouillon n'est mis en file d'attente ni rejoué hors ligne.

## Principes de présentation et de sécurité produit

- Employer une direction visuelle scientifique, douce et moderne, sans emojis.
- Présenter les observations et estimations comme telles; ne pas suggérer diagnostic, traitement, contraception ou prédiction garantie.
- Donner à l'utilisatrice le contrôle de ses données sensibles et limiter collecte et exposition au nécessaire.
- La nutrition en V1 reste éducative; aucune recommandation nutritionnelle personnalisée ou fonction médicale n'est spécifiée.
- Distinguer les contenus éducatifs des conseils médicaux personnalisés. Sources, revue éditoriale, avertissements et parcours de soins : **À CONFIRMER**.
- Marchés, accessibilité, critères d'inclusion et exigences réglementaires : **À CONFIRMER**.

## Points produit et techniques à confirmer

- Méthode et paramètres de calcul des phases et prédictions à partir de l'historique personnel, traitement d'un historique insuffisant ou irrégulier, et forme d'affichage de l'incertitude.
- Indicateurs statistiques, données saisies et règles de modification/suppression autres que celles définies pour les saignements.
- Détails techniques de lecture du cache hors ligne, de réconciliation d'une requête interrompue et de résolution des conflits entre modifications en ligne; les mutations hors ligne et leur mise en attente sont exclues.
- Représentation technique de la déclaration d'âge minimum et des tranches d'âge validées.
- Portée et contenu du tutoriel facultatif.
- Région Supabase, schéma de données, contrôle d'accès, rétention générale et mécanisme technique garantissant qu'une restauration ne rétablit pas les comptes supprimés. L'objectif de 30 jours de rétention des sauvegardes doit être vérifié avec Supabase.
- Détails d'implémentation du parcours de suppression sécurisée, notamment le suivi « en cours », les nouvelles tentatives et les conditions de vérification supplémentaire.
- Sources, périmètre et validation du contenu éducatif, notamment nutritionnel.
- Rôle à long terme du web, du backend FastAPI et de `training_tracker`.

Les cas d'usage grossesse, fertilité, pathologies, partage avec des tiers, intégrations de santé et monétisation, ainsi que les scénarios de notification non définis dans la section ci-dessus, sont **À CONFIRMER**. Ne pas les ajouter implicitement.
