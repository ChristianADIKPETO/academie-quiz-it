import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";
import { randomBytes, scryptSync } from "crypto";

// Base en ligne (Turso) si TURSO_DATABASE_URL est défini, sinon fichier local.
const prisma = process.env.TURSO_DATABASE_URL
  ? new PrismaClient({
      adapter: new PrismaLibSQL({
        url: process.env.TURSO_DATABASE_URL,
        authToken: process.env.TURSO_AUTH_TOKEN,
      }),
    })
  : new PrismaClient();

/** Hachage identique à src/lib/auth.ts (scrypt + sel). */
function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

type Tuple = [string, string[], number, string, "Facile" | "Moyen" | "Difficile"];

type SeedTheme = {
  name: string;
  slug: string;
  icon: string;
  color: string;
  difficulty: string;
  description: string;
  questions: Tuple[];
};

const THEMES: SeedTheme[] = [
  {
    name: "HTML & CSS",
    slug: "html-css",
    icon: "🧱",
    color: "#f97316",
    difficulty: "Débutant",
    description: "Structure, mise en page, flexbox, grid et bonnes pratiques.",
    questions: [
      ["Quelle balise HTML représente la navigation principale d'un site ?", ["<div>", "<nav>", "<section>", "<span>"], 1, "La balise <nav> est sémantique : elle annonce aux lecteurs d'écran et au référencement qu'il s'agit d'une zone de navigation.", "Facile"],
      ["Avec 'box-sizing: border-box', que contient la largeur déclarée d'un élément ?", ["Uniquement le contenu", "Le contenu + le padding", "Le contenu + le padding + la bordure", "Le contenu + la marge"], 2, "Sans border-box, padding et bordure s'ajoutent à la largeur et débordent du conteneur. C'est pour ça qu'on l'applique souvent en reset CSS.", "Facile"],
      ["La propriété z-index a un effet uniquement si la position de l'élément est…", ["static", "relative, absolute, fixed ou sticky", "block", "inline"], 1, "Un élément en position: statique ne crée pas de contexte d'empilement : z-index est alors ignoré.", "Moyen"],
      ["Quelle unité est relative à la taille de police du parent (et non de la racine) ?", ["rem", "em", "vh", "%"], 1, "em se calcule par rapport au parent, rem par rapport à la racine (<html>). Attention aux effets de cascade imbriqués.", "Moyen"],
      ["Dans une media query, comment cibler les écrans de 768 px et moins ?", ["@media screen (max-width: 768px)", "@media (max-width: 768px)", "@media (min-width: 768px)", "@screen (width <= 768px)"], 1, "@media (max-width: 768px) cible tout écran de 768 px ou moins : on parle souvent de responsive « mobile first ».", "Facile"],
      ["Que signifie 'flex: 1' ?", ["flex-grow: 1 seulement", "flex-grow: 1, flex-shrink: 1, flex-basis: 0%", "flex-basis: 100%", "flex-shrink: 0"], 1, "flex: 1 est le raccourci de '1 1 0%' : l'élément grossit, rétrécit, et commence à 0 de base — il partage donc l'espace équitablement.", "Moyen"],
      ["Quelle propriété espace les lettres d'un texte ?", ["word-spacing", "letter-spacing", "line-height", "text-indent"], 1, "letter-spacing ajoute de l'espace entre chaque caractère, word-spacing entre les mots.", "Facile"],
      ["Dans une sélection CSS, que fait '.card:hover' ?", ["Cible la première carte au chargement", "Cible l'élément .card survolé par la souris", "Cible les cartes cliquées", "Crée une animation"], 1, ":hover est un pseudo-état : il s'applique quand la souris (ou le doigt) se trouve sur l'élément.", "Facile"],
      ["Que décrit l'attribut alt d'une image ?", ["Sa source", "Une description du contenu, lue par les lecteurs d'écran et affichée si l'image ne charge pas", "Son alternative CSS", "Sa taille affichée"], 1, "alt est indispensable à l'accessibilité : sans lui, un lecteur d'écran annonce juste « image » ou l'URL du fichier.", "Facile"],
      ["Différence entre display: none et visibility: hidden ?", ["Aucune différence", "none retire l'élément du flux (plus aucune place), hidden le cache mais conserve sa place", "hidden retire l'élément du flux", "none rend l'élément transparent"], 1, "Piège classique : un menu en visibility:hidden continue d'occuper de la place et peut rester atteignable au clavier.", "Moyen"],
      ["Que signifie la balise <strong> ?", ["Un titre de section", "Une importance forte, portée par le sens (le gras vient du CSS)", "Un lien prioritaire", "Une citation"], 1, "<strong> apporte du sens au navigateur et au lecteur d'écran, <b> ne marque qu'un style visuel sans importance particulière.", "Moyen"],
      ["Dans un conteneur flex, que fait align-items: center ?", ["Centre les enfants horizontalement", "Centre les enfants sur l'axe transverse (vertical en flex-direction: row)", "Centre le conteneur dans la page", "Répartit l'espace libre entre les enfants"], 1, "justify-content agit sur l'axe principal, align-items sur l'axe transverse : les deux commandes ne se confondent pas.", "Facile"],
      ["Quel sélecteur CSS a la plus forte spécificité ?", [".card .title", "#hero", "h1", "header nav a"], 1, "Ordre de puissance : inline > #id > .classe/attribut/pseudo-classe > balise. !important reste au-dessus de tout, à éviter.", "Moyen"],
      ["Que fait position: fixed ?", ["L'élément suit le défilement", "L'élément est fixé par rapport à la fenêtre et ne défile plus", "L'élément passe en pile", "L'élément devient invisible"], 1, "fixed se positionne par rapport au viewport (barre d'en-tête, bouton retour en haut) ; sticky reste dans le flux jusqu'à son seuil.", "Moyen"],
      ["À quoi sert la media query prefers-color-scheme ?", ["À contrôler le zoom", "À suivre automatiquement le thème clair/sombre réglé dans le système", "À détecter la largeur de l'écran", "À désactiver les animations"], 1, "Elle permet d'appliquer le thème sombre sans JavaScript, en se synchronisant sur le réglage de l'utilisateur.", "Moyen"],
    ],
  },
  {
    name: "JavaScript",
    slug: "javascript",
    icon: "⚡",
    color: "#eab308",
    difficulty: "Intermédiaire",
    description: "Types, tableaux, asynchrone, portée et event loop.",
    questions: [
      ["Que retourne typeof null ?", ['"null"', '"object"', '"undefined"', '"number"'], 1, "Un bug historique de JavaScript : typeof null vaut 'object'. On teste avec value === null.", "Facile"],
      ["Quelle différence entre '==' et '===' ?", ["Aucune", "'===' compare aussi le type de données", "'===' est plus lent", "'==' interdit les chaînes"], 1, "=== est un comparateur strict : il ne convertit pas les types, ce qui évite les pièges comme '1' == 1. Privilégie-le toujours.", "Facile"],
      ["const tableau = [1,2]; tableau.push(3) est-il autorisé ?", ["Non, const bloque tout", "Oui, const fige la référence, pas le contenu", "Non, il faut let", "Oui mais avec un warning"], 1, "const empêche de réaffecter la variable, pas de muter l'objet qu'elle pointe. Utilise Object.freeze pour verrouiller le contenu.", "Facile"],
      ["Quelle méthode transforme chaque élément d'un tableau en un nouveau tableau ?", ["forEach", "map", "filter", "reduce"], 1, "map retourne un nouveau tableau de même longueur. forEach ne retourne rien, filter sélectionne, reduce agrège.", "Facile"],
      ["setTimeout(fn, 0) s'exécute…", ["immédiatement avant le reste du code", "après le code synchrone et les microtâches", "dans un thread parallèle", "au prochain rendu CSS"], 1, "Le navigateur traite la file des microtâches (promesses) avant la file des macrotâches (timers).", "Difficile"],
      ["Que fait l'opérateur de décomposition ... sur un objet ?", ["Le fusionne dans la base de données", "Copie ses propriétés propres (copie superficielle)", "Le serialise en JSON", "Le fige"], 1, "Le spread crée un tableau ou un objet neuf, mais copie les propriétés de premier niveau : les objets imbriqués restent partagés.", "Moyen"],
      ["'abc' == null équivaut à…", ["true", "false", "erreur de syntaxe", "undefined"], 1, "== null ne teste que null/undefined : une chaîne ne vaut ni l'un ni l'autre, donc false. Sauf comparaison avec null et undefined entre eux.", "Difficile"],
      ["Comment insère-t-on une variable dans une chaîne modernement ?", ["'Texte ' + var", "`Texte ${var}`", "\"Texte \" . var", "printf('Texte %s')"], 1, "Les patrons de littéraux (backticks) lisent ${expression} : lisible et multi-lignes.", "Facile"],
      ["Que retourne [10, 20, 30].find(x => x > 15) ?", ["undefined", "20", "[20, 30]", "true"], 1, "find renvoie le PREMIER élément qui satisfait le prédicat puis s'arrête. Pour tous les résultats, il faut filter.", "Facile"],
      ["Quelle méthode retire le dernier élément d'un tableau ?", ["shift()", "pop()", "splice()", "slice()"], 1, "pop() retire et retourne le dernier élément, shift() retire le premier : les deux modifient le tableau d'origine.", "Facile"],
      ["Que parcourt « for (const v of tab) » ?", ["Les clés de l'objet", "Les valeurs du tableau itérable", "Les indices uniquement", "Les caractères d'une chaîne seulement"], 1, "for...of parcourt les valeurs, for...in les clés/propriétés : confondre les deux est une source de bugs classique.", "Facile"],
      ["Où les données localStorage sont-elles conservées ?", ["Côté serveur", "Dans le navigateur, et elles survivent à la fermeture de l'onglet", "Dans un cookie de session", "En base de données"], 1, "localStorage persiste après fermeture (contrairement au sessionStorage) mais reste local à l'appareil et au navigateur.", "Facile"],
      ["Que vaut ({} === {}) en JavaScript ?", ["true", "false", "erreur de syntaxe", "undefined"], 1, "Deux objets littéraux sont deux références distinctes : == et === comparent ici des références. Seules les primitives se comparent par valeur.", "Difficile"],
      ["Que calcule [1, 2, 3].reduce((a, b) => a + b, 0) ?", ["6", "123", "0", "undefined"], 0, "reduce accumule : a est l'accumulateur (0 au départ), b l'élément courant → 0+1+2+3 = 6. Sans valeur initiale, le premier élément sert d'accumulateur.", "Moyen"],
      ["Que fait event.preventDefault() ?", ["Arrête la propagation vers le parent", "Empêche le comportement par défaut (envoi d'un formulaire, ouverture d'un lien)", "Annule l'événement", "Recharge la page"], 1, "preventDefault stoppe l'action native, stopPropagation empêche seulement la remontée de l'événement : deux rôles différents.", "Moyen"],
    ],
  },
  {
    name: "React",
    slug: "react",
    icon: "⚛️",
    color: "#0ea5e9",
    difficulty: "Intermédiaire",
    description: "Composants, état, effets et bonnes pratiques de rendu.",
    questions: [
      ["Que fait useState ?", ["Modifie le DOM directement", "Ajoute un état au composant et déclenche un re-rendu à sa mise à jour", "Crée un nouveau composant", "Stocke une variable globale"], 1, "La mise à jour de l'état déclenche le re-rendu du composant. Comme l'état est immuable, React détecte le changement et rafraîchit l'UI.", "Facile"],
      ["Pourquoi donner une prop 'key' lorsqu'on mappe une liste ?", ["Pour styliser les éléments", "Pour identifier chaque élément de façon stable pendant la réconciliation", "Parce que c'est obligatoire en JavaScript", "Pour trier la liste"], 1, "La key permet à React de suivre chaque élément entre deux rendus. Une clé comme l'index provoque des bugs si l'ordre change.", "Moyen"],
      ["Une function useEffect avec [] comme dépendances s'exécute…", ["à chaque rendu", "une seule fois, au montage du composant", "au démontage uniquement", "si une prop change"], 1, "Le tableau vide signifie « aucune dépendance » : l'effet ne se relance jamais (nettoyage compris, à la destruction).", "Facile"],
      ["Dans setState, pourquoi préférer setCompteur(c => c + 1) ?", ["C'est plus rapide", "La valeur précédente est garantie, même avec plusieurs mises à jour groupées", "Ça évite les effets", "C'est requis par TypeScript"], 1, "React peut regrouper les mises à jour : la forme fonctionnelle lit la valeur la plus récente, évitant les compteurs faussés.", "Moyen"],
      ["Le contrôle d'un champ de formulaire signifie que…", ["la valeur est stockée dans l'état", "la valeur n'est jamais stockée", "le formulaire utilise HTML only", "le champ est en lecture seule"], 0, "Un champ contrôlé lit sa valeur depuis l'état et déclenche onChange pour la mettre à jour : plus de décalage possible entre UI et donnée.", "Moyen"],
      ["createPortal sert à…", ["créer un composant", "rendre du JSX dans un autre nœud du DOM (modale, tooltip)", "optimiser les performances", "faire du SSR"], 1, "Le portail casse la hiérarchie DOM tout en gardant le contexte React : parfait pour les modales et les toasts.", "Moyen"],
      ["Le « Virtual DOM » permet de…", ["remplacer complètement le DOM", "calculer un minimum de modifications du DOM réel", "afficher 3D", "stocker l'état global"], 1, "React compare (diffing) l'arbre précédent au nouveau puis n'applique que les changements nécessaires : c'est la réconciliation.", "Moyen"],
      ["Dans le rendu d'une liste, l'état du composant est…", ["partagé entre les éléments", "proprio à chaque instance de composant", "global au projet", "stocké dans le DOM"], 1, "Chaque instance de composant possède son propre état. Trois <Compteur /> = trois compteurs indépendants.", "Moyen"],
      ["Un composant « pur » doit donner, à props et état identiques…", ["toujours un rendu différent", "le même rendu", "une erreur", "un état réinitialisé"], 1, "Pas d'effet de bord caché dans le rendu : React peut alors comparer les arbres et éviter les travaux inutiles.", "Difficile"],
      ["Peut-on modifier une prop directement ?", ["Oui, si le parent est d'accord", "Non : les props sont en lecture seule", "Oui avec useState", "Oui dans un useEffect"], 1, "Le flux de données est unidirectionnel : passe plutôt un callback pour remonter l'information vers le parent.", "Moyen"],
      ["À quoi sert un fragment React (<> </>) ?", ["À grouper des éléments sans ajouter de nœud DOM", "À créer un portail", "À mémoriser un rendu", "À styliser un conteneur"], 0, "Évite un <div> supplémentaire inutile dans le DOM, ce qui préserve la structure (notamment dans les tableaux).", "Moyen"],
      ["Que fait useMemo ?", ["Mémorise une valeur calculée entre deux rendus", "Mémorise un état", "Crée un composant mémo", "Enregistre une fonction dans le DOM"], 0, "Utile pour un calcul coûteux dont les dépendances sont stables : sans lui, React recalculerait à chaque rendu.", "Moyen"],
      ["Quelle valeur useState(0) utilise-t-elle ?", ["0 à chaque rendu", "0 uniquement au premier rendu, puis l'état prend le relais", "undefined", "La dernière prop reçue"], 1, "L'argument n'est qu'une valeur initiale : un changement de cette valeur n'a plus aucun effet après le montage.", "Moyen"],
      ["Où placer un appel réseau (fetch) ?", ["Dans le corps du composant", "Dans un effet (useEffect), au montage ou selon les dépendances", "Dans le JSX", "Dans useState"], 1, "Le corps du composant s'exécute à chaque rendu : un fetch y provoquerait une boucle infinie de re-rendus.", "Moyen"],
      ["Que fait useCallback ?", ["Mémorise la fonction entre les rendus", "Appelle automatiquement une fonction de rappel", "Remplace useEffect", "Ajoute un état"], 0, "Préserve l'identité de la fonction pour ne pas re-créer des enfants mémoisés ni relancer un effet qui la dépend.", "Difficile"],
    ],
  },
  {
    name: "SQL & Bases de données",
    slug: "sql",
    icon: "🗄️",
    color: "#3b82f6",
    difficulty: "Intermédiaire",
    description: "Requêtes, jointures, index et sécurité des données.",
    questions: [
      ["Que retourne une INNER JOIN ?", ["Toutes les lignes des deux tables", "Seulement les lignes qui correspondent dans les deux tables", "Les lignes sans correspondance", "Les doublons"], 1, "INNER JOIN garde l'intersection. LEFT JOIN ajoute les lignes de gauche sans correspondance (avec NULL à droite).", "Facile"],
      ["Quelle différence entre WHERE et HAVING ?", ["Aucune", "HAVING filtre après GROUP BY, WHERE avant", "HAVING est plus rapide", "WHERE marche seulement avec SQL Server"], 1, "WHERE filtre les lignes individuelles avant l'agrégation ; HAVING filtre les groupes produits par GROUP BY (ex: HAVING COUNT(*) > 5).", "Moyen"],
      ["Un index sur une colonne…", ["accélère toutes les opérations", "accélère la recherche mais ralentit INSERT/UPDATE", "ne change rien", "empêche les jointures"], 1, "Un index est une structure type b-tree : rapide en lecture, mais chaque écriture doit aussi le mettre à jour.", "Moyen"],
      ["Une clé primaire doit être…", ["unicque et non nulle", "unicque seulement", "non nulle seulement", "un nombre"], 0, "La clé primaire identifie une ligne de façon unique et ne peut jamais être NULL : c'est l'identité de l'enregistrement.", "Facile"],
      ["Comment compter le nombre de commandes par client ?", ["COUNT(*) OVER()", "SELECT client, COUNT(*) … GROUP BY client", "SELECT client + COUNT(*)", "ORDER BY COUNT(*)"], 1, "GROUP BY regroupe les lignes par valeur commune, puis s'agrège chaque groupe. Les colonnes non agrégées doivent figurer dans le GROUP BY.", "Facile"],
      ["Comment se protéger d'une injection SQL ?", ["Filtrer les espaces", "Utiliser des requêtes paramétrées / prepared statements", "Mettre le mot de passe en majuscules", "Chiffrer la base"], 1, "Les requêtes préparées séparent le code SQL des données : la saisie utilisateur n'est jamais interprétée comme du SQL.", "Moyen"],
      ["Quelle différence entre DELETE FROM t et TRUNCATE TABLE t ?", ["Aucune", "TRUNCATE vide toute la table, est plus rapide et ne peut pas être filtré par WHERE", "DELETE est définitif, TRUNCATE non", "TRUNCATE supprime la structure"], 1, "DELETE ligne par ligne (tracable, avec WHERE possible) ; TRUNCATE réinitialise la table en une opération (généralement non annulable).", "Moyen"],
      ["Une vue (VIEW) est…", ["un index spécial", "une requête stockée présentée comme une table", "une sauvegarde", "un type de jointure"], 1, "Une vue simplifie les requêtes complexes et masque la structure réelle, mais ne contient pas de données physiques.", "Facile"],
      ["Que sélectionne WHERE nom LIKE 'A%' ?", ["Les noms contenant un A", "Les noms commençant par A", "Les noms finissant par A", "Les noms égaux à A%"], 1, "% est un joker illimité : 'A%' commence par A, '%A' finit par A, '%A%' contient A quelque part.", "Facile"],
      ["Que fait COALESCE(a, b, 0) ?", ["Additionne les valeurs", "Renvoie la première valeur qui n'est pas NULL", "Renvoie toujours 0", "Vérifie l'unicité des valeurs"], 1, "Idéal pour fournir une valeur d'affichage par défaut : COALESCE(prenom, 'Anonyme').", "Moyen"],
      ["Une LEFT JOIN retourne…", ["Seulement les lignes correspondantes", "Toutes les lignes de la table de gauche, même sans correspondance (NULL à droite)", "Les lignes de droite uniquement", "Les doublons uniquement"], 1, "Parfait pour lister tous les clients, y compris ceux qui n'ont jamais passé de commande (leur total vaut alors NULL).", "Facile"],
      ["Différence entre COUNT(*) et COUNT(colonne) ?", ["Aucune", "COUNT(colonne) ignore les NULL", "COUNT(*) ignore les NULL", "COUNT(colonne) compte les tables"], 1, "COUNT(*) compte les lignes ; COUNT(colonne) ne compte que les valeurs non nulles de cette colonne.", "Moyen"],
      ["Une clé étrangère (FOREIGN KEY) sert à…", ["Accélérer les recherches", "Référencer une clé primaire d'une autre table et garantir l'intégrité", "Chiffrer la table", "Créer un index"], 1, "La base refuse une commande liée à un client inexistant : c'est l'intégrité référentielle en action.", "Facile"],
      ["Dans une transaction, que fait COMMIT ?", ["Annule les changements", "Valide définitivement les changements", "Sauvegarde la base sur disque", "Ouvre une nouvelle connexion"], 1, "ROLLBACK annule tout depuis le début de la transaction : rien n'est permanent tant que COMMIT n'a pas été exécuté.", "Moyen"],
      ["Pourquoi « WHERE nom = NULL » ne retourne-t-il rien ?", ["NULL est interdit en SQL", "NULL s'exprime avec IS NULL, jamais avec =", "Le nom est toujours renseigné", "Il faut ORDER BY"], 1, "NULL signifie « inconnu » : toute comparaison avec = ou <> renvoie NULL (donc aucune ligne). On écrit IS NULL.", "Difficile"],
    ],
  },
  {
    name: "Git",
    slug: "git",
    icon: "🔀",
    color: "#64748b",
    difficulty: "Débutant",
    description: "Branchements, fusion, historique et collaboration.",
    questions: [
      ["Que fait git clone ?", ["Crée une branche", "Copie le dépôt distant en local avec son historique", "Publie les modifications", "Annule la dernière action"], 1, "clone télécharge le dépôt complet (branches, historique) et configure une branche origin pointant vers le serveur.", "Facile"],
      ["git pull réalise…", ["un push inversé", "git fetch + fusion de la branche distante", "un commit automatique", "un stash"], 1, "pull récupère (fetch) puis intègre (merge) : surveille les conflits quand l'équipe a avancé en parallèle.", "Moyen"],
      ["Comment annuler le dernier commit en gardant les modifs dans l'espace de travail ?", ["git reset --hard HEAD~1", "git reset --soft HEAD~1", "git revert HEAD", "git undo"], 1, "--soft garde les changements en staged, --mixed (par défaut) dans le working tree, --hard les supprime. Attention à ce dernier.", "Moyen"],
      ["À quoi sert un fichier .gitignore ?", ["À stocker les mots de passe", "À exclure fichiers et dossiers du versioning", "À décrire le projet", "À annoter le code"], 1, "On y met node_modules, .env, les binaires… pour ne pas polluer l'historique et éviter de commiter des secrets.", "Facile"],
      ["git stash permet de…", ["créer un dépôt distant", "mettre temporairement de côté les modifications non committées", "supprimer une branche", "afficher les différences"], 1, "Parfait pour basculer brutalement sur un correctif urgent : git stash pop rétablit ensuite le travail.", "Moyen"],
      ["Lors d'un conflit de fusion, git affiche les deux versions entre marqueurs <<<<<<< et >>>>>>>. Que faire ?", ["Supprimer la branche", "Choisir/modifier le contenu puis git add le fichier", "Forcer git push", "Réinitialiser le dépôt"], 1, "On résout manuellement le contenu, on retire les marqueurs, puis git add valide la résolution avant de commiter.", "Moyen"],
      ["git log --oneline sert à…", ["afficher l'historique en une ligne par commit", "créer un commit", "compresser le dépôt", "committer en local"], 0, "Un historique compact et lisible : complétez avec --graph --oneline pour visualiser les branches fusionnées.", "Facile"],
      ["Commande pour créer et basculer sur une nouvelle branche ?", ["git branch new", "git checkout -b new (ou git switch -c new)", "git new branch", "git push -b new"], 1, "git switch -c new est l'écriture moderne ; git checkout -b reste largement utilisé et fait la même chose.", "Facile"],
      ["Que fait git remote -v ?", ["Affiche les différences", "Liste les dépôts distants avec leurs URL", "Versionne les fichiers", "Crée une branche distante"], 1, "On y voit origin (et éventuellement upstream) : c'est là que git push et git fetch envoient et récupèrent.", "Moyen"],
      ["Que montre git diff ?", ["L'historique complet", "Les modifications non encore committées", "La liste des branches", "Le contenu du .gitignore"], 1, "git diff compare l'espace de travail au staging, git diff --staged le staging au dernier commit : ce qui va être commité.", "Facile"],
      ["Que représente HEAD ?", ["La dernière branche créée", "Le commit sur lequel on se trouve actuellement", "Le dépôt distant", "Le tout premier commit"], 1, "HEAD est un pointeur sur la position courante : HEAD~1 désigne le commit précédent, pratique pour naviguer dans l'historique.", "Moyen"],
      ["Entre merge et rebase :", ["Ce sont deux noms pour la même commande", "merge crée un commit de fusion, rebase rejoue les commits pour un historique linéaire", "rebase supprime l'historique", "merge est toujours préférable"], 1, "On évite de rebase sur une branche partagée : réécrire l'historique force l'équipe entière à se réaligner.", "Difficile"],
      ["Comment annuler un commit déjà poussé ?", ["git reset --hard", "git revert, qui crée un nouveau commit annulant les changements", "git rm", "git checkout"], 1, "reset --hard réécrit l'histoire : impossible sur une branche partagée. revert produit un commit inverse, sans écraser le travail des autres.", "Moyen"],
      ["Que fait git status ?", ["Affiche l'historique complet", "Montre l'état de l'espace de travail et du staging (quoi ajouter ou commiter)", "Publie le code", "Compare deux branches"], 1, "La première commande du quotidien : elle indique ce qui est modifié, stagé ou non suivi (untracked).", "Facile"],
      ["Que fait git add . ?", ["Commit tout directement", "Ajoute tous les changements à la zone de staging", "Crée un dépôt", "Supprime les fichiers temporaires"], 1, "add prépare, commit valide : on peut aussi stage un seul fichier avec git add mon-fichier.", "Facile"],
    ],
  },
  {
    name: "Réseaux",
    slug: "reseau",
    icon: "🌐",
    color: "#8b5cf6",
    difficulty: "Intermédiaire",
    description: "IP, DNS, protocoles, ports et modèle en couches.",
    questions: [
      ["Quelle adresse est privée (non routable sur Internet) ?", ["8.8.8.8", "192.168.1.10", "93.184.216.34", "1.1.1.1"], 1, "Les plages privées sont 192.168.x.x, 10.x.x.x et 172.16-31.x.x : elles restent dans le réseau local (NAT).", "Facile"],
      ["Que signifie le code HTTP 404 ?", ["Serveur en panne", "Ressource introuvable", "Accès interdit", "Redirection réussie"], 1, "404 = Not Found. 401/403 = authentification/autorisation, 500 = erreur serveur, 301/302 = redirection.", "Facile"],
      ["Le DNS permet de…", ["attribuer une adresse IP à chaque appareil", "traduire un nom de domaine en adresse IP", "chiffrer le trafic", "gérer les permissions"], 1, "Le DNS est l'annuaire d'Internet : il résout exemple.com en IP pour pouvoir établir la connexion.", "Facile"],
      ["Quel est le port par défaut d'HTTPS ?", ["80", "443", "8080", "22"], 1, "HTTPS = HTTP chiffré par TLS sur le port 443. Le 80 reste réservé au HTTP non chiffré.", "Facile"],
      ["Quelle affirmation décrit TCP et UDP ?", ["TCP est rapide mais non fiable", "TCP est fiable et ordonné, UDP est léger sans garantie de livraison", "UDP garantit la livraison", "TCP et UDP sont identiques"], 1, "TCP fait la poignée de main (3-way handshake) et retransmet ; UDP part sans attendre : vidéo, DNS, jeux en ligne.", "Moyen"],
      ["Quel protocole sécurise les échanges sur le web ?", ["FTP", "TLS/SSL (via HTTPS)", "SMTP", "ICMP"], 1, "TLS chiffre et authentifie le flux HTTP : on parle de HTTPS, indispensable pour les formulaires et l'authentification.", "Facile"],
      ["Combien de couches compte le modèle OSI ?", ["4", "5", "7", "9"], 2, "7 couches : physique, liaison, réseau, transport, session, présentation, application. Le modèle TCP/IP en regroupe 4.", "Moyen"],
      ["À quoi sert un routeur (plutôt qu'un commutateur/switch) ?", ["À connecter des appareils dans un même réseau local via les adresses MAC", "À relier des réseaux différents via les adresses IP", "À attribuer des noms de domaine", "À chiffrer le trafic"], 1, "Le switch travaille couche 2 (MAC, même réseau), le routeur couche 3 (IP, entre réseaux) et définit les tables de routage.", "Moyen"],
      ["Quel port est utilisé par SSH par défaut ?", ["21", "22", "80", "993"], 1, "22 pour SSH (et SFTP) ; 21 pour FTP, 80/443 pour HTTP/HTTPS, 993 pour l'IMAPS.", "Facile"],
      ["Que désigne 127.0.0.1 ?", ["L'adresse du routeur", "L'adresse de bouclage (localhost) : la machine elle-même", "Une adresse publique", "L'adresse de diffusion"], 1, "La plage 127.x.x.x sert à parler à soi-même : idéal pour tester un serveur sans passer par le réseau.", "Facile"],
      ["Le NAT permet de…", ["Chiffrer le trafic", "Traduire les adresses privées en adresse publique pour sortir sur Internet", "Attribuer des noms de domaine", "Vérifier les certificats"], 1, "Sans NAT, un foyer ne pourrait pas partager une seule adresse publique : c'est la box qui fait la traduction.", "Moyen"],
      ["Que fait DHCP ?", ["Résout les noms de domaine", "Attribue automatiquement une configuration IP (adresse, masque, passerelle)", "Chiffre les échanges", "Route les paquets entre réseaux"], 1, "Sans DHCP, chaque appareil serait à configurer à la main : c'est le serveur de la box qui distribue les baux IP.", "Facile"],
      ["À quoi sert la commande ping ?", ["Vérifier la connectivité avec une machine et mesurer son temps de réponse", "Lire un courrier électronique", "Ouvrir un port", "Scanner les vulnérabilités"], 0, "ping envoie des paquets ICMP echo : s'il répond, la machine est joignable et on mesure la latence.", "Facile"],
      ["Combien d'adresses exploitables dans un réseau /24 ?", ["256", "254", "255", "24"], 1, "2^8 = 256 adresses, moins l'adresse réseau et l'adresse de diffusion → 254 hôtes utilisables.", "Moyen"],
      ["Une WebSocket se distingue d'HTTP par…", ["L'absence de chiffrement", "Une connexion persistante et bidirectionnelle adaptée au temps réel", "Son port obligatoire 443", "Le fait de ne transmettre que du texte"], 1, "Après l'initialisation HTTP, la connexion reste ouverte : le serveur peut pousser des données (chat, jeux, cotations).", "Moyen"],
    ],
  },
  {
    name: "Linux & Shell",
    slug: "linux",
    icon: "🐧",
    color: "#06b6d4",
    difficulty: "Débutant",
    description: "Terminal, permissions, processus et redirections.",
    questions: [
      ["Quelle commande affiche le contenu d'un fichier ?", ["cat", "ls", "cd", "grep"], 0, "cat affiche le fichier en entier ; head et tail n'en montrent que le début ou la fin, moins verbeux pour les gros fichiers.", "Facile"],
      ["Que signifie chmod 755 sur un fichier ?", ["lecture pour tous, écriture pour personne", "le propriétaire lit/écrit/exécute, les autres lisent et exécutent", "supprime le fichier", "755 est une taille en octets"], 1, "7 = rwx (4+2+1) pour le propriétaire, 5 = r-x pour le groupe, 5 = r-x pour les autres.", "Moyen"],
      ["Comment afficher tous les fichiers (y compris cachés) ?", ["ls -a", "ls --hidden-pure", "ls -h", "dir /a"], 0, "ls -la combine les fichiers cachés (commençant par .) et le détail des permissions.", "Facile"],
      ["Pour devenir administrateur temporairement :", ["su -", "sudo", "admin on", "root --now"], 1, "sudo exécute une commande avec les droits du superutilisateur, tracé dans les journaux. su ouvre une session root complète (à éviter).", "Facile"],
      ["Un chemin absolu commence par…", ["./", "~/", "/ (racine)", "C:"], 2, "Le chemin absolu part de la racine du système de fichiers ; le chemin relatif part du répertoire courant.", "Facile"],
      ["Quelle commande liste les processus en cours ?", ["ls -p", "ps aux (ou top/htop)", "netstat", "df -h"], 1, "ps aux liste les processus, top/htop les montre en direct avec la consommation de ressources.", "Facile"],
      ["Que fait 'echo 'bonjour' > fichier.txt' ?", ["Ajoute le texte à la fin du fichier", "Écrase le fichier avec le texte", "Lit le fichier", "Crée un dossier"], 1, "> remplace le contenu ; >> ajoute à la fin. Piège classique de la ligne de commande !", "Moyen"],
      ["La commande 'grep' sert à…", ["chercher un motif dans des fichiers", "copier un fichier", "comprimer", "changer de dossier"], 0, "grep -i ignore la casse, -r descend dans les sous-dossiers, -n numérote les lignes : l'outil de recherche incontournable.", "Facile"],
      ["Que fait pwd ?", ["Change de dossier", "Affiche le répertoire courant", "Liste les droits", "Crée un dossier"], 1, "print working directory : indispensable pour savoir où l'on se trouve avant de manipuler des fichiers relatifs.", "Facile"],
      ["Que fait mkdir -p a/b/c ?", ["Supprime le dossier", "Crée les dossiers parents manquants sans erreur", "Crée un dossier vide unique", "Change les permissions"], 1, "Sans -p, mkdir échoue si a n'existe pas ; avec -p, il crée toute la chaîne et se tait si elle existe déjà.", "Moyen"],
      ["Que fait la barre verticale | (pipe) ?", ["Redirige vers un fichier", "Envoie la sortie d'une commande en entrée de la suivante", "Exécute deux commandes en parallèle", "Arrête une commande"], 1, "ls | grep .txt filtre la liste : c'est la force du shell, de petits outils spécialisés qui s'enchaînent.", "Facile"],
      ["chmod +x script.sh sert à…", ["Rendre le script exécutable", "Compresser le fichier", "Renommer le fichier", "Le chiffrer"], 0, "x = exécution (r = 4, w = 2, x = 1). Sans +x, ./script.sh renvoie « Permission denied ».", "Facile"],
      ["Que fait kill -9 ?", ["Redémarre la machine", "Force l'arrêt d'un processus qui ne répond plus", "Arrête proprement tous les processus", "Définit la priorité d'un programme"], 1, "SIGKILL ne peut pas être ignoré : à réserver aux processus bloqués, car aucune fermeture propre (fichiers, mémoire) n'est faite.", "Moyen"],
      ["Différence entre df -h et du -sh ?", ["Aucune", "df montre l'espace libre des partitions, du la taille d'un dossier ou d'un fichier", "df liste les processus en cours", "df affiche les permissions"], 1, "df (disk free) répond « la partition est-elle pleine ? », du (disk usage) « quel dossier pèse le plus ? ».", "Moyen"],
      ["Que représente le caractère ~ ?", ["Le dossier racine", "Le dossier personnel de l'utilisateur connecté", "Le dossier temporaire", "Le dossier .git"], 1, "~/Documents part donc vers /home/toi/Documents : un chemin absolu et personnel.", "Facile"],
    ],
  },
  {
    name: "Cybersécurité",
    slug: "cyber",
    icon: "🔒",
    color: "#ef4444",
    difficulty: "Intermédiaire",
    description: "Menaces, bonnes pratiques, authentification et chiffrement.",
    questions: [
      ["Le phishing consiste à…", ["craquer un mot de passe par force brute", "usurper une identité pour soutirer des informations", "scanner les ports d'un serveur", "chiffrer des données"], 1, "Un faux e-mail ou site imite un tiers de confiance pour voler identifiants ou données bancaires. La vérification de l'expéditeur reste la meilleure défense.", "Facile"],
      ["Une attaque par force brute consiste à…", ["tester systématiquement des combinaisons", "envoyer des paquets volumineux", "exploiter une faille de type XSS", "voler un certificat"], 0, "On essaie tout jusqu'à trouver le bon mot de passe : le seuil de débit et l'authentification à deux facteurs le rendent inefficace.", "Facile"],
      ["Le meilleur atout contre le vol de mot de passe ?", ["Le mot de passe le plus court", "Un gestionnaire de mots de passe : longueur + unicité par service", "Le même mot de passe partout", "Un post-it"], 1, "Un gestionnaire génère et retient des mots de passe uniques et longs : si un site est fuité, les autres comptes restent sûrs.", "Moyen"],
      ["L'authentification à deux facteurs ajoute…", ["une seconde preuve (code, appli, empreinte)", "un mot de passe plus long", "un certificat SSL", "un captcha"], 0, "Même si le mot de passe est volé, le second facteur (TOTP, clé physique, push) bloque l'intrus.", "Facile"],
      ["Une faille XSS permet…", ["d'exécuter du JavaScript dans le navigateur d'une autre personne", "de chiffrer la base de données", "d'intercepter le trafic réseau sans cryptage", "de tester les mots de passe"], 0, "La défense : échapper l'entrée utilisateur et configurer un en-tape Content-Security-Policy.", "Moyen"],
      ["HTTPS chiffre…", ["uniquement le mot de passe", "les données transitant entre le client et le serveur", "le contenu du disque dur", "les e-mails"], 1, "Le chiffrement porte sur la connexion : le contenu stocké côté serveur, lui, doit être protégé séparément (et haché pour les mots de passe).", "Moyen"],
      ["Un ransomware…", ["vole discrètement les données", "chiffre les fichiers et demande une rançon", "ralentit le processeur", "bloque les ports"], 1, "Défense : sauvegardes hors ligne (3-2-1), mises à jour et cloisonnement du réseau.", "Moyen"],
      ["Un mot de passe est-il chiffré ou haché en base ?", ["Chiffré et réversible", "Haché : on ne peut que re-vérifier, jamais le relire", "Stocké en clair", "Compressé"], 1, "On hache (avec un algorithme lent comme bcrypt/scrypt et un sel) pour pouvoir vérifier sans jamais pouvoir remonter au mot de passe d'origine.", "Moyen"],
      ["Chiffrement symétrique et asymétrique se distinguent par…", ["une même clé pour chiffrer et déchiffrer, contre une clé publique et une clé privée", "deux algorithmes identiques", "un chiffrement lettre par lettre", "le fait que l'un chiffre des fichiers seulement"], 0, "Le symétrique est rapide mais sa clé doit être secrète (d'où son échange délicat) ; l'asymétrique résout ce problème d'échange de clés.", "Moyen"],
      ["L'ingénierie sociale consiste à…", ["casser un chiffrement", "manipuler l'humain pour obtenir une information ou un accès", "scanner un réseau", "créer un faux certificat"], 1, "Le maillon faible est souvent la personne : faux support, faux patron pressé, fausse alerte. La vérification en est la parade.", "Facile"],
      ["Pourquoi appliquer rapidement les mises à jour de sécurité ?", ["Pour gagner de la place sur le disque", "Parce qu'elles corrigent des failles connues, déjà exploitées par les attaquants", "Pour changer de navigateur", "Elles sont obligatoires au format"], 1, "Les failles publiées sont scannées en quelques heures : un système non patché est une porte ouverte (WannaCry a visé une faille déjà corrigée).", "Facile"],
      ["La règle 3-2-1 des sauvegardes prévoit…", ["3 sauvegardes sur le même disque", "3 copies, 2 supports différents, 1 copie hors site", "3 mots de passe", "3 serveurs en ligne"], 1, "Elle survit au vol, à l'incendie et au rançongiciel : une sauvegarde connectée peut être chiffrée en même temps que le reste.", "Moyen"],
      ["Une faille zero-day est…", ["découverte depuis longtemps et corrigée", "exploitée avant même que le correctif n'existe", "un type de virus", "un test de sécurité"], 1, "« zéro jour » = le développeur n'a eu aucun temps pour préparer un correctif : on se protège alors par cloisonnement et détection.", "Difficile"],
      ["L'attribut HttpOnly d'un cookie…", ["le rend accessible en JavaScript", "interdit tout accès JavaScript et limite le vol de session", "le chiffre automatiquement", "le supprime après usage"], 1, "Même si un script est injecté, il ne peut pas lire document.cookie : c'est la défense de base contre le vol de jeton.", "Moyen"],
      ["Le verrouillage de compte après plusieurs tentatives échouées sert à…", ["simplifier la connexion", "ralentir les attaques par force brute", "mémoriser le mot de passe", "chiffrer le compte"], 1, "Associé à la notification et au double facteur, il rend l'exploration automatique inefficace : l'attaquant se fait repérer.", "Facile"],
    ],
  },
  {
    name: "Algorithmes",
    slug: "algo",
    icon: "🧮",
    color: "#22c55e",
    difficulty: "Avancé",
    description: "Complexité, structures de données et stratégies de résolution.",
    questions: [
      ["Quelle est la complexité d'une recherche par dichotomie dans un tableau trié ?", ["O(1)", "O(log n)", "O(n)", "O(n log n)"], 1, "À chaque étape, on divise l'espace de recherche par deux : log₂(n) comparaisons suffisent pour 1 million d'éléments (~20).", "Moyen"],
      ["Complexité moyenne du tri rapide (quicksort) ?", ["O(n²)", "O(n log n)", "O(n)", "O(log n)"], 1, "En moyenne O(n log n) ; le pire cas O(n²) survient sur un tableau déjà trié avec un mauvais pivot (d'où le pivot aléatoire).", "Moyen"],
      ["Quelle structure suit le principe LIFO (dernier arrivé, premier sorti) ?", ["La file (queue)", "La pile (stack)", "Le tableau trié", "La file de priorité"], 1, "Pile : ajouter/retirer au même bout (undo, récursion, parcours DFS). File : FIFO, idéale pour les travaux à traiter dans l'ordre (BFS).", "Facile"],
      ["Dans une récursion, qu'est-ce qui garantit la terminaison ?", ["Le mot de passe", "Une condition d'arrêt (cas de base) décroissant", "Le try/catch", "Le framework"], 1, "Sans condition de base, l'appel récursif s'enchaîne jusqu'au débordement de pile (RangeError: maximum call stack size exceeded).", "Moyen"],
      ["Une boucle imbriquée sur un tableau n*n produit une complexité…", ["O(n)", "O(n²)", "O(log n)", "O(2^n)"], 1, "Chaque opération extérieure déclenche n opérations intérieures : n × n = n². À éviter sur de grands volumes.", "Facile"],
      ["O(2^n) décrit une croissance…", ["constante", "linéaire", "logarithmique", "exponentielle"], 3, "Exponentielle : +1 de n double le travail. Le sous-ensembles, c'est 2^n — d'où la programmation dynamique.", "Moyen"],
      ["Quelle structure pour un parcours en largeur (BFS) ?", ["La pile", "La file", "Un tableau non ordonné", "Un arbre binaire"], 1, "BFS explore les voisins d'abord : la file maintient l'ordre. DFS, lui, utilise la pile (ou la récursion).", "Moyen"],
      ["Que fait la dichotomie sur données TRIÉES ?", ["Parcourt tout le tableau", "Compare au milieu puis écarte la moitié inutile", "Tri les données", "Supprime les doublons"], 1, "D'où l'importance du tri préalable : payer O(n log n) une fois vaut le coût si la recherche est répétée.", "Facile"],
      ["Accéder à tab[i] coûte…", ["O(1)", "O(n)", "O(log n)", "O(n log n)"], 0, "Un tableau indexé est adressable directement en mémoire : la position se calcule, rien à parcourir.", "Facile"],
      ["Le parcours en profondissement (DFS) utilise…", ["une file", "une pile ou la récursion", "un tableau trié", "un index"], 1, "DFS plonge au bout d'une branche avant de revenir en arrière : la pile (ou l'appel récursif) gère le retour en arrière.", "Facile"],
      ["Dans une liste chaînée, accéder au i-ème élément coûte…", ["O(1)", "O(n)", "O(log n)", "O(1) si le tableau est trié"], 1, "Pas d'accès direct : il faut suivre les liens un par un. En revanche, l'insertion en tête reste O(1).", "Moyen"],
      ["Meilleur cas du tri par insertion ?", ["O(n²)", "O(n)", "O(log n)", "O(1)"], 1, "Sur un tableau déjà trié, chaque élément se place en une seule comparaison → O(n). Son pire cas reste O(n²).", "Moyen"],
      ["Accès moyen dans un tableau associatif (HashMap) ?", ["O(1)", "O(n)", "O(log n)", "O(n²)"], 0, "Le hachage calcule directement l'emplacement ; le pire cas O(n) n'apparaît qu'avec de très nombreuses collisions.", "Moyen"],
      ["Un algorithme glouton (greedy)…", ["explore toutes les combinaisons", "fait le choix localement optimal à chaque étape", "est toujours optimal", "utilise forcément de la récursion"], 1, "Rapide et simple, mais pas toujours optimal globalement (problème du sac à dos) : à valider cas par cas.", "Difficile"],
      ["Une boucle qui divise le volume par deux à chaque tour est en…", ["O(1)", "O(n)", "O(log n)", "O(n²)"], 2, "Diviser par deux en continu, c'est la dichotomie : 1 000 000 d'éléments tiennent en seulement ~20 tours.", "Moyen"],
    ],
  },
  {
    name: "Debug & Bonnes pratiques",
    slug: "debug",
    icon: "🐞",
    color: "#ec4899",
    difficulty: "Intermédiaire",
    description: "Lire une erreur, isoler un bug et écrire du code robuste.",
    questions: [
      ["Le premier réflexe face à un bug inconnu est…", ["Réécrire tout le projet", "Reproduire le bug et inspecter l'état (console/debugger)", "Supprimer le code fautif", "Changer de framework"], 1, "Un bug reproductible est un bug résoluble : isole la cause, affiche les valeurs intermédiaires, puis corrige.", "Facile"],
      ["« undefined is not a function » indique généralement que…", ["Le serveur est hors ligne", "La méthode appelée n'existe pas (typo, import manquant, résultat undefined)", "Il manque un point-virgule", "La base est verrouillée"], 1, "Vérifie l'import, l'orthographe de la propriété, et que la variable n'est pas undefined avant l'appel.", "Moyen"],
      ["« Cannot read properties of null (reading 'x') » signifie…", ["x n'existe pas", "On accède à une propriété sur null : l'objet est introuvable", "La clé x est trop longue", "Erreur de CSS"], 1, "Cas typique : un élément DOM introuvable ou une réponse API ratée. Le optional chaining (obj?.x) évite le plantage.", "Moyen"],
      ["Une erreur CORS affichée par le navigateur vient…", ["d'un problème de serveur distant bloqué par la politique du navigateur", "d'un mot de passe erroné", "d'un fichier .env manquant", "d'un échec de build"], 0, "Côté navigateur, le serveur doit renvoyer Access-Control-Allow-Origin. En développement, on passe souvent par un proxy Next.js.", "Moyen"],
      ["Pourquoi 0.1 + 0.2 === 0.3 est-il false ?", ["Erreur du navigateur", "La représentation flottante (IEEE 754) perd des décimales", "Le type n'est pas bon", "Syntaxe à remplacer"], 1, "On compare avec un epsilon : Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON.", "Difficile"],
      ["Copier un objet imbriqué avec {...obj} donne…", ["une copie profonde complète", "une copie superficielle : les objets imbriqués restent partagés", "une copie impossible", "undefined"], 1, "Pour une vraie copie profonde : structuredClone(obj) (natif) ou JSON.parse(JSON.stringify(obj)) avec ses limites.", "Moyen"],
      ["Côté React, un composant qui boucle sur ses re-rendus provient souvent de…", ["setState appelé directement dans le corps du rendu", "un useEffect avec dépendances manquantes", "des deux", "d'un style inline"], 2, "Mettre l'appel dans un useEffect avec des dépendances correctes, ou protéger l'effet avec une condition d'arrêt.", "Difficile"],
      ["Que signifie l'erreur HTTP 403 ?", ["Page introuvable", "Accès refusé (authentifié mais sans droits)", "Erreur interne du serveur", "Requête mal formée"], 1, "401 = tu n'es pas identifié, 403 = identifié, mais non autorisé pour cette ressource.", "Moyen"],
      ["Le mot-clé debugger sert à…", ["déboguer automatiquement le code", "mettre en pause l'exécution pour inspecter les variables", "corriger les erreurs tout seul", "afficher les erreurs en production"], 1, "Placé dans le code, il ouvre le débogueur du navigateur à cet endroit : on avance ensuite instruction par instruction.", "Facile"],
      ["Que fait un bloc try/catch ?", ["empêche toute erreur d'exister", "intercepte une erreur pour éviter le plantage du programme", "affiche les journaux", "teste la base de données"], 1, "On capture l'erreur, on informe l'utilisateur proprement, et on peut journaliser le détail pour le diagnostic.", "Facile"],
      ["Le bloc finally s'exécute…", ["seulement si tout va bien", "dans tous les cas, succès ou erreur compris", "seulement en cas d'erreur", "jamais avec un return"], 1, "C'est l'endroit idéal pour fermer une connexion, libérer un fichier ou arrêter un indicateur de chargement.", "Moyen"],
      ["Un test unitaire vérifie…", ["l'ensemble du site", "une fonction ou un composant isolément, avec des entrées connues", "les performances réseau", "le design des pages"], 1, "Petit et rapide, il se lance à chaque modification : c'est lui qui protège des régressions en continu.", "Facile"],
      ["Un linter (ESLint) sert à…", ["exécuter le code", "signaler le code suspect avant même l'exécution", "minifier les fichiers", "compiler TypeScript"], 1, "Variables inutilisées, ==oublié, promesses non attrapées : les défauts sont signalés à l'écriture, pas en production.", "Moyen"],
      ["L'intérêt de TypeScript est de…", ["accélérer le code à l'exécution", "détecter les erreurs de type à la compilation", "remplacer les tests", "styliser le code"], 1, "Les types ne changent rien à l'exécution : ils attrapent une mauvaise clé ou un paramètre manquant avant même de lancer l'app.", "Facile"],
      ["Que signifie une erreur HTTP 500 ?", ["ressource introuvable", "erreur interne du serveur", "requête malformée", "accès refusé"], 1, "500 = le serveur a planté (souvent une exception non gérée).404 est côté client, 403 un refus d'autorisation.", "Facile"],
    ],
  },
];

async function main() {
  console.log("🌱 Seed Académie Quiz IT…");

  // — Comptes de démonstration —
  const accounts = [
    { email: "admin@quiz-it.fr", name: "Admin", role: "ADMIN", password: "admin1234" },
    { email: "demo@quiz-it.fr", name: "Demo", role: "USER", password: "demo1234" },
  ];

  for (const a of accounts) {
    await prisma.user.upsert({
      where: { email: a.email },
      update: { role: a.role },
      create: {
        email: a.email,
        name: a.name,
        role: a.role,
        passwordHash: hashPassword(a.password),
      },
    });
  }

  // — Thèmes + questions —
  for (const t of THEMES) {
    const theme = await prisma.theme.upsert({
      where: { slug: t.slug },
      update: {
        name: t.name,
        icon: t.icon,
        color: t.color,
        difficulty: t.difficulty,
        description: t.description,
      },
      create: {
        name: t.name,
        slug: t.slug,
        icon: t.icon,
        color: t.color,
        difficulty: t.difficulty,
        description: t.description,
      },
    });

    // Remplacement complet des questions de ce thème (idempotent)
    await prisma.question.deleteMany({ where: { themeId: theme.id } });

    await prisma.question.createMany({
      data: t.questions.map(([statement, choices, answerIndex, explanation, difficulty]) => ({
        themeId: theme.id,
        statement,
        choices: JSON.stringify(choices),
        answerIndex,
        explanation,
        difficulty,
      })),
    });

    console.log(`  ${t.icon} ${t.name} : ${t.questions.length} questions`);
  }

  const total = await prisma.question.count();
  console.log(`\n✅ Terminé — ${total} questions en base.`);
  console.log("   👤 demo@quiz-it.fr / demo1234");
  console.log("   🛠  admin@quiz-it.fr / admin1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
