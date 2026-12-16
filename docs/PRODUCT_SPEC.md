# Spécification produit Artemis

## Intention et périmètre

Artemis est une application mobile de suivi du cycle menstruel, du sport et du bien-être. Les exigences ci-dessous sont les décisions fournies par le propriétaire du projet; elles décrivent la cible produit et ne signifient pas que les fonctions sont déjà implémentées. Le prototype reste en développement.

- Ce document est la référence des comportements produit. [`ARCHITECTURE.md`](ARCHITECTURE.md) décrit le modèle logique et les frontières techniques; [`DECISIONS.md`](DECISIONS.md) consigne le statut des décisions, les choix techniques et les points encore ouverts; [`ROADMAP.md`](ROADMAP.md) ordonne les travaux; [`STATUS.md`](STATUS.md) décrit l'état observé du dépôt.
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
- Un profil unique est créé automatiquement à l'inscription. Le nom d'affichage est obligatoire et peut être modifié à tout moment; ses modifications sont synchronisées entre les appareils.
- Le profil `public.profiles` est associé univoquement au compte Auth : `profiles.id` est identique à `auth.users.id`. Il contient `display_name`, `age_band`, `language`, `units`, l'horodatage d'attestation de l'âge minimum et la version du texte d'attestation présenté.
- Le client peut modifier uniquement `display_name`, `age_band`, `language` et `units`. L'identifiant et les champs d'attestation sont contrôlés par le processus serveur d'inscription et ne sont pas modifiables par le client.
- Mot de passe d'au moins 10 caractères.
- Réinitialisation du mot de passe et session persistante.
- Déconnexion manuelle disponible en V1.
- Profil modifiable.
- Tutoriel facultatif.
- Langue et unité de distance (`km` ou `mi`) synchronisées au compte; aucun autre choix d'unité en V1. Le thème reste local à chaque appareil.
- Suppression sécurisée du compte.

Le fournisseur retenu pour l'approche cloud-first est Supabase. Les modalités techniques et de sécurité de son intégration ne sont pas détaillées par les exigences fournies.

### Accès et création du profil

- Une utilisatrice authentifiée peut lire et modifier uniquement son propre profil, et uniquement les quatre champs client autorisés ci-dessus. `anon`, les autres comptes et les administrateurs n'ont aucun accès aux profils.
- Le client ne peut ni créer ni supprimer directement un profil, modifier son identifiant ou modifier les champs d'attestation. La suppression du profil ne peut intervenir que dans le processus déjà défini de suppression complète du compte.
- Un mécanisme serveur de confiance crée automatiquement `public.profiles` lors de l'inscription Supabase Auth. La création du compte Auth et du profil est atomique : si le profil ne peut pas être créé, l'inscription échoue proprement et le compte Auth n'est pas laissé créé seul. Le client ne peut créer un profil pour un autre compte.
- RLS limite l'accès à la ligne du compte authentifié; les `GRANT` SQL par colonne limitent les mises à jour aux quatre champs autorisés. Aucun `UPDATE` global de table n'est accordé au client. Les accès non explicitement autorisés sont refusés par défaut.

### Suppression de compte

- La suppression est immédiate, sans possibilité d'annulation, après que l'utilisatrice a saisi exactement `SUPPRIMER MON COMPTE`. Le mot de passe n'est pas demandé systématiquement; une vérification supplémentaire est effectuée si nécessaire.
- Dès confirmation, déconnecter l'utilisatrice, effacer le cache local et bloquer tout accès au compte et à ses données.
- Révoquer les sessions actives du compte lors de la suppression.
- Le serveur supprime les données du compte et le compte Supabase Auth. Si une étape échoue, conserver l'état « en cours », maintenir l'accès bloqué et réessayer jusqu'à la suppression complète.
- Afficher la réussite et envoyer un courriel de confirmation uniquement après la suppression complète des données et du compte Auth.
- Les sauvegardes ont un objectif de rétention de 30 jours, à vérifier selon l'offre et la configuration Supabase retenues; leur purge immédiate n'est pas requise. Une restauration ne doit pas rétablir les comptes supprimés.
- Réduire les journaux techniques au minimum, exclure toute donnée personnelle ou de santé et limiter leur rétention à 30 jours maximum.
- Maintenir un registre externe minimal des suppressions de compte, indépendant de la base restaurable et sans données de santé ni contenu du Journal. La suppression automatique est réessayée de façon idempotente jusqu'à son achèvement; les détails du registre restent à définir.
- Au retrait du consentement à la recherche, supprimer les données individuelles de recherche identifiables. Un nouveau consentement ne restaure pas les données supprimées; les agrégats irréversiblement anonymisés déjà constitués ne sont pas retirés.
- À la suppression du compte, supprimer les données de recherche encore identifiables ou pseudonymisées; seuls les agrégats irréversiblement anonymisés peuvent être conservés.
- Bloquer immédiatement l'accès dès la confirmation de suppression et lancer la purge côté serveur en arrière-plan. L'identité du compte et son adresse courriel restent réservées jusqu'à la confirmation de la suppression complète. En cas d'échec, le compte demeure bloqué et réservé; les nouvelles tentatives continuent jusqu'à la réussite complète.

### Recherche collective

- Proposer à l'inscription un consentement facultatif et unique pour la recherche collective, après une page d'information accessible avant le choix et depuis les paramètres.
- Le consentement doit résulter d'une action positive claire. Toute case est décochée par défaut; une case précochée ne constitue pas un consentement explicite. Le refus ne doit pas être déduit du silence ou de la poursuite de l'inscription.
- Le périmètre autorisé comprend les données de cycle, règles, spotting, symptômes, bilans quotidiens, phases, estimations, entraînements, sports et statistiques dérivées. Le contenu du Journal est toujours exclu.
- Rendre les données irréversiblement anonymes avant toute analyse collective; aucune donnée identifiable ou pseudonymisée ne peut servir à cette analyse.
- Au retrait du consentement, arrêter toute nouvelle collecte et supprimer les données individuelles de recherche identifiables. Les données déjà intégrées à des agrégats irréversiblement anonymisés ne sont pas retirées; un nouveau consentement ne restaure pas les données supprimées.
- **À CONFIRMER avant toute collecte :** base juridique applicable par marché, contenu et version de l'information, validité d'un consentement unique au regard du périmètre exact des finalités, et exigences propres aux personnes mineures. Si les finalités constituent des traitements distincts, la conformité du consentement unique doit être réévaluée.

La gestion des appareils connectés et l'authentification à deux facteurs (2FA) sont hors V1 et prévues en V2.

À CONFIRMER : options de thème au-delà de celles déjà visibles dans le prototype; détails de la persistance et du renouvellement de session; critères déclenchant une vérification supplémentaire; exigences de récupération si l'adresse courriel n'est pas confirmée; mécanisme serveur de révocation des sessions à la suppression.

### Conservation, cache local et export

- Les comptes inactifs et leurs données sont conservés indéfiniment; l'inactivité seule ne déclenche pas une suppression.
- Le cache local conserve les préférences de l'application. Les catalogues partagés sont actualisés régulièrement. La bibliothèque est accessible uniquement en ligne et aucun de son contenu n'est stocké hors connexion.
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
| Journal / bien-être | Bilan quotidien progressif (un par jour) et entrées de journal libre (plusieurs par jour) | Un prototype local du bilan quotidien existe; il ne persiste pas les données. Le Journal reste un placeholder. |
| Statistiques | Courbes, répartitions, comparaisons, filtres, recommandations individuelles et résumé hebdomadaire selon les exigences V1 ci-dessous | Écran placeholder; indicateurs et calculs non implémentés. |
| Nutrition | Éducation nutritionnelle uniquement en V1 | Aucun parcours/contenu nutritionnel Artemis identifié dans le dépôt. |
| Ressources | Bibliothèque éducative hébergée dans Supabase, modifiable sans mise à jour de l'application; articles en français ou anglais avec langue indiquée | Explore contient actuellement du contenu de démonstration du template Expo; ce n'est pas encore une bibliothèque éducative Artemis. |
| Apparence | Thème personnalisable | Mobile implémente clair/sombre/système et persiste la préférence avec AsyncStorage; le choix de thème cible reste à confirmer. |
| Langue et unités | Langue et unité de distance `km`/`mi` synchronisées; aucune autre unité en V1 | À implémenter; thème conservé localement sur chaque appareil. |
| Compte | Inscription, confirmation, réinitialisation, session persistante, profil et suppression selon les exigences ci-dessus | Aucun parcours de compte observé dans le mobile/backend. |
| Notifications | Quatre catégories configurables selon les exigences V1 ci-dessous | Aucun système de notification produit observé dans les écrans examinés. |
| État API | Pas une fonction produit utilisateur confirmée | Le prototype web affiche l'état de `GET /health`; le backend ne fournit actuellement que cet endpoint. |

## Bibliothèque éducative — exigences V1

- Bibliothèque commune, sans contenu personnel, accessible en lecture à tous les comptes authentifiés. `anon` n'y a pas accès. Tous les articles ont la même accessibilité : aucune restriction selon l'âge ou le niveau d'accès.
- Le contenu se limite aux articles éducatifs sur la nutrition, le cycle menstruel et le bien-être. Les articles sont classés par catégories et peuvent appartenir à plusieurs catégories.
- Un article unique peut avoir une ou deux versions linguistiques liées (français et anglais). Les versions sont indépendantes et aucune traduction n'est obligatoire. La langue du profil est prioritaire à l'affichage, mais les autres langues restent accessibles. Les filtres permettent français, anglais ou toutes les langues.
- La recherche porte sur le titre et le contenu. Les articles sont affichés intégralement dans Artemis avec défilement; les dates de publication ou de mise à jour ne sont pas affichées.
- Le contenu est structuré en blocs de titres, paragraphes, images, liens et listes. Aucun résumé séparé n'est obligatoire.
- Chaque article comporte obligatoirement des références scientifiques avec titre, auteurs, revue et DOI ou lien lorsque disponibles; les autres métadonnées sont facultatives. Le contenu peut inclure du texte, des images, des illustrations et des liens externes; les vidéos sont exclues. Les images sont téléversées et hébergées par Artemis.
- Les liens externes s'ouvrent dans un navigateur intégré à Artemis, avec recours au navigateur externe si le lien est incompatible.
- Le partage utilise la fonction native de partage du téléphone et un lien profond qui ouvre directement l'article dans Artemis. Si la personne n'est pas authentifiée, elle doit s'authentifier ou s'inscrire avant d'accéder au contenu; aucun article n'est publiquement accessible.
- Aucun signalement d'article par les utilisatrices n'est prévu.
- L'accès est en ligne uniquement; aucun stockage du contenu de la bibliothèque hors connexion n'est permis.
- Les favoris d'articles sont exclus de la V1 et envisagés en V2.
- Aucun historique de versions du contenu n'est conservé.
- Après l'enregistrement réussi et confirmé par le serveur d'un administrateur autorisé, l'article est immédiatement disponible; aucune étape distincte de publication ou aucun brouillon n'existe.
- Les modifications sont réservées aux administrateurs vérifiés via `admin_users` et passent exclusivement par des fonctions serveur contrôlées. Toute fonction vérifie l'identité et l'autorisation et applique le moindre privilège; aucun secret privilégié n'est présent dans le client mobile. Les opérations sont journalisées au minimum (administrateur, article, opération, date/heure, éventuellement champs modifiés), sans donnée de santé ni contenu du Journal personnel. La consultation des audits est réservée aux administrateurs actifs via une opération serveur, sans accès direct à leur stockage; chaque trace est purgée automatiquement 30 jours après sa création.
- La désactivation rend l'article immédiatement inaccessible à tous, y compris dans les historiques et consultations antérieures. Pendant les 30 jours suivant la désactivation, les administrateurs autorisés peuvent consulter son contenu et le réactiver. À J+30, l'article, ses médias et les références techniques devenues inutiles sont supprimés physiquement et définitivement automatiquement, sauf réactivation. Les traces d'audit ne sont pas supprimées en cascade avec l'article et suivent leur propre rétention de 30 jours par trace; l'événement de purge est donc conservé 30 jours après la purge.

À CONFIRMER : schéma physique des articles, versions linguistiques liées, blocs, catégories et références; politique d'accès au stockage des images hébergées par Artemis; runtime et privilèges précis des fonctions administratives; stockage et protection technique des traces d'audit; mécanisme technique de purge automatique à J+30; format/domaine des liens profonds et reprise après authentification; implémentation de la recherche et du navigateur intégré avec fallback; modalités de revue éditoriale sans état brouillon et avertissements éventuels.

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
- Il n'existe aucun état « section symptômes terminée ». Ajouter un symptôme l'enregistre immédiatement et décoche « Aucun symptôme ». Cocher « Aucun symptôme » lorsqu'il existe des entrées demande confirmation avant leur suppression. Supprimer le dernier symptôme sans cocher « Aucun symptôme » laisse l'état inconnu.
- Représenter « Aucun symptôme » par une déclaration explicite, distincte de l'absence de données : au moins une entrée de symptôme signifie « renseigné avec symptômes »; aucune entrée avec la déclaration explicite signifie « renseigné sans symptôme »; aucune entrée sans déclaration signifie « inconnu ».
- Les bilans quotidiens utilisent une date calendaire locale immuable qui ne change pas lors d'un voyage; les calculs du cycle utilisent cette date métier, et non un horodatage UTC.
- Une nouvelle saisie propose la date locale actuelle du téléphone par défaut. Les créations et corrections rétroactives sont autorisées sans limite de profondeur; la date d'un bilan déjà créé ne peut pas être modifiée.
- Chaque création ou modification transmet au serveur l'identifiant IANA du fuseau courant. Le serveur valide cet identifiant, calcule la date locale courante dans ce fuseau et rejette explicitement toute mutation portant une date supérieure. Un fuseau invalide entraîne également le rejet; aucune valeur de remplacement n'est utilisée.
- Les timestamps techniques de création, de dernière modification et de synchronisation sont stockés en UTC. Après modification ou effacement individuel d'une réponse, conserver le timestamp de dernière modification, mais ne pas garder les anciennes valeurs effacées dans un historique de versions.
- Sommeil : enregistrer la durée uniquement.
- Humeur : proposer cinq niveaux.
- Stress et énergie : proposer trois niveaux chacun.
- Les symptômes proviennent d'un catalogue Artemis partagé, organisé en catégories à codes stables. Chaque symptôme appartient à une seule catégorie. Les catégories ont un libellé français obligatoire et un libellé anglais facultatif; un symptôme doit avoir au moins une traduction française ou anglaise pour être activé. Si la langue choisie manque, afficher l'autre traduction disponible.
- La lecture des éléments actifs du catalogue est réservée aux utilisatrices authentifiées; `anon` n'y a aucun accès. Les utilisatrices ordinaires ont un accès en lecture seule. La gestion est réservée aux administrateurs autorisés et passe par des opérations serveur contrôlées : création, modification des noms et descriptions en français et en anglais, désactivation et réactivation.
- Une catégorie désactivée rend ses symptômes indisponibles pour les nouvelles saisies; les symptômes désactivés ne sont pas proposés dans les nouvelles saisies. Les entrées historiques restent consultables. Un changement de libellé conserve l'identifiant et actualise l'affichage historique; un changement de signification crée un nouvel identifiant et désactive l'ancien. Aucun élément du catalogue partagé n'est supprimé physiquement en V1.
- Le catalogue distingue « Changements d'appétit », « Envies alimentaires » et « Perte d'appétit » comme trois symptômes distincts.
- Chaque symptôme enregistré doit avoir une intensité : légère, modérée ou forte.
- Les symptômes liés au sport et à la récupération appartiennent au même catalogue.
- Les symptômes favoris sont personnalisables. Retirer un symptôme des favoris ne supprime pas son historique.
- Les favoris sont privés à chaque utilisatrice. Désactiver un symptôme masque le favori de la liste active sans le supprimer; le réactiver restaure son apparition.
- Toute opération de création, modification ou suppression des entrées de symptômes et de la déclaration « Aucun symptôme » est atomique côté serveur et empêche les deux états d'exister simultanément. L'ajout requiert un symptôme et une catégorie actifs. Les règles RLS s'appliquent en plus des opérations transactionnelles.
- Toute donnée non renseignée reste inconnue; ne pas lui attribuer de valeur ni l'interpréter comme une absence. Pour les règles, l'absence d'une entrée « Règles » signifie qu'aucun flux menstruel n'a été déclaré ce jour-là, même sans bilan quotidien; cela ne permet pas de conclure à une absence physiologique de tout saignement, et un spotting peut être enregistré séparément (voir « Suivi du cycle »). Les autres champs sans bilan restent inconnus.

À CONFIRMER : libellés et ordre des niveaux d'humeur, de stress et d'énergie; contenu initial du catalogue de symptômes; champs, unités et fuseaux réellement fournis pour les événements sportifs importés. Le sommeil est stocké en minutes entières; les dates locales immuables des bilans, leur validation serveur par fuseau IANA et la représentation fonctionnelle de « Aucun symptôme » sont décidées.

## Journal personnel — exigences V1

- Plusieurs entrées de journal peuvent être créées par jour.
- Chaque entrée est uniquement du texte libre, sans titre, catégorie, mise en forme ni pièce jointe en V1.
- La création commence par « Nouvelle entrée » et n'est enregistrée qu'après « Enregistrer ». Le texte est limité à 10 000 caractères; afficher un compteur et avertir avant la limite.
- La date locale du jour est proposée par défaut; l'utilisatrice peut choisir une date passée. Texte et date restent modifiables.
- La suppression est définitive après confirmation; il n'existe ni corbeille ni restauration d'entrée en V1.
- Afficher les entrées de la plus récente à la plus ancienne, regroupées par date, avec leur heure de création. La recherche par mots porte uniquement sur les entrées déjà chargées.
- Charger les entrées à l'ouverture du Journal et les conserver temporairement en mémoire pendant la consultation. Ne pas créer de copie persistante supplémentaire sur l'appareil.
- Chaque entrée appartient exclusivement à l'utilisatrice qui l'a créée; une utilisatrice ne peut consulter ou modifier les entrées d'une autre.
- Le texte libre du journal est entièrement exclu des statistiques, recommandations, résumés, calculs du cycle et autres données dérivées. Seules les données structurées prévues à cet effet peuvent alimenter ces traitements.
- Aucune analyse par IA du journal en V1.
- Le verrouillage biométrique est reporté en V2.

### Évolution envisagée pour V2

Prévoir une architecture qui pourra accueillir éventuellement des photos et des catégories en V2. Ces fonctions ne font pas partie du périmètre V1.

À CONFIRMER : définition technique du décompte des 10 000 caractères pour Unicode; acceptation d'un texte vide ou composé d'espaces; autorisation ou refus des dates futures; taille des pages et comportement de recherche tant que tout l'historique n'est pas chargé; heure affichée après un changement de fuseau; articulation de la suppression d'une entrée avec la rétention normale des sauvegardes. Ces points ne changent pas la suppression définitive dans l'application. Les caractéristiques et limites des photos et catégories restent hors V1.

## Activités sportives — exigences V1

### Saisie et champs

- Les activités peuvent être saisies manuellement ou importées automatiquement depuis Apple Health sur iOS et Health Connect sur Android, après autorisation de l'utilisatrice. Importer toutes les activités compatibles accessibles à la source autorisée.
- Le type d'activité, son instant de début et sa durée sont obligatoires. L'instant est stocké comme un `timestamptz` UTC et affiché en heure locale; une activité datée dans le futur est refusée côté serveur.
- Chaque entraînement référence exactement un sport du catalogue commun ou un sport personnel de l'utilisatrice; la saisie ponctuelle d'un nom de sport libre est exclue. La variante de pratique reste un texte libre facultatif propre à l'entraînement.
- La durée est un nombre entier de secondes strictement positif. La distance est facultative : elle est `NULL` si absente ou inconnue et strictement positive si renseignée, en mètres entiers. La saisie manuelle convertit l'unité choisie en mètres avant stockage; un import arrondit au mètre le plus proche. Aucune limite maximale métier arbitraire n'est fixée.
- La distance n'est proposée ni acceptée que pour les sports auxquels elle est pertinente. Cette pertinence est définie par sport commun; un sport personnel hérite de celle de sa catégorie commune, sans configuration individuelle.
- L'intensité est facultative et comporte cinq niveaux, dans cet ordre : Très légère, Légère, Modérée, Intense et Très intense.
- La fréquence cardiaque, les calories et les notes ne sont pas incluses en V1.
- Le titre est généré à partir du sport, de l'intensité et de la distance; l'utilisatrice peut le modifier.
- Aucun plan d'entraînement n'est inclus en V1.

### Catalogue commun et personnel des sports

- Le catalogue commun est administré par Artemis. Les catégories sont prédéfinies, traduites en français et éventuellement en anglais; chaque sport appartient à exactement une catégorie. Français obligatoire pour activer une catégorie ou un sport; l'anglais est facultatif. En l'absence de la traduction choisie, afficher l'autre traduction.
- La lecture des éléments actifs du catalogue est réservée aux utilisatrices authentifiées; `anon` n'y a aucun accès. Les utilisatrices ordinaires ont un accès en lecture seule. Seuls les administrateurs autorisés peuvent créer ou modifier les noms et descriptions en français et en anglais, ainsi qu'activer, désactiver ou réactiver catégories, sports communs et synonymes validés; ces opérations passent par des fonctions serveur contrôlées.
- Les identifiants des sports communs sont des UUID stables. Un renommage conserve l'identifiant et actualise le nom affiché dans les entraînements historiques. Un changement majeur de nature crée un nouvel identifiant et désactive l'ancien. La désactivation conserve les entraînements et statistiques historiques.
- Aucun élément d'un catalogue partagé n'est supprimé physiquement en V1; le délai de récupération de 30 jours des sports personnels ne s'applique pas aux catalogues partagés.
- Un sport commun est proposé à un nouvel entraînement uniquement si le sport et sa catégorie sont actifs. Désactiver une catégorie rend indisponibles ses sports communs seulement; les sports personnels qui utilisent cette catégorie restent disponibles. Réactiver une catégorie ne réactive pas les sports communs désactivés individuellement.
- Les sports communs sont regroupés par catégorie et triés alphabétiquement. Les sports personnels apparaissent dans une section distincte et sont également triés alphabétiquement. La recherche est par sous-chaîne, insensible à la casse et aux accents; elle couvre les traductions communes française et anglaise, les synonymes validés et le nom des sports personnels. Les sports similaires peuvent rester distincts; aucune correspondance approximative ni IA n'est utilisée. Les favoris sont reportés en V2.
- Chaque sport personnel possède son propre UUID et appartient exclusivement à son utilisatrice. Elle le nomme et choisit une catégorie parmi les catégories communes; elle peut ensuite modifier son nom et sa catégorie. Ce catalogue est synchronisé avec son compte et n'est jamais partagé avec d'autres utilisatrices.
- Le catalogue personnel contient au maximum trois sports actifs. Les entrées temporairement supprimées et les sports du catalogue commun Artemis ne comptent pas dans cette limite.
- Les trois emplacements actifs sont fixes (1, 2 et 3) et l'unicité de l'emplacement par utilisatrice est garantie en base de données. Le serveur applique également la limite, y compris lors de créations simultanées depuis plusieurs appareils.
- Les noms personnels sont uniques par utilisatrice. La comparaison normalise Unicode, les espaces, la casse et les accents, et vérifie les traductions et synonymes du catalogue commun. Cette vérification est effectuée côté serveur; un renommage commun ou personnel ne doit pas créer de collision. Les doublons sont évalués par égalité exacte après normalisation; aucun fuzzy matching ni IA en V1. Les sports réellement distincts restent autorisés.
- Un nom supprimé reste réservé pendant les 30 jours de récupération. Après la purge définitive, il redevient disponible.
- La désactivation personnelle est réversible, libère l'emplacement et conserve les entraînements historiques. Elle est distincte de la suppression temporaire.
- La suppression temporaire libère l'emplacement et permet la récupération pendant 30 jours; le nom reste réservé durant cette période. La récupération est refusée si les trois emplacements sont occupés; aucun autre sport n'est automatiquement désactivé.
- Après 30 jours, purger la ligne du catalogue personnel. Si des entraînements la référencent, conserver une identité minimale (tombstone) afin de préserver la relation; un snapshot du nom est créé avant la purge et reste affiché dans l'historique. Tant que le sport référencé existe, l'historique utilise son nom courant sans duplication inutile. Si aucun entraînement ne le référence, son identité peut aussi être supprimée.
- Tant que l'identité du sport existe, les entraînements affichent son nom courant par référence; un renommage actualise donc immédiatement l'historique sans snapshot redondant. Si un snapshot est déjà matérialisé, le mettre à jour atomiquement avec le renommage. Juste avant une purge référencée, figer le nom affiché le plus récent dans le snapshot et le conserver avec le tombstone.

### Historique et gestion

- L'historique est consultable en vues calendrier et liste, avec des filtres.
- Chaque activité peut être consultée et ses champs métier peuvent être modifiés. Pour une activité importée, sa source et ses identifiants d'origine ne sont pas modifiables.
- La suppression d'un entraînement demande confirmation; une suppression confirmée n'est pas restaurable en V1.
- La source de chaque activité est identifiable.
- Après modification d'une activité importée, afficher la mention « Modifié ».
- Modifier ou supprimer une activité importée dans Artemis ne modifie jamais l'activité dans sa source d'origine.
- Après suppression d'un entraînement importé dans Artemis, ne pas réimporter automatiquement cette activité. La suppression, le tombstone anti-réimport et la protection contre un import concurrent sont atomiques.
- Dans le catalogue commun Artemis, un renommage conserve le même identifiant; un changement majeur de nature crée une nouvelle entrée avec un nouvel identifiant. Désactiver une entrée conserve l'historique des activités qui la référencent.

### Import et synchronisation

- Synchroniser automatiquement les activités compatibles et éviter les doublons entre synchronisations.
- Les champs métier d'un entraînement restent modifiables dans Artemis, mais son identité de source et ses identifiants d'origine restent protégés.
- Si la source modifie une activité jamais modifiée localement, actualiser les champs concernés depuis la source. Si l'entraînement a déjà été modifié localement, préserver les valeurs Artemis et présenter les différences comme un conflit. La disparition d'une activité de la source ne supprime jamais l'entraînement Artemis.
- Les données et permissions de la source restent sous le contrôle de la source et de l'utilisatrice; Artemis ne pousse aucune modification ni suppression vers Apple Health ou Health Connect.
- Dédupliquer par identifiant source stable lorsqu'il est disponible. L'empreinte de secours et ses propriétés ne seront définies qu'après examen des données réellement fournies par HealthKit et Health Connect; ne pas inventer de champs ni d'unicité. En cas de correspondance incertaine, ne jamais fusionner ni supprimer automatiquement.
- Sur Health Connect, utiliser l'historique accessible par défaut sans demander de permission historique supplémentaire; indiquer clairement à l'utilisatrice la période réellement importable.
- Conserver jusqu'à la suppression du compte les tombstones et marqueurs durables nécessaires à la prévention des réimports, des essais supplémentaires et des rappels en double.
- Le suivi GPS avancé n'est pas inclus en V1; il est prévu en V2.
- Une variante de pratique peut être saisie en texte libre, facultativement et séparément pour chaque entraînement; il n'existe pas de catalogue global de variantes.
- Les noms de sports communs/personnels ne sont pas saisis librement dans un entraînement. Les favoris et l'épinglage sont reportés en V2.

### Rappel de saisie sportive

- N'envoyer un rappel que si deux tentatives automatiques distinctes d'import ont échoué définitivement pour une activité admissible. Les problèmes de réseau, de permission, de synchronisation incomplète ou de résultat incertain ne constituent pas un échec définitif.
- Attendre deux heures après la fin de l'entraînement; regrouper dans une fenêtre fixe de 15 minutes les rappels associés aux activités admissibles.
- Envoyer au plus un rappel par activité. Après le deuxième échec définitif, ne lancer aucune troisième tentative automatique. L'utilisatrice peut saisir l'activité manuellement.
- Éviter les doublons entre appareils et ne pas répéter le rappel après un import réussi.
- Pour l'envoi externe, effectuer une seule tentative et enregistrer le marqueur durable anti-doublon avant de déclencher l'envoi. Si le résultat est incertain après une interruption, ne pas réessayer; le rappel peut donc être perdu plutôt que répété.
- Conserver les détails des tentatives d'import pendant 7 jours après leur résolution. Les marqueurs empêchant les essais supplémentaires et les rappels en double, ainsi que les tombstones d'import, sont conservés jusqu'à la suppression du compte.

À CONFIRMER : contenu initial du catalogue commun et valeurs initiales de pertinence de distance; critère opérationnel d'un changement majeur de nature d'un sport; détails techniques de normalisation, recherche et prévention transactionnelle des collisions; contenu exact du titre lorsque des champs facultatifs manquent; champs et mappage réellement disponibles depuis les fournisseurs, fréquence/déclencheurs compatibles avec leurs plateformes et éventuelle ambiguïté de correspondance. Les critères d'admissibilité d'une activité au rappel et le comportement d'un rappel déjà planifié si l'activité est ajoutée ou supprimée avant son envoi restent à définir. Les propriétés de l'empreinte de secours seront étudiées à partir des données fournisseur, sans hypothèse préalable. Le point d'ancrage technique de la fenêtre fixe de 15 minutes et le détail du traitement des tentatives restent à définir à l'implémentation; ils ne changent pas les limites d'envoi ci-dessus.

## Suivi du cycle — exigences V1

### Saisie des saignements

- L'utilisatrice peut ajouter, modifier et corriger ses bilans quotidiens, y compris pour des dates historiques; les bilans quotidiens sont la source de vérité des données de saignement.
- Le cycle commence au premier jour de véritable flux menstruel enregistré comme « Règles », jamais au spotting qui le précède.
- Une seule ligne de bilan quotidien existe par utilisatrice et date locale. La date métier est immuable après création; l'absence d'une déclaration signifie seulement qu'aucune déclaration n'a été enregistrée, et non qu'une absence physiologique est établie.
- Les règles et le spotting peuvent être déclarés le même jour. L'intensité des règles est facultative, de 1 à 3, et n'est admise que si les règles sont déclarées.
- Toute création ou modification transmet le fuseau IANA courant; le serveur calcule le jour local et refuse toute date postérieure à ce jour ou tout fuseau invalide sans valeur de remplacement. Les corrections rétroactives restent permises.
- Avant d'appliquer une correction dont l'impact peut modifier les périodes, les limites d'un cycle ou les phases, demander confirmation et expliquer les conséquences possibles. Une correction sans impact sur ces calculs ne demande pas de confirmation.
- Les modifications sources validées déclenchent immédiatement le recalcul des périodes, épisodes, cycles, phases, prévisions et statistiques affectés, y compris ceux de cycles terminés. Les anciennes prévisions sont remplacées; aucun historique visible des prévisions n'est conservé.

### Périodes, épisodes de saignement et cycles

- Une période peut rester ouverte pendant l'intervalle de regroupement sans nouvelles règles déclarées. Les jours de règles appartiennent à une même période tant que deux jours successifs avec règles sont séparés d'au plus 7 jours calendaires. Ainsi, le 1er puis le 8 décembre restent dans la même période; le 9 décembre commence une nouvelle période. Le spotting ne réinitialise pas ce délai. L'intervalle sans règles ainsi regroupé reçoit un indicateur discret dans le calendrier.
- Une période commence au premier jour de véritable flux et se termine au dernier jour de véritable flux. Le spotting ne démarre pas le cycle, ne compte pas comme jour de règles et ne prolonge pas la période.
- Les déclarations de saignement de jours calendaires directement consécutifs forment un épisode; un jour sans déclaration de saignement sépare deux épisodes. Le spotting directement adjacent aux règles appartient au même épisode, sans étendre la période.
- L'association du spotting à un cycle s'effectue au niveau de l'épisode. Un épisode précédant les premières règles enregistrées reste non associé, sauf s'il est directement adjacent aux premières règles d'un nouveau cycle; cette règle vaut aussi pour le premier cycle. Un épisode entre deux périodes est associé chronologiquement au cycle correspondant. L'association au cycle encore en cours est provisoire et recalculée lorsque ses limites deviennent connues.
- Un cycle commence au premier jour de véritable flux de sa période et se termine la veille du premier jour de véritable flux de la période suivante. Le cycle en cours n'a pas de date de fin réelle jusqu'à la déclaration des règles suivantes; une prévision ne le ferme jamais et ne transforme jamais une date estimée en date réelle.
- La moyenne personnelle de durée des cycles exige au moins deux cycles terminés; le cycle en cours en est exclu.

### Phases et estimations

- Le cycle comprend quatre phases : menstruelle, folliculaire, ovulatoire et lutéale.
- La phase menstruelle peut être identifiée à partir des règles réellement déclarées. Aucune prévision personnalisée de phase future ou de règles n'est produite avant deux cycles terminés; aucune hypothèse universelle de 28 jours n'est utilisée.
- La fenêtre ovulatoire, le jour estimé d'ovulation et la fenêtre fertile sont des notions distinctes. Les estimations sont présentées comme incertaines au moyen de plages de dates et de texte explicatif, sans score chiffré.
- En cas de forte variabilité, les plages sont élargies et l'incertitude davantage explicitée; les prévisions personnalisées sont suspendues si les données ne permettent pas une estimation raisonnable.
- La fenêtre fertile n'est jamais présentée comme une contraception. Le spotting n'est pas une preuve d'ovulation et toute estimation d'ovulation reste incertaine.
- La saisie d'une ovulation confirmée n'est pas incluse en V1.

Les algorithmes, seuils et paramètres médicaux des phases, de l'ovulation, de la fenêtre fertile, de la variabilité et des recommandations ne sont pas validés. Ils nécessitent des sources scientifiques et, lorsque pertinent, une validation médicale; ne pas inventer de seuil ou afficher une sortie qui en dépend avant cette validation.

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
- Ajouter des graphiques d'évolution consultables sur tout l'historique : les données liées au cycle et les symptômes évoluent par cycle; le numéro du cycle est en abscisse et la mesure en ordonnée pour les graphiques longitudinaux cycliques. Le sport et le bien-être évoluent par semaine ou par mois, et par cycle lorsque cela est pertinent. Prévoir un graphique distinct pour chaque indicateur.
- Utiliser des courbes pour les évolutions temporelles et des histogrammes pour les quantités. Harmoniser les couleurs des graphiques avec celles des phases du cycle.
- Les graphiques sont interactifs : toucher un point ou une période affiche les détails disponibles pour les données correspondantes. Ne jamais convertir une donnée manquante en zéro; préserver les lacunes et expliquer lorsque les données sont insuffisantes pour afficher une évolution.
- Rendre les graphiques accessibles avec leurs valeurs, légendes et libellés; l'information ne doit jamais dépendre uniquement des couleurs. Garder l'interface épurée, espacer les graphiques et les présenter dans une page à défilement vertical.
- Après chaque sauvegarde, les statistiques et indicateurs concernés reflètent les dernières données enregistrées; un résultat périmé ne doit jamais être présenté comme actualisé. Une donnée manquante ne devient jamais zéro.
- Permettre les comparaisons entre phases du cycle et entre cycles.
- Proposer dans chacune des cinq sections les filtres temporels suivants : 1 mois, 3 mois, 6 mois, 12 mois et tout l'historique. La période sélectionnée par défaut est 3 mois.
- Présenter un résumé hebdomadaire dans l'application.
- Pour les statistiques cycliques (cycle, spotting et comparaisons par phase), afficher une observation disponible à partir de 2 cycles documentés avec un avertissement sur le faible nombre de cycles; avec moins de 2 cycles, ne pas afficher de moyenne cyclique personnalisée. La moyenne de durée des cycles exige toutefois deux cycles terminés; le cycle en cours en est exclu. Le cycle en cours peut contribuer aux autres statistiques qui ne nécessitent pas un cycle terminé. Pour les statistiques non cycliques de bien-être et de sport, utiliser les périodes pertinentes définies pour l'indicateur (semaine ou mois) sans imposer un minimum de cycles.
- Distinguer une observation préliminaire d'une tendance récurrente : une observation comparable dans 2 cycles peut être présentée comme préliminaire; parler de tendance récurrente exige qu'elle soit observée dans au moins 3 cycles. Pour les indicateurs non cycliques, appliquer le même principe sur des périodes comparables : semaines pour les indicateurs hebdomadaires et mois pour les indicateurs mensuels (2 périodes pour une observation préliminaire, 3 pour une tendance récurrente). Ces seuils sont des règles de présentation produit; ils ne remplacent pas le minimum de données pertinentes propre à chaque indicateur.
- Chaque indicateur doit également satisfaire son propre minimum de données pertinentes. Deux cycles documentés ne garantissent donc pas à eux seuls qu'une statistique soit suffisamment étayée. Lorsqu'une statistique n'est pas disponible faute de données suffisantes, l'expliquer clairement à l'utilisatrice.
- Pour les statistiques de symptômes, compter une journée dès qu'au moins un symptôme y est enregistré, même si d'autres symptômes possibles n'ont pas été renseignés, ou si une déclaration explicite « Aucun symptôme » y est enregistrée. Les jours sans entrée et sans déclaration restent inconnus et ne comptent pas; il n'existe aucun état de bilan ou de section symptômes « terminé ». De 0 à 4 jours renseignés, ne montrer aucune statistique personnalisée de symptômes; de 5 à 30 jours inclus, afficher les statistiques avec un avertissement de données limitées; à partir de 31 jours, ne plus signaler une insuffisance sur ce seul critère. Ces seuils mesurent la quantité de données, sans garantir une fiabilité médicale ou statistique; les comparaisons par phase restent soumises aux seuils de cycles et de suffisance propres à l'indicateur.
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

À CONFIRMER : algorithmes et paramètres scientifiques des phases et leur attribution aux dates; minimum de données nécessaires par phase pour comparer la fréquence et l'intensité des symptômes; calcul des répartitions et gestion des données manquantes; méthode de calcul/présentation de l'intensité moyenne à partir des intensités enregistrées; règles, périmètre et validation des tests des recommandations; minimum de données pertinentes propre à chaque indicateur autre que les seuils produit des statistiques de symptômes, et méthode pour déterminer la disponibilité des statistiques; critères médicaux et seuils éventuels des indications « habituel », « à surveiller » et « avis médical », à valider par un médecin, ainsi que les références fiables retenues; présentation des données justificatives et du message lorsque les données sont insuffisantes; contenu et période de référence du résumé hebdomadaire; limites calendaires des filtres.

## Notifications — exigences V1

- Proposer quatre catégories : bilan quotidien, règles estimées, saisie sportive et insights personnalisés.
- L'interrupteur général et les quatre catégories sont activés par défaut. Expliquer les notifications après l'onboarding, puis demander l'autorisation système. Le réglage produit ne remplace jamais l'autorisation d'iOS ou Android.
- Chaque catégorie se règle indépendamment. L'interrupteur général désactive ou réactive l'envoi sans modifier les réglages par catégorie; la réactivation restaure ces réglages.
- Les préférences sont synchronisées entre appareils. La préférence générale n'est créée qu'à sa première modification; une préférence par catégorie n'est créée que lorsque cette catégorie est modifiée. À défaut de ligne, appliquer la valeur activée par défaut. L'autorisation OS demeure propre à l'appareil.
- Utiliser la langue de l'application et le fuseau local. Les notifications ne sont envoyées que si l'interrupteur général, la catégorie et la permission système le permettent.
- **Bilan quotidien :** proposer 20 h par défaut, heure configurable, au plus un rappel par jour, uniquement si aucune donnée du bilan correspondant n'a été renseignée ou modifiée. Une réponse partielle ou négative explicite compte comme renseignée; ouvrir le bilan sans le modifier ne compte pas.
- Le système doit distinguer une modification réelle des réponses d'une simple ouverture, y compris si les réponses sont ensuite effacées; il n'existe pas d'état « terminé » du bilan.
- **Règles estimées :** permettre jusqu'à trois rappels indépendants configurables de J-1 à J-10 avant la date estimée; défaut : un rappel à J-3, à 10 h locale.
- **Insights :** envoyer seulement un insight pertinent si les données sont suffisantes, au maximum un par jour.
- **Saisie sportive :** appliquer les règles et exclusions du « Rappel de saisie sportive » ci-dessus.
- Le contenu des notifications est explicite; aucun mode discret n'est proposé en V1.
- Ne pas fournir de boîte de notifications interne à l'application.
- Respecter les autorisations accordées ou refusées par l'utilisatrice ainsi que les permissions, réglages et limites de notification d'iOS et d'Android.

À CONFIRMER : possibilité de désactiver tous les rappels de règles estimées en réglant leur nombre à zéro; textes exacts des notifications; comportement d'interface lorsque les permissions système sont refusées ou retirées; traitement des changements de fuseau et d'heure d'été/hiver; ancrage de la fenêtre sportive de regroupement. Aucune notification ne contourne une permission système refusée ou révoquée.

## Accessibilité, erreurs et fiabilité des données

- Concevoir les parcours pour VoiceOver sur iOS et TalkBack sur Android.
- Assurer un contraste suffisant, prendre en charge le texte adaptable et prévoir des zones tactiles confortables.
- Les graphiques doivent rester compréhensibles sans dépendre uniquement des couleurs.
- Expliquer clairement les erreurs et permettre de réessayer l'action concernée.
- Pour éviter leur perte, les saisies non envoyées peuvent être conservées temporairement en mémoire dans l'interface. Elles ne sont jamais persistées localement de façon durable, mises en file d'attente hors ligne ni synchronisées ultérieurement.
- Ne jamais afficher une confirmation de sauvegarde ou de synchronisation si l'opération n'a pas abouti.
- Distinguer clairement les données réelles enregistrées des estimations affichées.

À CONFIRMER : seuils de contraste et dimensions minimales des zones tactiles; comportement et annonces accessibles des graphiques; méthode technique pour vérifier l'état serveur après une interruption avant de proposer une nouvelle tentative; états d'interface distinguant envoi, échec, résultat à vérifier et confirmation serveur. Aucun brouillon n'est persisté localement durablement, mis en file d'attente ni rejoué hors ligne. Après l'envoi d'une requête interrompue sans réponse certaine, ne pas confirmer le succès ni rejouer automatiquement; vérifier l'état serveur avant toute nouvelle tentative.

## Principes de présentation et de sécurité produit

- Employer une direction visuelle scientifique, douce et moderne, sans emojis.
- Présenter les observations et estimations comme telles; ne pas suggérer diagnostic, traitement, contraception ou prédiction garantie.
- Donner à l'utilisatrice le contrôle de ses données sensibles et limiter collecte et exposition au nécessaire.
- La nutrition en V1 reste éducative; aucune recommandation nutritionnelle personnalisée ou fonction médicale n'est spécifiée.
- Distinguer les contenus éducatifs des conseils médicaux personnalisés. Sources scientifiques et références bibliographiques sont obligatoires pour la bibliothèque; revue éditoriale, avertissements et parcours de soins : **À CONFIRMER**.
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
