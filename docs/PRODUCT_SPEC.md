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
- Nom obligatoire; âge facultatif.
- Mot de passe d'au moins 10 caractères.
- Réinitialisation du mot de passe et session persistante.
- Profil modifiable.
- Tutoriel facultatif.
- Langue, unités et thème personnalisables.
- Suppression sécurisée du compte.

Le fournisseur retenu pour l'approche cloud-first est Supabase. Les modalités techniques et de sécurité de son intégration ne sont pas détaillées par les exigences fournies.

À CONFIRMER : champs modifiables du profil au-delà du nom et de l'âge; définition des « unités » disponibles; options de thème au-delà de celles déjà visibles dans le prototype; comportement exact de la session persistante; parcours et règles de la suppression sécurisée (confirmation, réauthentification, délai et traitement des sauvegardes); exigences de récupération si l'adresse courriel n'est pas confirmée.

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
| Langue et unités | Personnalisables | À implémenter; langues cibles confirmées français et anglais, choix d'unités à confirmer. |
| Compte | Inscription, confirmation, réinitialisation, session persistante, profil et suppression selon les exigences ci-dessus | Aucun parcours de compte observé dans le mobile/backend. |
| Notifications | Quatre catégories configurables selon les exigences V1 ci-dessous | Aucun système de notification produit observé dans les écrans examinés. |
| État API | Pas une fonction produit utilisateur confirmée | Le prototype web affiche l'état de `GET /health`; le backend ne fournit actuellement que cet endpoint. |

## Bibliothèque éducative — exigences V1

- Héberger la bibliothèque dans Supabase afin que son contenu puisse être modifié sans mise à jour de l'application.
- Chaque article est en français ou en anglais et indique explicitement sa langue.
- Classer les articles par catégories comprenant cycle, sport, bien-être et nutrition éducative, ainsi que d'autres catégories à définir.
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
- La saisie rétroactive est possible.
- Sommeil : enregistrer la durée uniquement.
- Humeur : proposer cinq niveaux.
- Stress et énergie : proposer trois niveaux chacun.
- Les symptômes proviennent d'un catalogue prédéfini Artemis. Plusieurs symptômes peuvent être sélectionnés pour une même journée.
- Chaque symptôme enregistré doit avoir une intensité : légère, modérée ou forte.
- Les symptômes liés au sport et à la récupération appartiennent au même catalogue.
- Les symptômes favoris sont personnalisables. Retirer un symptôme des favoris ne supprime pas son historique.
- Toute donnée non renseignée reste inconnue; ne pas lui attribuer de valeur ni l'interpréter comme une absence. Exception pour le saignement : un bilan enregistré sans « Règles » ni « Spotting » signale l'absence de saignement; sans bilan enregistré, l'état reste inconnu (voir « Suivi du cycle »).

À CONFIRMER : libellés et ordre des niveaux d'humeur, de stress et d'énergie; unité et précision de la durée du sommeil; contenu, catégories et évolution du catalogue de symptômes; représentation d'une journée où aucun symptôme n'est sélectionné; règles de fuseau horaire et date de rattachement du bilan.

## Journal personnel — exigences V1

- Plusieurs entrées de journal peuvent être créées par jour.
- Chaque entrée est du texte libre, sans titre ni catégorie.
- Une utilisatrice peut consulter, modifier et supprimer ses entrées.
- Chaque entrée appartient exclusivement à l'utilisatrice qui l'a créée; une utilisatrice ne peut consulter ou modifier les entrées d'une autre.
- Le contenu du journal est exclu des statistiques, recommandations et analyses, automatiques ou manuelles (voir aussi « Statistiques et recommandations individuelles »).
- Aucune analyse par IA du journal en V1.

### Évolution envisagée pour V2

Prévoir une architecture qui pourra accueillir éventuellement des photos et des catégories en V2. Ces fonctions ne font pas partie du périmètre V1.

À CONFIRMER : longueur maximale et éventuelles règles de conservation du texte; exigences de suppression définitive, y compris à la suppression du compte et dans les sauvegardes; caractéristiques et limites éventuelles des photos en V2; forme et gestion des catégories en V2.

## Activités sportives — exigences V1

### Saisie et champs

- Les activités peuvent être saisies manuellement ou importées depuis Apple Health sur iOS et Health Connect sur Android, après autorisation de l'utilisatrice.
- Le type d'activité, sa date/heure et sa durée sont obligatoires.
- Le type est choisi dans un catalogue prédéfini de sports. Le choix « Autre » permet de saisir un nom personnalisé.
- L'intensité est facultative et comporte cinq niveaux.
- La distance est facultative et n'est proposée que pour les sports pertinents.
- La fréquence cardiaque, les calories et les notes ne sont pas incluses en V1.
- Le titre est généré à partir du sport, de l'intensité et de la distance; l'utilisatrice peut le modifier.
- Aucun plan d'entraînement n'est inclus en V1.

### Historique et gestion

- L'historique est consultable en vues calendrier et liste, avec des filtres.
- Chaque activité peut être consultée, modifiée et supprimée.
- La source de chaque activité est identifiable.
- Après modification d'une activité importée, afficher la mention « Modifié ».

### Import et synchronisation

- Une synchronisation ne doit jamais écraser silencieusement une modification manuelle; préserver les modifications et présenter les conflits à l'utilisatrice.

À CONFIRMER : sports du catalogue et critères de pertinence de la distance; libellés des cinq niveaux d'intensité; unités de distance et de durée; contenu du titre lorsque l'intensité ou la distance facultative n'est pas renseignée; champs réellement disponibles et mappage depuis Apple Health/Health Connect; gestion des doublons et fréquence de synchronisation; filtres proposés; actions de résolution présentées en cas de conflit; effet de la suppression d'une activité importée sur sa source d'origine.

## Suivi du cycle — exigences V1

### Saisie des saignements

- L'utilisatrice peut enregistrer, modifier et supprimer des périodes, y compris rétroactivement.
- L'intensité des règles est renseignée au jour le jour avec trois valeurs : légère, moyenne ou abondante.
- Les règles et le spotting sont deux types distincts de saignement. Le spotting ne démarre pas un cycle.
- Dans le bilan quotidien, les choix proposés sont « Règles » et « Spotting ».
- Si un bilan quotidien est enregistré sans aucun de ces choix, cela signifie qu'aucun saignement n'a été signalé ce jour-là.
- En l'absence de bilan quotidien, l'état du saignement est inconnu; ne pas l'interpréter comme une absence de saignement.

### Phases et estimations

- Le cycle comprend quatre phases : menstruelle, folliculaire, ovulatoire et lutéale.
- Les estimations s'appuient sur l'historique personnel disponible; ne pas appliquer un cycle universel de 28 jours.
- Les prédictions affichent leur incertitude et ne doivent pas être présentées comme certaines.
- La fenêtre fertile et l'ovulation sont des estimations, jamais garanties et jamais présentées comme méthode contraceptive.
- La saisie d'une ovulation confirmée n'est pas incluse en V1.

### Représentation visuelle

- Représenter le cycle par un cercle lumineux, avec des transitions progressives entre les couleurs associées aux phases.
- Les couleurs exactes, leur correspondance aux phases, l'affichage de l'incertitude et les comportements d'accessibilité visuelle sont **À CONFIRMER**.

## Statistiques et recommandations individuelles — exigences V1

### Visualisations et comparaisons

- Afficher des courbes pour le sommeil, l'humeur, le stress et l'énergie.
- Afficher des graphiques de répartition des symptômes et des sports.
- Permettre les comparaisons entre phases du cycle et entre cycles.
- Proposer les filtres de période suivants : 1, 3, 6 ou 12 mois, ainsi que tout l'historique.
- Présenter un résumé hebdomadaire dans l'application.

### Recommandations

- Les recommandations sont individuelles et fondées sur des règles explicables et testées.
- Chaque recommandation présente les données qui la justifient ainsi que le nombre d'observations utilisées.
- Ne formuler aucune causalité, aucun diagnostic ni aucune généralisation.
- Si les données sont insuffisantes, ne présenter aucune recommandation et expliquer à l'utilisatrice pourquoi.
- Respecter l'exclusion du contenu du journal définie dans « Journal personnel ».

À CONFIRMER : définition du cycle et des phases utilisée pour les comparaisons; calcul des répartitions et gestion des données manquantes; règles, périmètre et validation des tests des recommandations; seuil minimal et critères de suffisance des observations; présentation des données justificatives; contenu et période de référence du résumé hebdomadaire; limites calendaires des filtres.

## Notifications — exigences V1

- Proposer quatre catégories : bilan quotidien, règles estimées, saisie sportive et insights personnalisés.
- Chaque catégorie peut être activée ou désactivée séparément.
- Pour chaque catégorie activée, les horaires et les fréquences sont personnalisables.
- Pour le bilan quotidien, envoyer au maximum un rappel par jour.
- Le contenu des notifications est explicite; aucun mode discret n'est proposé en V1.
- Ne pas fournir de boîte de notifications interne à l'application.
- Respecter les autorisations accordées ou refusées par l'utilisatrice ainsi que les permissions, réglages et limites de notification d'iOS et d'Android.

À CONFIRMER : horaires et fréquences proposés par défaut; règles et événements déclenchant chaque catégorie; textes exacts des notifications; comportement lorsque les permissions système sont refusées ou retirées; règles de fuseau horaire et de changement d'heure.

## Accessibilité, erreurs et fiabilité des données

- Concevoir les parcours pour VoiceOver sur iOS et TalkBack sur Android.
- Assurer un contraste suffisant, prendre en charge le texte adaptable et prévoir des zones tactiles confortables.
- Les graphiques doivent rester compréhensibles sans dépendre uniquement des couleurs.
- Expliquer clairement les erreurs et permettre de réessayer l'action concernée.
- Conserver les saisies qui n'ont pas encore été envoyées.
- Ne jamais afficher une confirmation de sauvegarde ou de synchronisation si l'opération n'a pas abouti.
- Distinguer clairement les données réelles enregistrées des estimations affichées.

À CONFIRMER : seuils de contraste et dimensions minimales des zones tactiles; comportement et annonces accessibles des graphiques; durée et lieu de conservation des saisies non envoyées, notamment après fermeture ou reconnexion; modalités de nouvelle tentative; états d'interface distinguant sauvegarde locale, envoi et synchronisation achevée.

## Principes de présentation et de sécurité produit

- Employer une direction visuelle scientifique, douce et moderne, sans emojis.
- Présenter les observations et estimations comme telles; ne pas suggérer diagnostic, traitement, contraception ou prédiction garantie.
- Donner à l'utilisatrice le contrôle de ses données sensibles et limiter collecte et exposition au nécessaire.
- La nutrition en V1 reste éducative; aucune recommandation nutritionnelle personnalisée ou fonction médicale n'est spécifiée.
- Distinguer les contenus éducatifs des conseils médicaux personnalisés. Sources, revue éditoriale, avertissements et parcours de soins : **À CONFIRMER**.
- Marchés, âge minimum, accessibilité, critères d'inclusion et exigences réglementaires : **À CONFIRMER**.

## Points produit et techniques à confirmer

- Méthode et paramètres de calcul des phases et prédictions à partir de l'historique personnel, traitement d'un historique insuffisant ou irrégulier, et forme d'affichage de l'incertitude.
- Indicateurs statistiques, données saisies et règles de modification/suppression autres que celles définies pour les saignements.
- Politique de fonctionnement hors ligne, synchronisation et comportement en cas de perte de connexion, dans une approche cloud-first.
- Données de profil exactes et choix proposés pour les unités.
- Portée et contenu du tutoriel facultatif.
- Région Supabase, schéma de données, contrôle d'accès, rétention, export et suppression effective des données et sauvegardes.
- Détails opérationnels du parcours de suppression sécurisée.
- Sources, périmètre et validation du contenu éducatif, notamment nutritionnel.
- Rôle à long terme du web, du backend FastAPI et de `training_tracker`.

Les cas d'usage grossesse, fertilité, pathologies, partage avec des tiers, intégrations de santé et monétisation, ainsi que les scénarios de notification non définis dans la section ci-dessus, sont **À CONFIRMER**. Ne pas les ajouter implicitement.
