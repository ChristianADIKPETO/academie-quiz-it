# 🎓 Académie Quiz IT

> Plateforme de quiz pour réviser et tester ses connaissances en informatique.
> Projet de portfolio inspiré des plateformes de e-learning type *Quiz Santé*.

**Stack :** Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · Prisma 6 · SQLite

---

## ✨ Fonctionnalités

- 🧠 **10 thèmes, 150 questions** : HTML/CSS, JavaScript, React, SQL, Git, Réseau, Linux, Cybersécurité, Algorithmes, Debug
- 💡 **Mode Apprentissage** : correction + explication après chaque réponse (avec 🔊 lecture à voix haute)
- ⏱️ **Mode Examen** : chronomètre global, note finale uniquement
- 🎲 **Grand Mix** : tirage toutes catégories
- 🎮 **Salle de jeux** : 4 mini-jeux — Quiz des Champions, **Le Mot Mystère** (pendu IT, 92 mots), **Trouvez l'intrus** (31 groupes, joker), **Pourquoi Docteur ?** (40 cartes Q/R écoutables)
- 🎊 **Célébration** : confettis + message vocal à la fin d'un bon score (Web Speech API, zéro dépendance)
- ⭐ **Cahier de réussites** : 7 stickers à débloquer en jouant (localStorage)
- 🤖 **Mascotte « Bot Sourire »** : conseils aléatoires, lien vers les jeux
- 📇 **Flashcards** : cartes recto/verso, mode « réponds d'abord de tête »
- 📊 **Mon parcours** : statistiques, maîtrise par thème, historique
- 🎓 **Certificats** : débloqués automatiquement dès 80 % (avec code unique)
- 🏆 **Classement** : podium et tableau des joueurs
- 🛠️ **Back-office** : créer / modifier / supprimer des questions + import JSON en masse
- 🔐 **Auth maison** : sessions en cookie httpOnly, mots de passe hachés (scrypt)
- 🔐 **Mode enseignant** : le back-office est en plus verrouillé par un code secret (`prof2026`, dans `src/components/AdminGate.tsx`)
- 🌙 Thème clair/sombre, responsive mobile, raccourcis clavier

---

## 🚀 Démarrage

```bash
npm install          # dépendances
npm run db:push      # crée le fichier prisma/dev.db
npm run db:seed      # charge les thèmes, questions et comptes de démo
npm run dev          # http://localhost:3000
```

### Comptes de démonstration

| Rôle | E-mail | Mot de passe |
|---|---|---|
| Étudiant | `demo@quiz-it.fr` | `demo1234` |
| Administrateur | `admin@quiz-it.fr` | `admin1234` |

---

## 📜 Commandes

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm run start` | Serveur de production |
| `npm run db:push` | Synchronise le schéma Prisma |
| `npm run db:seed` | Insère le contenu de démonstration |
| `npm run db:reset` | **Réinitialise** la base et recharge tout |

---

## 🗂️ Architecture

```
├─ prisma/
│  ├─ schema.prisma        # User, Session, Theme, Question, Attempt, Answer, Favorite, Certificate
│  └─ seed.ts              # 10 thèmes + 150 questions + comptes
├─ src/
│  ├─ app/                  # Pages (App Router)
│  │  ├─ page.tsx           # Accueil + catalogue
│  │  ├─ quiz/[slug]/       # Écran de quiz (thème ou "mix")
│  │  ├─ jeux/              # Salle de jeux (menu + records + stickers)
│  │  │  ├─ mot-mystere/    # Pendu informatique
│  │  │  ├─ intrus/         # Trouvez l'intrus
│  │  │  └─ pourquoi/       # Cartes « Pourquoi Docteur ? »
│  │  ├─ flashcards/        # Cartes recto/verso
│  │  ├─ classement/        # Leaderboard
│  │  ├─ mon-parcours/      # Progression, certificats
│  │  ├─ admin/             # Back-office (rôle ADMIN + code secret)
│  │  └─ api/               # Routes REST
│  ├─ components/
│  │  ├─ QuizPlayer.tsx     # Lecteur de quiz
│  │  ├─ games/             # MotMystere, TrouveIntrus, PourquoiDocteur
│  │  ├─ AdminGate.tsx      # Cadenas « mode enseignant »
│  │  ├─ Mascotte.tsx       # Bot flottant (conseils)
│  │  └─ Nav, Flashcards, AdminPanel
│  ├─ data/games.ts         # Mots, groupes d'intrus, cartes Q/R
│  └─ lib/                  # db, auth, admin, quiz,
│                           # confetti, speech, records, stickers
├─ docs/guide-utilisation.html   # Source du guide PDF
└─ Guide-Academie-Quiz-IT.pdf    # Guide d'utilisation complet
```

## 🔌 API REST

| Méthode | Route | Rôle |
|---|---|---|
| POST | `/api/auth/register` | Créer un compte |
| POST | `/api/auth/login` | Connexion |
| POST | `/api/auth/logout` | Déconnexion |
| GET | `/api/quiz?slug=&count=` | Tirage de questions |
| POST | `/api/attempts` | Enregistrer une tentative (score recalculé **côté serveur**) |
| GET | `/api/attempts` | Historique |
| GET/POST | `/api/favorites` | Favoris « à revoir » |
| GET/POST | `/api/admin/questions` | CRUD (ADMIN) |
| PUT/DELETE | `/api/admin/questions/:id` | Modifier / supprimer (ADMIN) |
| POST | `/api/admin/import` | Import JSON en masse (ADMIN) |

---

## 📦 Déploiement

1. Push sur **GitHub** (`.env` et `prisma/dev.db` sont ignorés)
2. Import sur **Vercel**
3. Base **PostgreSQL** gratuite (Neon / Supabase) → remplacer `provider = "sqlite"` par `postgresql` dans `schema.prisma`
4. Variables d'env : `DATABASE_URL`, `AUTH_SECRET`
5. `npx prisma db push && npm run db:seed` puis changer le mot de passe admin

---

## 🛠️ Dépannage

| Problème | Solution |
|---|---|
| `npm n'est pas reconnu` | Utilisez `npm.cmd`, ou `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| `Prisma Client non généré` | `npx prisma generate` |
| Page « Aucune question » | `npm run db:push && npm run db:seed` |
| Port 3000 occupé | `npm run dev -- -p 3001` |
| Redirection `/login` en boucle | Vérifiez que les cookies sont autorisés |

---

## 📖 Guide complet

Le PDF **`Guide-Academie-Quiz-IT.pdf`** à la racine détaille l'installation,
l'utilisation, l'architecture, l'API, le déploiement et le dépannage.

---

*Projet pédagogique indépendant — réalisé à des fins de portfolio.*
