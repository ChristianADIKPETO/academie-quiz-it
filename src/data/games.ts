/**
 * Données des jeux de l'Académie Quiz IT.
 * Inspirées de la « Salle de Jeux » du modèle Dr Sourire, adaptées à l'informatique.
 */

/* ——————————————————————————————————————————————
   1. LE MOT MYSTÈRE (pendu IT)
   Mot · Indice · Catégorie
—————————————————————————————————————————————— */
export type WordEntry = [word: string, hint: string, category: string];

export const WORDS: WordEntry[] = [
  ["REACT", "Bibliothèque UI créée par Facebook", "Front-end"],
  ["VUE", "Framework progressif inspiré d'AngularJS", "Front-end"],
  ["WEBPACK", "Bundleur de modules pour le navigateur", "Outils"],
  ["TYPESCRIPT", "JavaScript avec des types statics", "Langages"],
  ["JAVASCRIPT", "Langage né en 10 jours en 1995", "Langages"],
  ["PYTHON", "Langage surnommé d'après un groupe de comiques", "Langages"],
  ["KOTLIN", "Langage officiel d'Android", "Langages"],
  ["GITHUB", "Plus grand git forge au monde", "Git"],
  ["MERGE", "Fusionner deux branches", "Git"],
  ["COMMIT", "Enregistrer une version du code", "Git"],
  ["BRANCH", "Ligne parallèle de développement", "Git"],
  ["REBASE", "Rejouer ses commits sur une autre branche", "Git"],
  ["DOCKER", "Bocal qui isole une application", "DevOps"],
  ["KUBERNETES", "Orchestrateur de conteneurs (K8s)", "DevOps"],
  ["JENKINS", "Serveur d'intégration continue", "DevOps"],
  ["TERRAFORM", "Infrastructure décrite en code", "DevOps"],
  ["POSTGRES", "Système de bdd très répandu", "Bases de données"],
  ["MYSQL", "Moteur de bdd créé par Widenius", "Bases de données"],
  ["MONGODB", "Base documentaire (NoSQL)", "Bases de données"],
  ["INDEX", "Structure qui accélère une recherche", "Bases de données"],
  ["TRIGGER", "Routine déclenchée par un événement SQL", "Bases de données"],
  ["JOINTURE", "Assembler deux tables (JOIN)", "Bases de données"],
  ["ALGORITHME", "Suite finie d'instructions pour résoudre un problème", "Algorithmes"],
  ["RÉCURSION", "Une fonction qui s'appelle elle-même", "Algorithmes"],
  ["DICHOTOMIE", "Recherche qui divise l'espace par deux", "Algorithmes"],
  ["TABLEAU", "Structure à accès par index", "Algorithmes"],
  ["PROMISE", "Objet représentant une valeur future", "Asynchrone"],
  ["ASYNC", "Mot-clé des fonctions non bloquantes", "Asynchrone"],
  ["FETCH", "API native pour récupérer des données", "Asynchrone"],
  ["BUNDLE", "Regroupement de fichiers en un seul", "Outils"],
  ["TERMINAL", "Ligne de commande en noir", "Outils"],
  ["PIPELINE", "Chaîne d'étapes de build et de test", "DevOps"],
  ["VPN", "Tunnel privé à travers Internet", "Réseau"],
  ["FIREWALL", "Mur qui filtre le trafic", "Cybersécurité"],
  ["RANSOMWARE", "Malware qui chiffre et demande rançon", "Cybersécurité"],
  ["PHISHING", "Hameçonnage par faux message", "Cybersécurité"],
  ["HASH", "Empreinte irréversible d'un contenu", "Cybersécurité"],
  ["COOKIE", "Petit fichier stocké par le navigateur", "Web"],
  ["CACHE", "Mémoire de stockage rapide", "Web"],
  ["HTTPS", "HTTP sécurisé par TLS", "Web"],
  ["API", "Interface de programmation entre services", "Web"],
  ["FRAMEWORK", "Squelette de code réutilisable", "Concepts"],
  ["COMPILATEUR", "Traduit le code en langage machine", "Concepts"],
  ["VARIABLE", "Boîte qui retient une valeur", "Concepts"],
  ["FONCTION", "Bloc de code réutilisable avec un nom", "Concepts"],
  ["BOUCLE", "Répétition tant qu'une condition est vraie", "Concepts"],
  ["DEBUG", "Chasse au bug dans le code", "Concepts"],
  ["REFACTORING", "Réécrire sans changer le comportement", "Concepts"],
  ["ACCESSIBILITÉ", "Le web pour tous, même au lecteur d'écran", "Web"],
  ["RESPONSIVE", "Un design qui s'adapte aux écrans", "Front-end"],
  ["TAG", "Marqueur d'une version dans l'historique", "Git"],
  ["LINUX", "Noyau libre créé par Linus Torvalds", "Système"],
  ["SHELL", "Interpréteur de commandes", "Système"],
  ["PROCESSUS", "Programme en cours d'exécution", "Système"],
  ["FICHIER", "Donnée stockée sur le disque", "Système"],
  ["Binaire", "Base 2, que des 0 et des 1", "Concepts"],
  ["ÉVÉNEMENT", "Signal que le navigateur déclenche", "Web"],
  ["PSEUDO", "Sélecteur CSS avec état (hover…)", "Front-end"],
  ["GRID", "Mise en page en deux dimensions", "Front-end"],
  ["SQL", "Langage des bases relationnelles", "Bases de données"],
  ["NOSQL", "Base sans tables relationnelles", "Bases de données"],
  ["HTML", "Balises qui structurent une page", "Front-end"],
  ["CSS", "Feuille de style qui habille la page", "Front-end"],
  ["AJAX", "Mettre à jour une page sans la recharger", "Asynchrone"],
  ["CALLBACK", "Fonction rappelée quand une tâche est terminée", "Asynchrone"],
  ["NODEJS", "Runtime JavaScript côté serveur", "Outils"],
  ["NPM", "Registre de paquets de Node.js", "Outils"],
  ["VITE", "Bundler de développement ultra-rapide", "Outils"],
  ["ESLINT", "Linter qui repère le code suspect", "Outils"],
  ["PRETTIER", "Formate le code tout seul", "Outils"],
  ["FORK", "Copie d'un dépôt sur son propre compte", "Git"],
  ["PATCH", "Petite correction appliquée au code", "Git"],
  ["CONFLIT", "Deux versions du même fichier à résoudre", "Git"],
  ["ANSIBLE", "Outil de configuration automatisée", "DevOps"],
  ["NGINX", "Serveur web et reverse proxy", "DevOps"],
  ["TABLE", "Structure de données à lignes et colonnes", "Bases de données"],
  ["WHERE", "Clause SQL qui filtre les lignes", "Bases de données"],
  ["ALIAS", "Raccourci de nom dans une requête", "Bases de données"],
  ["FILE", "Structure FIFO : premier arrivé, premier servi", "Algorithmes"],
  ["ARBRE", "Structure hiérarchique de nœuds", "Algorithmes"],
  ["GRAPHE", "Sommets reliés par des arêtes", "Algorithmes"],
  ["DIJKSTRA", "Algorithme des plus courts chemins", "Algorithmes"],
  ["SESSION", "Période d'activité d'un utilisateur connecté", "Web"],
  ["TOKEN", "Jeton d'authentification temporaire", "Cybersécurité"],
  ["SALT", "Aléatoire ajouté avant le hachage d'un mot de passe", "Cybersécurité"],
  ["DISQUE", "Support de stockage physique", "Système"],
  ["THREAD", "Fil d'exécution au sein d'un processus", "Système"],
  ["KERNEL", "Noyau du système d'exploitation", "Système"],
  ["PACKET", "Unité de données transmise sur le réseau", "Réseau"],
  ["ROUTEUR", "Appareil qui relie deux réseaux", "Réseau"],
  ["IPV6", "Nouvelle génération d'adresses (128 bits)", "Réseau"],
  ["JSON", "Format léger d'échange de données", "Web"],
];

/* ——————————————————————————————————————————————
   2. TROUVEZ L'INTRUS
   4 éléments vont ensemble, 1 est l'intrus.
—————————————————————————————————————————————— */
export type IntruderGroup = {
  category: string;
  intruder: string;
  others: string[];
  why: string;
};

export const INTRUDERS: IntruderGroup[] = [
  { category: "Langages de programmation", intruder: "CSS", others: ["Python", "Java", "C++", "Ruby"], why: "CSS est un langage de style, pas de programmation." },
  { category: "Frameworks front-end", intruder: "Docker", others: ["React", "Vue", "Svelte", "Angular"], why: "Docker est un outil de conteneurisation, pas un framework UI." },
  { category: "Bases de données", intruder: "Nginx", others: ["MySQL", "PostgreSQL", "MongoDB", "SQLite"], why: "Nginx est un serveur web, pas une base de données." },
  { category: "Commandes Git", intruder: "npm", others: ["git push", "git pull", "git clone", "git commit"], why: "npm est le gestionnaire de paquets de Node.js." },
  { category: "Ports réseau", intruder: "3006", others: ["21", "22", "80", "443"], why: "21/22/80/443 sont des ports standards (FTP/SSH/HTTP/HTTPS)." },
  { category: "Menaces de sécurité", intruder: "Cache", others: ["Phishing", "Ransomware", "XSS", "Keylogger"], why: "Le cache est une mémoire, pas une menace." },
  { category: "Types de fichiers web", intruder: ".exe", others: [".html", ".css", ".js", ".json"], why: ".exe est un exécutable Windows." },
  { category: "Structures de données", intruder: "Tableur", others: ["Pile", "File", "Tableau", "Liste chaînée"], why: "Un tableur est une application, pas une structure de données." },
  { category: "Outils de dev", intruder: "Photoshop", others: ["VS Code", "Git", "Docker", "Postman"], why: "Photoshop est un outil de design graphique." },
  { category: "Concepts JavaScript", intruder: "Padding", others: ["Closure", "Prototype", "Callback", "Hoisting"], why: "Le padding est une propriété CSS." },
  { category: "Algorithmes de tri", intruder: "Dijkstra", others: ["Tri rapide", "Tri par fusion", "Tri bulle", "Tri par insertion"], why: "Dijkstra est un algorithme de plus court chemin." },
  { category: "Services cloud", intruder: "Wi-Fi", others: ["AWS", "Azure", "GCP", "Heroku"], why: "Wi-Fi est un réseau local sans fil." },
  { category: "Protocoles", intruder: "JPEG", others: ["HTTP", "FTP", "SMTP", "TCP"], why: "JPEG est un format de compression d'image." },
  { category: "Moteurs de requêtes", intruder: "Babel", others: ["Google", "Bing", "DuckDuckGo", "Brave"], why: "Babel est un compilateur de JavaScript." },
  { category: "Systèmes d'exploitation", intruder: "Chrome", others: ["Windows", "Linux", "macOS", "Android"], why: "Chrome est un navigateur (souvent sous un OS…)." },
  { category: "Langages de style", intruder: "PHP", others: ["CSS", "Sass", "Tailwind", "LESS"], why: "PHP est un langage côté serveur." },
  { category: "Git distant", intruder: "stash", others: ["origin", "upstream", "fork", "clone"], why: "stash met de côté des modifications en local." },
  { category: "Éléments d'un formulaire", intruder: "border", others: ["input", "select", "textarea", "button"], why: "border est une propriété CSS de mise en forme." },
  { category: "Outils de conteneurs", intruder: "Jira", others: ["Docker", "Podman", "LXC", "containerd"], why: "Jira est un outil de gestion de projets." },
  { category: "HTTP", intruder: "200 OK", others: ["404", "500", "403", "301"], why: "200 est une réussite, les autres sont des erreurs ou redirections." },
  { category: "Données structurées", intruder: "MP3", others: ["JSON", "XML", "CSV", "YAML"], why: "MP3 est un format audio." },
  { category: "Noyaux / moteurs", intruder: "Figma", others: ["V8", "SpiderMonkey", "JavaScriptCore", "Hermes"], why: "Figma est une application de design." },
  { category: "Frameworks back-end", intruder: "Sass", others: ["Express", "Django", "Laravel", "Spring"], why: "Sass est un préprocesseur de styles CSS." },
  { category: "Types primitifs JavaScript", intruder: "Array", others: ["string", "number", "boolean", "undefined"], why: "Array est un objet, pas un primitif." },
  { category: "Erreurs HTTP côté client", intruder: "500", others: ["400", "401", "404", "429"], why: "500 est une erreur interne du serveur, pas du client." },
  { category: "Systèmes de gestion de bases", intruder: "Apache", others: ["MySQL", "PostgreSQL", "Oracle", "MariaDB"], why: "Apache est un serveur web, pas un moteur de base de données." },
  { category: "Outils de test", intruder: "ESLint", others: ["Jest", "Vitest", "Cypress", "Mocha"], why: "ESLint est un linter : il analyse le code sans l'exécuter." },
  { category: "Protocoles de messagerie", intruder: "HTTP", others: ["SMTP", "IMAP", "POP3", "MIME"], why: "HTTP sert à transférer des pages web, pas des courriers." },
  { category: "Outils de versionning", intruder: "Docker", others: ["Git", "SVN", "Mercurial", "Perforce"], why: "Docker gère des conteneurs, pas l'historique du code." },
  { category: "Propriétés CSS", intruder: "href", others: ["color", "margin", "display", "border-radius"], why: "href est un attribut HTML, pas une propriété CSS." },
];

/* ——————————————————————————————————————————————
   3. POURQUOI DOCTEUR ? (mode explication)
   Question · Réponse courte · Détail
————————————————————————————————————————————── */
export type WhyEntry = {
  cat: string;
  q: string;
  a: string;
  det: string;
};

export const WHY: WhyEntry[] = [
  { cat: "web", q: "Pourquoi appelle-t-on ça « navigateur » ?", a: "Parce qu'on navigue sur le web.", det: "Comme un navigateur maritime qui explore des routes, le navigateur explore les pages du web en suivant des liens (URL) d'un serveur à l'autre." },
  { cat: "web", q: "Pourquoi une page a-t-elle besoin d'un serveur ?", a: "Quelqu'un doit stocker et envoyer le fichier.", det: "Le serveur est un ordinateur toujours allumé qui détient les fichiers du site et les envoie à ta demande, comme un libraire qui va chercher le livre en réserve." },
  { cat: "web", q: "Pourquoi les images sont-elles lourdes ?", a: "Elles contiennent des millions de points de couleur.", det: "Chaque pixel est une information. Une photo de 4K en contient 8 millions ! On compresse pour réduire le poids sans trop perdre en qualité." },
  { cat: "js", q: "Pourquoi JavaScript s'appelle-t-il Java ?", a: "Un coup de marketing de 1995.", det: "Java était déjà populaire. Le nom fut choisi pour rassurer, alors que les deux langages n'ont presque rien en commun." },
  { cat: "js", q: "Pourquoi 0.1 + 0.2 !== 0.3 ?", a: "Les ordinateurs comptent en binaire.", det: "0.1 n'a pas de représentation exacte en base 2 (comme 1/3 en décimal). La somme dérive légèrement : on compare donc avec une tolérance (epsilon)." },
  { cat: "js", q: "Pourquoi dit-on que JavaScript est asynchrone ?", a: "Il ne bloque pas pendant les attendes.", det: "Plutôt qu'attendre une réponse du réseau, il enregistre un rappel et continue de travailler. Quand la réponse arrive, la tâche est enfilée dans la file des événements." },
  { cat: "js", q: "Pourquoi les promesses existent-elles ?", a: "Pour écrire l'asynchrone de façon lisible.", det: "Une promesse représente une valeur future : .then() enchaîne, .catch() attrape les erreurs, et async/await rend le code aussi linéaire que du synchrone." },
  { cat: "git", q: "Pourquoi commit-on souvent ?", a: "Chaque commit est un point de sauvegarde.", det: "Un historique fin permet d'expliquer les changements, d'isoler une régression et de revenir en arrière sans tout perdre. « Commiter tôt, commiter souvent »." },
  { cat: "git", q: "Pourquoi crée-t-on des branches ?", a: "Pour expérimenter sans casser le principal.", det: "Une branche est une ligne de travail parallèle : tu peux essayer une idée, et ne fusionner que si elle fonctionne." },
  { cat: "git", q: "Pourquoi un conflit survient-il ?", a: "Deux personnes ont modifié la même ligne.", det: "Git ne devine pas ce que tu voulais dire : il te montre les deux versions et te demande de choisir ou de combiner." },
  { cat: "bdd", q: "Pourquoi indexer une colonne ?", a: "Pour ne pas tout parcourir.", det: "Sans index, le moteur lit toute la table. Avec un index (type dictionnaire/tri dichotomique), il saute directement au bon endroit — au prix d'un peu plus de place et de lenteur à l'écriture." },
  { cat: "bdd", q: "Pourquoi hacher les mots de passe ?", a: "Pour ne jamais les stocker en clair.", det: "Un hachage est à sens unique : même la base fuitée, on ne peut pas remonter au mot de passe. On ajoute un sel pour éviter les tables de correspondance." },
  { cat: "bdd", q: "Pourquoi faire des jointures ?", a: "Pour éviter de dupliquer les données.", det: "On garde chaque information à sa place et on relie les tables par une clé : une modification à un seul endroit se propage partout." },
  { cat: "algo", q: "Pourquoi diviser pour régner ?", a: "Résoudre un gros problème en plus petits.", det: "Une recherche dichotomique coupe le problème par deux à chaque étape : 1 million d'éléments ne demandent que ~20 comparaisons." },
  { cat: "algo", q: "Pourquoi la récursion doit-elle s'arrêter ?", a: "Sinon la pile déborde.", det: "Sans cas de base, la fonction s'appelle indéfiniment jusqu'à épuiser la mémoire d'appels. Chaque appel occupe une place dans la pile." },
  { cat: "securite", q: "Pourquoi HTTPS est-il devenu obligatoire ?", a: "Pour chiffrer les échanges.", det: "Sans chiffrement, un réseau malveillant peut lire les mots de passe et les cartes bancaires. HTTPS chiffre avec TLS et authentifie le site grâce au certificat." },
  { cat: "securite", q: "Pourquoi un mot de passe long est-il mieux ?", a: "La complexité se devine, la longueur non.", det: "Une machine teste des milliards de combinaisons à la seconde : 12 caractères aléatoires sont infiniment plus durs à casser qu'un mot de passe « Complexe!2026 » devinable." },
  { cat: "securite", q: "Pourquoi le phishing marche-t-il ?", a: "Il joue sur l'émotion et l'urgence.", det: "Un faux message imite un tiers de confiance pour te faire cliquer. La défense : vérifier l'expéditeur, ne jamais cliquer à la hâte, taper soi-même l'adresse." },
  { cat: "react", q: "Pourquoi React a-t-il besoin d'une clé ?", a: "Pour reconnaître chaque élément.", det: "Entre deux rendus, React compare les listes : la clé lui indique quelle ligne a bougé, modifié ou disparu. Avec l'index, il se trompe quand l'ordre change." },
  { cat: "react", q: "Pourquoi ne pas modifier l'état directement ?", a: "React ne verrait aucun changement.", det: "React compare l'ancien et le nouveau objet par référence : il faut en créer un autre pour déclencher le re-rendu, et il garde l'historique des états." },
  { cat: "react", q: "Pourquoi le Virtual DOM ?", a: "Calculer un minimum de modifications.", det: "Plutôt que de toucher à des centaines de nœuds, React compare deux arbres en mémoire (diffing) et n'applique que la différence : c'est la réconciliation." },
  { cat: "reseau", q: "Pourquoi le DNS existe-t-il ?", a: "Les humains préfèrent les noms.", det: "On retient « example.com » mais les machines parlent en adresses IP. Le DNS est l'annuaire qui traduit l'un dans l'autre." },
  { cat: "reseau", q: "Pourquoi TCP et UDP coexistent-ils ?", a: "Pas besoin le même partout.", det: "TCP garantit la livraison (pages, fichiers) ; UDP est léger et rapide (jeux, vidéo, DNS) quand perdre un paquet n'est pas grave." },
  { cat: "systeme", q: "Pourquoi Linux domine-t-il les serveurs ?", a: "Gratuit, stable, scriptable.", det: "Il consomme peu, tourne des mois sans redémarrage et se pilote entièrement en ligne de commande — idéal pour des milliers de machines." },
  { cat: "systeme", q: "Pourquoi un processus consomme de la RAM ?", a: "Il a besoin d'espace pour travailler.", det: "Variables, piles et tampons occupent de la mémoire. Quand elle manque, le système libère ou tue des processus (OOM killer)." },
  { cat: "web", q: "Pourquoi dit-on que le HTML est « sémantique » ?", a: "Parce qu'il décrit le sens du contenu.", det: "<header>, <nav>, <article> ou <footer> racontent au navigateur et au lecteur d'écran à quoi sert chaque zone. Un simple <div> ne dit rien." },
  { cat: "web", q: "Pourquoi séparer le HTML du CSS ?", a: "Changer l'apparence sans toucher au contenu.", det: "Le HTML décrit, le CSS habille : on peut ainsi retravailler tout le design d'un site en modifiant un seul fichier, et servir un thème clair ou sombre." },
  { cat: "js", q: "Pourquoi les closures sont-elles utiles ?", a: "Elles gardent une mémoire vivante.", det: "Une fonction créée dans une autre conserve les variables de son environnement : c'est le principe du compteur privé, du cache et de nombreuses APIs (setTimeout, debounce)." },
  { cat: "js", q: "Pourquoi préférer let à var ?", a: "Sa portée est limitée au bloc.", det: "var est hissé (hoisting) jusqu'à la fonction et déborde des blocs ; let et const restent dans les accolades où ils sont écrits : moins de surprises." },
  { cat: "js", q: "Pourquoi existe-t-il l'événement DOMContentLoaded ?", a: "Attendre que le HTML soit prêt à être manipulé.", det: "Le script peut s'exécuter avant la fin du balisage : sans cet événement, document.querySelector ne trouverait pas encore les éléments." },
  { cat: "js", q: "Pourquoi JSON n'accepte-t-il pas les commentaires ?", a: "C'est un format d'échange, pas du code.", det: "JSON doit rester parsable partout, dans tous les langages : la moindre virgule en trop ou un commentaire casserait la lecture." },
  { cat: "react", q: "Pourquoi React affiche-t-il un avertissement sur les clés ?", a: "Parce qu'une clé instable brouille les listes.", det: "Avec l'index comme clé, un élément inséré au début réutilise la clé d'un autre : React met à jour le mauvais nœud et l'état local part au mauvais endroit." },
  { cat: "git", q: "Pourquoi faire des petits commits ?", a: "Chaque changement reste réversible.", det: "Un commit = une idée. Trouver l'origine d'un bug se fait en bisectant quelques commits, au lieu de fouiller un monolithe de 900 lignes." },
  { cat: "git", q: "Pourquoi écrire un message de commit clair ?", a: "L'avenir te remerciera.", det: "Le message raconte le pourquoi, pas le quoi (le diff montre déjà le quoi). Dans six mois, c'est lui qui t'expliquera la décision prise." },
  { cat: "bdd", q: "Pourquoi normaliser une base de données ?", a: "Éviter les doublons et les incohérences.", det: "On range chaque information à un seul endroit et on la relie par clé : un changement d'adresse se fait à un seul endroit et se propage partout." },
  { cat: "bdd", q: "Pourquoi un mot de passe doit-il être unique ?", a: "Une fuite ne doit pas ouvrir toutes les portes.", det: "Les pirates tentent les identifiants volés sur tous les sites : un mot de passe réutilisé transforme une simple fuite en intrusion généralisée." },
  { cat: "algo", q: "Pourquoi éviter les boucles imbriquées ?", a: "Le coût explose en carré.", det: "Deux boucles sur 1 000 éléments, c'est 1 000 000 d'itérations. En passant à 10 000, on atteint 100 millions : d'où l'intérêt des structures indexées." },
  { cat: "securite", q: "Pourquoi se méfier du Wi-Fi public ?", a: "Le réseau n'est pas sous ton contrôle.", det: "Un faux point d'accès peut intercepter les échanges non chiffrés. Sur ce type de réseau, HTTPS est vital — et mieux vaut éviter les comptes sensibles." },
  { cat: "reseau", q: "Pourquoi HTTPS ajoute-t-il un peu de latence ?", a: "La poignée de main TLS coûte des allers-retours.", det: "Avant la première donnée, client et serveur négocient le chiffrement et vérifient le certificat. Ensuite la connexion reste ouverte (session réutilisée)." },
  { cat: "systeme", q: "Pourquoi redémarre-t-on après une mise à jour ?", a: "Pour charger le nouveau noyau ou les bibliothèques en mémoire.", det: "Les fichiers modifiés sur disque ne remplacent pas, d'eux-mêmes, ceux déjà chargés en RAM : le redémarrage garantit que tout tourne en version neuve." },
];

/** Jeu : nombre de questions par partie */
export const GAME_ROUNDS = { quiz: 10, intruder: 10, word: 5 } as const;
