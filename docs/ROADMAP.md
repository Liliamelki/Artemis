# Feuille de route Artemis

Cette feuille de route ordonne les travaux selon leurs dépendances. Elle ne fixe ni dates ni estimations de durée. Les détails produit et techniques encore ouverts restent indiqués **À CONFIRMER**.

## Phase 1 — Recherches techniques et décisions restantes

Le choix cloud-first avec Supabase PostgreSQL comme source de vérité est validé; les détails d'implémentation restent **À CONFIRMER**.

À mener avant de figer l'implémentation des données et des flux :

- Détailler le schéma de données à partir de l'inventaire et des relations déjà établis dans `docs/ARCHITECTURE.md`, sans traiter les colonnes SQL comme décidées.
- Définir les politiques RLS détaillées, les droits sur les contenus partagés, l'environnement serveur pour les opérations privilégiées et les exigences de suppression.
- Confirmer le cache minimal, le fonctionnement hors ligne, les états de synchronisation, les reprises et la résolution des conflits.
- Étudier les intégrations Apple Health et Health Connect, leurs permissions et le mappage des activités.
- Confirmer les règles de calcul de cycle, les seuils des statistiques/recommandations et les critères de données suffisantes.
- Confirmer les détails de profil, unités, permissions et paramètres des notifications, contenus éducatifs, retours et exigences de publication.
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
- Définir le cache local minimal, les états réseau et les règles garantissant qu'une donnée non synchronisée n'est pas présentée comme sauvegardée.

**À CONFIRMER :** détails RLS, schéma et relations SQL, environnement serveur, rétention/sauvegardes, cache et fonctionnement hors ligne.

## Phase 3 — Authentification et profil

**Dépend de :** fondations Supabase Auth, données privées et RLS de la Phase 2.

- Implémenter inscription par courriel/mot de passe, confirmation obligatoire du courriel, mot de passe d'au moins 10 caractères, réinitialisation et session persistante.
- Créer le profil avec nom obligatoire et âge facultatif; permettre sa modification.
- Ajouter les préférences personnalisables de langue, unités et thème, ainsi que le tutoriel facultatif.
- Mettre en œuvre la suppression sécurisée du compte couvrant toutes les données personnelles de l'utilisatrice.

**À CONFIRMER :** champs de profil au-delà du nom et de l'âge, options d'unités, détails de session et procédure de suppression, notamment sa propagation aux sauvegardes.

## Phase 4 — Cycle, bilans quotidiens et symptômes

**Dépend de :** Phase 3, et des règles de stockage, relations et dates décidées en Phase 1.

- Implémenter la saisie, modification et suppression rétroactives des périodes, de leurs jours et du spotting, en préservant leur distinction.
- Appliquer les règles d'intégrité : pas de chevauchement de périodes; jours de règles rattachés à leur période; bilan quotidien unique par utilisatrice et par date.
- Ajouter le bilan quotidien progressif pour sommeil (durée), humeur, stress, énergie et saignement; traiter les données non renseignées comme inconnues selon les règles produit.
- Mettre en place le catalogue de symptômes, leurs intensités, plusieurs symptômes par jour sans doublon, et les favoris personnels sans effacer l'historique.
- Ajouter les phases et estimations fondées sur l'historique individuel, l'affichage de l'incertitude et le cercle lumineux. Ne pas utiliser un cycle universel de 28 jours ni présenter les estimations comme garanties.

**À CONFIRMER :** libellés des échelles, modèle temporel, relations exactes entre bilans et entrées de saignement/symptômes, règles d'estimation et contenu/catégories du catalogue.

## Phase 5 — Sport et intégrations santé

**Dépend de :** compte/RLS de la Phase 3, fondations de synchronisation de la Phase 2 et décisions d'intégration de la Phase 1.

- Implémenter les activités manuelles avec catalogue de sports, choix « Autre », date/heure et durée obligatoires, intensité facultative et distance conditionnelle.
- Ajouter les historiques calendrier et liste, filtres, consultation, modification et suppression, ainsi que l'identification de la source.
- Intégrer Apple Health sur iOS et Health Connect sur Android après autorisation.
- Dédupliquer les activités importées. Afficher « Modifié » après modification d'une activité importée; rendre les conflits visibles et ne jamais écraser silencieusement une modification manuelle.

V1 exclut fréquence cardiaque, calories, notes et plans d'entraînement.

**À CONFIRMER :** catalogue, unités, sports autorisant la distance, mapping des fournisseurs, déduplication, filtres et résolution des conflits.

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
- Implémenter les quatre catégories de notifications configurables séparément, horaires/fréquences personnalisables, au plus un rappel quotidien pour le bilan, contenu explicite, sans boîte interne ni mode discret en V1, en respectant les permissions et limites iOS/Android.

**À CONFIRMER :** catégories et processus éditorial de la bibliothèque, rôles d'édition, collecte/réponse/conservation des retours, adresse courriel de support à ajouter, déclencheurs/horaires/textes des notifications et comportement quand les permissions sont refusées.

## Phase 9 — Tests, accessibilité, traductions et bêta

La vérification accompagne chaque phase; cette étape consolide les tests d'intégration et la validation de bout en bout avant bêta.

- Vérifier les règles métier et d'intégrité, accès isolé par utilisatrice/RLS, séparation du journal, suppression de compte, imports/dédoublonnage, conflits de synchronisation et états de données non envoyées.
- Valider les parcours sur iOS et Android.
- Vérifier VoiceOver, TalkBack, contraste, texte adaptable, zones tactiles et graphiques compréhensibles sans la couleur seule.
- Compléter les traductions françaises et anglaises et relire les contenus, erreurs et notifications dans les deux langues.
- Vérifier les erreurs explicites et récupérables; ne confirmer une sauvegarde/synchronisation qu'après réussite.
- Préparer et recueillir les retours d'une bêta avant publication.

**À CONFIRMER :** critères d'acceptation bêta, appareils/versions à couvrir, méthodes de test et critères d'accessibilité.

## Phase 10 — Publication

**Dépend de :** validation bêta, décisions de distribution et préparation de production.

- Préparer les versions de production iOS et Android, la configuration Supabase de production, l'accès serveur et les secrets.
- Vérifier la suppression/export, sauvegarde, confidentialité, sécurité et les contenus d'information requis pour les marchés retenus.
- Publier selon les canaux de distribution décidés et prévoir le suivi des incidents et retours.

**À CONFIRMER :** marchés, exigences réglementaires, processus de publication, environnements, support et plan de mise à jour.

## Périmètre non prévu en V1

- Photos et catégories dans le journal (possibilité future V2 uniquement).
- Plans d'entraînement.
- Favoris d'articles.
- Analyse IA du journal.
- Saisie d'ovulation confirmée.

## État et bloqueurs connus

Le mobile a une structure Expo Router, navigation et thème, mais les domaines de suivi sont des placeholders. Supabase/Auth/RLS et la persistance métier ne sont pas encore implémentés. Le backend FastAPI ne fournit actuellement que `GET /health`; le prototype web et `training_tracker` n'ont pas de rôle cible confirmé.

Les détails de stockage/suppression, schéma et RLS, calculs de cycle et recommandations, intégrations santé, politique de synchronisation, exigences de conformité et rôle des composants secondaires restent **À CONFIRMER**.
