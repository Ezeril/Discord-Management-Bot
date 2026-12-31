<div align="center">

# 🛡️ Discord Management Bot

Un bot Discord de gestion open source, en français : modération, tickets, anti-raid, giveaways et commandes fun.

Personnalisation centralisée dans `config.js`, avec giveaways et messages de bienvenue réglables directement sur Discord (`+gconfig`, `+welcome`).

[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A5%2018.17-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![discord.js](https://img.shields.io/badge/discord.js-v14-5865F2?logo=discord&logoColor=white)](https://discord.js.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-bienvenues-brightgreen.svg)](#-contribuer)

[Fonctionnalités](#-fonctionnalités) •
[Installation](#-installation) •
[Configuration](#%EF%B8%8F-configuration) •
[Commandes](#-commandes) •
[Tickets](#-système-de-tickets) •
[Giveaways](#-système-de-giveaways) •
[Bienvenue](#-bienvenue-et-départ) •
[Anti-raid](#-anti-raid--anti-spam) •
[Données](#-données) •
[FAQ](#-dépannage)

</div>

---

## ✨ Fonctionnalités

| Fonctionnalité | Description |
|---|---|
| 🛡️ Modération | Ban, kick, mute, mute temporaire, avertissements persistants, purge, gestion des pseudos, logs de modération |
| 🎫 Tickets | Panel à bouton, formulaire, validation par le staff optionnelle, prise en charge, ajout/retrait de membres |
| 🎉 Giveaways | Participation par bouton, plusieurs gagnants, fin automatique, nouveau tirage, annulation, rôles requis ou interdits, annonce et MP aux gagnants, reprise après redémarrage |
| 👋 Bienvenue / départ | Messages d'arrivée et de départ en embed ou en texte, MP au nouveau membre, réglables avec `+welcome` |
| 🚨 Anti-raid | Détection d'arrivées massives, lockdown automatique avec restauration exacte des permissions, filtre de comptes récents |
| 🤖 Anti-spam | Détection des messages identiques et des mass-mentions, timeout automatique, staff exempté |
| 👑 Administration | Lock/unlock, slowmode, gestion des rôles, sondages, constructeur d'embed interactif, blacklist du bot |
| 🎮 Fun | 8ball, compatibilité amoureuse, affiche WANTED, pierre-feuille-ciseaux, blagues |
| 🎨 Personnalisation | Couleurs des embeds standards, nom du bot, footer, emojis, statut rotatif, textes des tickets, des giveaways et de la bienvenue dans `config.js` |
| ⚙️ Réglages par commande | `+gconfig` (giveaways) et `+welcome` (bienvenue / départ) modifient l'apparence, les messages et les règles sans toucher à `config.js` ni redémarrer |
| 💾 Persistance | Données JSON sur disque : avertissements, tickets, giveaways et réglages faits par commande |
| 📖 Aide dynamique | Menu `+help` généré automatiquement depuis les commandes chargées |

> ℹ️ Les couleurs, textes, boutons, images et règles des giveaways se règlent dans le bloc `giveaways` de `config.js`, ou directement sur Discord avec `+gconfig`. Voir [Personnaliser les giveaways](#-personnaliser-les-giveaways).

---

## 📋 Prérequis

- [Node.js](https://nodejs.org) 18.17 ou plus récent, LTS recommandé.
- Un compte Discord et une application sur le [Developer Portal](https://discord.com/developers/applications).
- Un dossier `data/` accessible en écriture et conservé entre les redémarrages et les redéploiements.

> 💾 Le stockage JSON est prévu pour une seule instance du bot. Plusieurs instances ne doivent pas écrire simultanément dans les mêmes fichiers.

---

## 🚀 Installation

### 1. Récupérer le projet

```bash
git clone https://github.com/Ezeril/Discord-Management-Bot.git
cd Discord-Management-Bot
npm install
```

### 2. Créer le bot sur Discord

1. Va sur le [Developer Portal](https://discord.com/developers/applications) → New Application.
2. Onglet Bot → Reset Token → copie le token.
3. Toujours dans l'onglet Bot, active ces deux Privileged Gateway Intents :
   - ✅ Server Members Intent
   - ✅ Message Content Intent

> ℹ️ Le bot n'a pas besoin de Presence Intent.

### 3. Renseigner le token

```bash
cp .env.example .env
```

Ouvre `.env` et remplace la valeur :

```env
TOKEN=ton_token_ici
```

> ⚠️ Ne publie jamais ton `.env`. Il est exclu par le `.gitignore`. Si ton token a fuité, régénère-le immédiatement avec Reset Token.

### 4. Inviter le bot

Remplace `TON_CLIENT_ID`, disponible dans General Information → Application ID, dans ce lien :

```text
https://discord.com/oauth2/authorize?client_id=TON_CLIENT_ID&scope=bot&permissions=1099914406998
```

Ce lien demande les permissions utilisées par le bot : voir les salons, envoyer des messages, gérer les messages, intégrer des liens, joindre des fichiers, lire l'historique, ajouter des réactions, expulser, bannir, gérer les pseudos, gérer les rôles, gérer les salons et exclure temporairement des membres.

> 💡 Dans Paramètres du serveur → Rôles, place le rôle du bot au-dessus des rôles qu'il doit pouvoir modérer ou attribuer.

### 5. Configurer puis lancer

```bash
npm run check   # Optionnel : vérifie config.js, .env, commandes et événements
npm start       # Démarre le bot
```

En développement, `npm run dev` relance le bot automatiquement à chaque modification via nodemon.

Le système de giveaways est initialisé depuis `index.js` :

```js
giveaways.init(client);
```

Il reprend les concours sauvegardés après la connexion du bot, sans avoir besoin d'exécuter une commande.

---

## ⚙️ Configuration

La configuration générale se trouve dans [`config.js`](config.js), entièrement commenté. Redémarre le bot après chaque modification.

Les giveaways et les messages de bienvenue peuvent aussi être réglés sur Discord avec `+gconfig` et `+welcome`, sans redémarrage. Ces réglages remplacent les valeurs des blocs `giveaways` et `welcome` de `config.js`, qui servent de valeurs par défaut.

La durée, le nombre de gagnants et le lot d'un giveaway sont définis lors de sa création.

### 🎨 Changer les couleurs des embeds

```js
colors: {
  main:    '#5865F2',   // Couleur principale : aide, informations...
  success: '#57F287',   // ✅ Succès
  error:   '#ED4245',   // ❌ Erreurs
  warning: '#FEE75C',   // ⚠️ Avertissements
  ban:     '#ED4245',   // Logs de ban
  // Voir config.js pour la liste complète.
}
```

Format : hexadécimal `#RRGGBB`.

```js
colors: {
  main: '#9B59B6',
  info: '#9B59B6',
  success: '#2ECC71',
  // ...
}
```

> ℹ️ Ces options s'appliquent aux embeds utilisant `utils/embed.js`. Les couleurs des giveaways se règlent à part, dans `giveaways.colors` ou avec `+gconfig`.

### 🏷️ Changer le nom du bot dans les embeds

```js
botName: 'Mon Super Bot',
developer: 'MonPseudo',

embeds: {
  footerText: '{botName} -  Serveur officiel',
  footerIcon: 'https://exemple.com/logo.png',
  timestamp: true,
  showBotThumbnail: true,
  helpBannerUrl: '',
}
```

Variables du footer : `{botName}`, `{developer}`.

Une valeur vide pour `footerIcon` désactive l'icône.

### 📊 Changer le statut du bot

```js
presence: {
  status: 'online', // online | idle | dnd
  rotationSeconds: 15,
  activities: [
    { name: '{prefix}help | {botName}', type: 'Playing' },
    { name: '{members} membres', type: 'Watching' },
  ],
},
```

Variables disponibles : `{prefix}`, `{botName}`, `{members}`, `{servers}`.

Types : `Playing`, `Watching`, `Listening`.

### 📚 Toutes les options

| Section | Clé | Description |
|---|---|---|
| Identité | `prefix` | Préfixe des commandes : `+` par défaut |
| Identité | `botName`, `developer` | Nom du bot et du développeur |
| Embeds | `embeds.*` | Footer, icône, timestamp, miniature, bannière |
| Couleurs | `colors.*` | Couleurs des embeds standards, logs, tickets et sondages |
| Emojis | `emojis.*` | Emojis des titres d'embeds |
| Statut | `presence.*` | Statut, activités rotatives, délai de rotation |
| Sécurité | `security.allowedGuilds` | Liste blanche de serveurs : `[]` autorise tous les serveurs |
| Salons | `channels.modLogs` | Salon des logs de modération |
| Salons | `channels.antiRaidLogs` | Salon des alertes anti-raid/spam |
| Modération | `moderation.*` | Raison par défaut, MP aux sanctionnés, délai de suppression du purge |
| Anti-raid | `antiRaid.*` | Seuils, fenêtres, durées et sanctions |
| Tickets | `tickets.*` | Validation, salon des demandes, rôles staff, catégorie, textes du panel et du formulaire |
| Bienvenue | `welcome.*` | Salons, style, titres, messages, couleurs, images des messages d'arrivée et de départ, MP : valeurs par défaut de `+welcome` |
| Giveaways | `giveaways.*` | Couleurs, bouton, textes de l'embed, messages, gagnants, durées, rôles, salon, mention, MP : valeurs par défaut de `+gconfig` |
| Commandes | `disabledCommands` | Désactive des commandes précises, par exemple `['wanted', 'say']` ; `about` ne peut pas être désactivée |
| Commandes | `disabledCategories` | Désactive une catégorie entière, par exemple `['Fun']` ou `['Giveaway']` |

### 🎉 Désactiver les commandes giveaway

Pour désactiver toutes les commandes de cette catégorie :

```js
disabledCategories: ['Giveaway'],
```

Pour désactiver seulement certaines commandes :

```js
disabledCommands: ['gstart', 'greroll'],
```

Ajoute ces valeurs à tes listes existantes si elles contiennent déjà d'autres commandes ou catégories.

> ℹ️ Désactiver les commandes n'annule pas les giveaways déjà enregistrés et n'arrête pas leur vérification automatique. Pour annuler un concours, utilise `+gcancel` avant de désactiver la commande.

### 🔒 Bot privé ou public ?

- Bot public : laisse `security.allowedGuilds: []`.
- Bot privé : liste les IDs de tes serveurs. Le bot quittera automatiquement les autres.

```js
security: {
  allowedGuilds: ['123456789012345678'],
},
```

> 🔎 Pour récupérer un ID : Discord → Paramètres → Avancés → Mode développeur, puis clic droit sur un salon, serveur, rôle ou message → Copier l'identifiant.

---

## 📜 Commandes

Le préfixe par défaut est `+`, modifiable dans `config.js`.

Les arguments entre `<>` sont obligatoires ; ceux entre `[]` sont optionnels.

Partout où un `<membre>` est demandé, tu peux utiliser une mention ou un ID.

Tape `+help` pour le menu interactif ou `+help <commande>` pour le détail.

Les tableaux ci-dessous affichent les commandes sans préfixe.

### 🛡️ Modération

| Commande | Alias | Permission requise | Description |
|---|---|---|---|
| `ban <membre> [raison]` | | Bannir des membres | Bannit un membre |
| `unban <ID> [raison]` | | Bannir des membres | Débannit un utilisateur |
| `kick <membre> [raison]` | `expulser` | Expulser des membres | Expulse un membre |
| `mute <membre> [raison]` | | Exclure temporairement des membres | Timeout de 28 jours, maximum Discord |
| `tempmute <membre> <durée> [raison]` | `tmute` | Exclure temporairement des membres | Timeout temporaire : `30s`, `10m`, `2h`, `1d` |
| `unmute <membre>` | | Exclure temporairement des membres | Rend la parole |
| `warn <membre> <raison>` | | Exclure temporairement des membres | Ajoute un avertissement persistant |
| `warnings <membre>` | `warns` | Exclure temporairement des membres | Liste les avertissements |
| `clearwarns <membre>` | | Exclure temporairement des membres | Efface les avertissements |
| `purge <1-100>` | `clear` | Gérer les messages | Supprime des messages de moins de 14 jours |
| `nick <membre> [pseudo]` | `nickname`, `setnick` | Gérer les pseudos | Change ou réinitialise le pseudo |

### 👑 Administration

| Commande | Alias | Permission requise | Description |
|---|---|---|---|
| `lock` / `unlock` | | Gérer les salons | Verrouille / déverrouille le salon actuel |
| `unlock all` | | Gérer les salons | Lève le lockdown anti-raid et restaure les permissions d'origine |
| `slowmode <secondes>` | `sm` | Gérer les salons | Mode lent : 0 à 21600 secondes |
| `addrole <membre> <rôle>` | | Gérer les rôles | Ajoute un rôle |
| `delrole <membre> <rôle>` | | Gérer les rôles | Retire un rôle |
| `derank <membre>` | | Gérer les rôles | Retire tous les rôles hors rôles gérés |
| `embed` | | Gérer les messages | Constructeur d'embed interactif : titre, description, couleur, image |
| `sondage <question>` | `poll` | Gérer les messages | Sondage avec réactions 👍 🤷 👎 |
| `say <texte>` | `parle`, `repete` | Administrateur | Fait parler le bot |
| `welcome [option \| set \| reset \| test]` | `bienvenue`, `wconfig` | Gérer le serveur | Configure les messages de bienvenue et de départ |
| `blacklist <membre>` | `bl` | Administrateur | Interdit à un membre d'utiliser le bot |
| `unblacklist <membre>` | `unbl` | Administrateur | Retire un membre de la blacklist |

### 🎫 Tickets

| Commande | Alias | Permission requise | Description |
|---|---|---|---|
| `ticket` | | Administrateur | Envoie le panel d'ouverture de ticket |
| `close` | | Gérer les salons | Ferme le ticket actuel |
| `adduser <membre>` | `add` | Gérer les salons | Ajoute un membre au ticket |
| `removeuser <membre>` | `remove` | Gérer les salons | Retire un membre du ticket |
| `setticketmsg <message>` | `ticketmsg` | Administrateur | Message d'accueil personnalisé : multi-lignes, variable `{user}` |
| `setticketcategory <ID>` | `ticketcategory` | Administrateur | Catégorie où créer les tickets |

### 🎉 Giveaway

| Commande | Alias | Permission requise | Description |
|---|---|---|---|
| `gstart <durée> [gagnants] <lot>` | `giveawaystart` | Organisateur¹ | Lance un giveaway dans le salon actuel ou le salon par défaut |
| `gend <ID ou lien du message>` | `giveawayend` | Organisateur¹ | Termine un giveaway en cours et tire les gagnants |
| `greroll <ID ou lien du message>` | `giveawayreroll` | Organisateur¹ | Tire de nouveaux gagnants pour un giveaway terminé |
| `gcancel <ID ou lien du message>` | `giveawaycancel` | Organisateur¹ | Annule un giveaway en cours sans tirer de gagnants |
| `gconfig [option \| set \| reset \| apercu]` | `giveawayconfig`, `gsettings` | Gérer le serveur | Configure les giveaways sans modifier `config.js` |

¹ Par défaut : permission Gérer les messages. Si des rôles organisateurs sont définis (`+gconfig set organisateurs` ou `giveaways.hostRoleIds`), seuls ces rôles et les administrateurs peuvent gérer les giveaways.

Exemples :

```text
+gstart 10m Nitro Discord
+gstart 2h 3 Carte cadeau de 10 €
+gstart 7d 2 Accès VIP

+gend 1234567890123456789
+greroll 1234567890123456789
+gcancel 1234567890123456789

+gconfig
+gconfig set titre 🎁 Grand concours
+gconfig apercu
```

Sans nombre de gagnants, `+gstart` utilise le nombre par défaut (1, modifiable). Si le lot commence par un nombre, précise le nombre de gagnants : `+gstart 1h 1 100 Robux`.

Les commandes de gestion acceptent aussi le lien du message original :

```text
+gend https://discord.com/channels/ID_SERVEUR/ID_SALON/ID_MESSAGE
```

### ℹ️ Informations

| Commande | Alias | Description |
|---|---|---|
| `help [commande]` | `aide`, `h` | Menu d'aide interactif |
| `ping` | | Latence du bot et de l'API Discord |
| `botinfo` | `stats` | Statistiques du bot |
| `serverinfo` | `si`, `guildinfo` | Informations sur le serveur |
| `userinfo [membre]` | `ui`, `whois`, `memberinfo` | Informations sur un membre |
| `avatar [membre]` | `av`, `pfp` | Avatar en grand |
| `about` | `createur` | Crédits du créateur : portfolio, support et profil Discord |

### 🎮 Fun

| Commande | Alias | Description |
|---|---|---|
| `8ball <question>` | `ask` | Boule magique |
| `couple <membre> [membre]` | `love`, `amour` | Pourcentage de compatibilité |
| `wanted [membre]` | `recherche` | Affiche WANTED avec l'avatar du membre |
| `blague` | `joke`, `humour` | Affiche une blague aléatoire |
| `pfc <pierre\|feuille\|ciseaux>` | `shifumi`, `rps` | Joue à pierre-feuille-ciseaux contre le bot |

> ⚠️ Les commandes `+wanted` et `+blague` s'appuient sur des API tierces, respectivement Popcat et JokeAPI. Si l'une de ces API est indisponible, le bot affiche un message d'erreur. Tu peux désactiver les commandes concernées via `disabledCommands: ['wanted', 'blague']`.

---

## 🎫 Système de tickets

### Mise en place rapide

1. Crée un salon staff pour recevoir les demandes et copie son ID dans `tickets.requestChannelId`.
2. Ajoute les rôles de ton équipe dans `tickets.staffRoleIds` : ils verront automatiquement tous les tickets.
3. Redémarre le bot, puis tape `+ticket` dans le salon où le panel doit apparaître.
4. Utilise éventuellement `+setticketcategory <ID>` pour ranger les tickets et `+setticketmsg <message>` pour personnaliser l'accueil.

### Fonctionnement

```text
Membre clique sur le bouton → remplit le formulaire
        │
        ├─ requireApproval: true
        │      → demande envoyée au staff
        │      → ✅ Accepter / ❌ Refuser
        │
        └─ requireApproval: false
               → le ticket est créé immédiatement

Dans le ticket :
👋 Prendre en charge · 🔔 Rappeler le membre · 🔒 Fermer
```

- Un membre ne peut avoir qu'un seul ticket ouvert et une seule demande en attente.
- Les boutons de gestion nécessitent la permission Gérer les salons.
- Le message d'accueil peut contenir des retours à la ligne et la variable `{user}`.

---

## 🎉 Système de giveaways

### Créer un concours

Exécute la commande dans le salon où le giveaway doit être publié :

```text
+gstart 1h 2 Nitro Discord
```

Si un salon par défaut est défini (`+gconfig set salon #giveaways`), le concours y est publié quel que soit le salon où la commande est tapée. Si un rôle à mentionner est défini (`+gconfig set role-ping @Giveaways`), il est mentionné à l'annonce.

Par défaut, le bot publie un message contenant :

- Le lot.
- L'organisateur.
- Le nombre de gagnants prévu.
- Le nombre de participations enregistrées.
- La date de fin et un compte à rebours.
- Un bouton `Participer / Se retirer`.
- L'ID du message, une fois sa présentation actualisée.

Titre, description, couleurs, bouton, footer, image et format des dates sont personnalisables.

### Paramètres acceptés

| Paramètre | Limite par défaut | Réglage |
|---|---|---|
| Durée | Entre 10 secondes et 30 jours | `duree-min`, `duree-max` |
| Format de durée | Un entier positif suivi de `s`, `m`, `h` ou `d` | — |
| Nombre de gagnants | Entre 1 et 20, 1 si non précisé | `gagnants-defaut`, `gagnants-max` |
| Lot | Entre 1 et 500 caractères | — |

Exemples de durées valides : `30s`, `10m`, `2h`, `7d`.

Les formats composés comme `1h30m` ne sont pas acceptés.

### Participation

- Un clic sur le bouton enregistre la participation.
- Un deuxième clic retire la participation.
- La confirmation est privée.
- Chaque membre dispose d'une seule participation enregistrée par giveaway.
- Les participations sont refusées dès que la date de fin est atteinte, même si le tirage n'a pas encore été publié.
- Le compteur du message est actualisé lors de la vérification périodique, pas immédiatement à chaque clic.
- Si des rôles requis sont définis, il faut en avoir au moins un, ou tous selon `mode-roles`. Les membres ayant un rôle interdit ne peuvent pas participer.
- Se retirer reste toujours possible, même sans le rôle requis.

### Tirage et résultats

- Les bots et les membres ayant quitté le serveur sont exclus du tirage.
- Les rôles requis et interdits sont vérifiés une seconde fois au tirage : un membre qui a perdu le rôle requis, ou gagné un rôle interdit, est exclu.
- Un participant ne peut pas gagner plusieurs places dans un même tirage.
- Si le nombre de participants éligibles est inférieur au nombre de gagnants prévu, seuls les participants disponibles sont sélectionnés.
- Si aucun participant n'est éligible, le giveaway se termine sans gagnant.
- Les résultats sont affichés dans le message original, et un message de victoire est envoyé en réponse au concours pour notifier les gagnants.
- Si personne n'a participé, un message « aucun gagnant » est envoyé à la place.
- Si l'option est activée, chaque gagnant reçoit aussi un MP. Les MP fermés sont ignorés.
- Le message de victoire et les MP ne sont envoyés qu'une seule fois, et renvoyés automatiquement en cas d'erreur réseau.
- Le bouton est désactivé après la fin ou l'annulation.

> ℹ️ Le bot sélectionne les gagnants et publie le résultat. Il ne distribue pas automatiquement le lot.

### Terminer, refaire un tirage ou annuler

```text
+gend <ID ou lien du message>
```

Termine immédiatement un giveaway en cours et effectue le tirage.

```text
+greroll <ID ou lien du message>
```

Effectue un nouveau tirage pour un giveaway terminé. Tous les gagnants déjà sélectionnés lors des tirages précédents sont exclus.

Si aucun nouveau participant éligible ne reste, le nouveau tirage est refusé.

```text
+gcancel <ID ou lien du message>
```

Annule un giveaway en cours sans sélectionner de gagnants.

Ces commandes nécessitent la permission Gérer les messages, ou un rôle organisateur s'il en est défini. Elles ne peuvent gérer que les giveaways du serveur où elles sont exécutées.

### 🎨 Personnaliser les giveaways

Deux façons de personnaliser, qui peuvent se combiner :

| Méthode | Où | Redémarrage | Rôle |
|---|---|---|---|
| `config.js` | Bloc `giveaways` | Oui | Valeurs par défaut, toutes les options |
| `+gconfig` | Sur Discord | Non | Remplace les valeurs de `config.js` |

Si une option manque ou est invalide dans `config.js`, le bot utilise une valeur par défaut au lieu de planter.

#### Avec `+gconfig`

Nécessite la permission Gérer le serveur.

| Commande | Effet |
|---|---|
| `+gconfig` | Liste toutes les options et leur valeur actuelle (✏️ = modifiée avec `+gconfig`) |
| `+gconfig <option>` | Détail d'une option : valeur, variables, exemple |
| `+gconfig set <option> <valeur>` | Modifie une option |
| `+gconfig reset <option>` | Revient à la valeur de `config.js` |
| `+gconfig reset all` | Supprime tous les réglages faits avec `+gconfig` |
| `+gconfig apercu` | Affiche le rendu d'un giveaway en cours et terminé, sans rien publier |

Options disponibles :

| Groupe | Options |
|---|---|
| 🎨 Apparence | `couleur-encours`, `couleur-fini`, `couleur-annule`, `titre`, `titre-fini`, `titre-reroll`, `titre-annule`, `description`, `description-fin`, `footer`, `miniature`, `image`, `format-temps`, `format-date` |
| 🔘 Bouton | `bouton-emoji`, `bouton-texte`, `bouton-style` |
| 💬 Messages | `msg-victoire`, `msg-reroll`, `msg-aucun`, `msg-mp`, `msg-inscrit`, `msg-retire`, `msg-ping` |
| ⚙️ Règles | `gagnants-defaut`, `gagnants-max`, `duree-min`, `duree-max`, `mp-gagnants` |
| 👥 Rôles et salon | `organisateurs`, `roles-requis`, `mode-roles`, `roles-interdits`, `salon`, `role-ping` |

Exemples :

```text
+gconfig set couleur-encours #FF8800
+gconfig set bouton-style vert
+gconfig set bouton-emoji 🎁
+gconfig set description Lot : **{prize}**\nFin {timeLeft}
+gconfig set roles-requis @Membre @VIP
+gconfig set mode-roles tous
+gconfig set salon #giveaways
+gconfig set mp-gagnants non
+gconfig set image aucun
```

Formats des valeurs :

- Couleurs : `#RRGGBB`.
- Rôles : mentions ou IDs, séparés par des espaces. Salon : mention ou ID.
- Oui/non : `oui` ou `non`. Durées : `30s`, `10m`, `2h`, `7d`.
- Bouton : `bleu`, `gris`, `vert` ou `rouge`.
- Miniature : `bot`, `host` (avatar de l'organisateur), une URL ou `aucun`.
- Format des dates : `R` (relatif), `t`, `T`, `d`, `D`, `f`, `F`.
- Textes : les retours à la ligne sont conservés ; `\n` en ajoute un.
- `aucun` vide une option : emoji, image, miniature, rôle à mentionner, salon, messages.

Chaque valeur est vérifiée avant d'être enregistrée. Le bot prévient si le rôle à mentionner ne peut pas être mentionné, s'il lui manque des permissions dans le salon choisi ou si le nombre de gagnants par défaut dépasse le maximum.

Les réglages s'appliquent tout de suite, y compris aux giveaways en cours, à leur prochaine mise à jour (15 secondes au plus). Le rôle mentionné reste celui choisi au lancement du concours.

#### Variables des textes

| Texte | Variables |
|---|---|
| Titres, description, footer | `{prize}`, `{host}`, `{winnerCount}`, `{entries}`, `{timeLeft}`, `{endDate}`, `{id}`, `{botName}`, `{developer}`, `{prefix}` |
| Message de victoire / nouveau tirage | `{winner}`, `{prize}`, `{host}`, `{link}` |
| Message « aucun gagnant » | `{prize}`, `{host}`, `{link}` |
| MP aux gagnants | `{winner}`, `{prize}`, `{host}`, `{link}`, `{server}` |
| Mention à l'annonce | `{role}` |

#### Dans `config.js`

Le bloc `giveaways` contient toutes les options commentées, dont quelques-unes réglables seulement ici : libellés du bouton une fois terminé ou annulé, ligne « Gagnant(s) », lignes « aucun gagnant » et « annulé » de l'embed, messages de refus pour cause de rôle.

```js
giveaways: {
  colors: { active: '#5865F2', ended: '#57F287', cancelled: '#ED4245' },
  button: { emoji: '🎉', label: 'Participer / Se retirer', style: 'Primary' },
  defaultWinners: 1,
  maxWinners: 20,
  minDuration: '10s',
  maxDuration: '30d',
  hostRoleIds: [],
  requiredRoleIds: [],
  forbiddenRoleIds: [],
  defaultChannelId: '',
  pingRoleId: '',
  dmWinners: true,
  // Voir config.js pour la liste complète.
},
```

### Permissions du bot

Dans le salon du concours, le bot doit pouvoir :

- Voir le salon.
- Envoyer des messages.
- Intégrer des liens.
- Voir les anciens messages.

Ces permissions doivent rester disponibles jusqu'à la publication du résultat.

Pour que la mention du rôle notifie ses membres, le rôle doit être mentionnable, ou le bot doit avoir la permission Mentionner @everyone, @here et tous les rôles.

### Reprise après redémarrage

Le système sauvegarde les giveaways dans :

```text
data/giveaways.json
```

La sauvegarde contient notamment :

- Le serveur, le salon et le message du concours.
- L'organisateur et le lot.
- La date de fin.
- Le nombre de gagnants prévu.
- Les participants.
- L'état du concours : en cours, terminé ou annulé.
- Les gagnants actuels et l'historique des gagnants.
- Les mises à jour du message restant à publier.
- Les annonces de gagnants et MP restant à envoyer.

Après un redémarrage :

1. Le bot relit la sauvegarde.
2. Les participations enregistrées restent conservées.
3. La date de fin reste identique : la durée ne recommence pas à zéro.
4. Les concours en cours reprennent leur vérification automatique.
5. Les concours dont la date de fin est passée pendant l'arrêt sont traités après la reconnexion.
6. Les concours déjà terminés ne sont pas tirés une seconde fois automatiquement.

Si un résultat a été enregistré mais que sa publication a échoué, le bot réessaie de mettre à jour le message et d'envoyer l'annonce avec les mêmes gagnants.

> ⏱️ La vérification est exécutée toutes les 15 secondes. La publication peut prendre davantage de temps selon le nombre de participants, les autres concours à traiter ou la disponibilité de Discord.

### Limites du stockage

- Le dossier `data/` doit être conservé entre les redémarrages et les redéploiements.
- Une seule instance du bot doit utiliser cette sauvegarde.
- Supprimer le fichier fait perdre les données locales des concours.
- Supprimer le message ou le salon du concours empêche la mise à jour de son résultat sur Discord.
- Un fichier JSON illisible ou invalide provoque l'arrêt du démarrage, plutôt qu'une remise à zéro silencieuse des données.

Aucune base de données externe ni dépendance supplémentaire n'est nécessaire pour ce module.

---

## 👋 Bienvenue et départ

Le bot peut envoyer un message quand un membre rejoint ou quitte le serveur, et un MP au nouveau membre.

### Mise en place rapide

```text
+welcome set arrivee-salon #bienvenue
+welcome test
```

Les messages restent désactivés tant qu'aucun salon n'est défini. Le message de départ utilise le même salon que l'arrivée, sauf si `depart-salon` est défini.

Par défaut :

- **Arrivée** : embed vert « 👋 Bienvenue sur {server} ! » avec l'avatar du membre, le nombre de membres et une mention du membre au-dessus de l'embed, pour qu'il reçoive une notification.
- **Départ** : embed rouge « 😢 Au revoir » avec le nom du membre et le nombre de membres restants.

### Commande `+welcome`

Nécessite la permission Gérer le serveur.

| Commande | Effet |
|---|---|
| `+welcome` | Liste toutes les options, leur valeur actuelle et les alertes (salon manquant, permissions) |
| `+welcome <option>` | Détail d'une option : valeur, variables, exemple |
| `+welcome set <option> <valeur>` | Modifie une option |
| `+welcome reset <option>` | Revient à la valeur de `config.js` |
| `+welcome reset all` | Supprime tous les réglages faits avec `+welcome` |
| `+welcome test` | Affiche le rendu avec ton profil, sans rien publier ni mentionner |

Options disponibles :

| Groupe | Options |
|---|---|
| 👋 Arrivée | `arrivee`, `arrivee-salon`, `arrivee-style`, `arrivee-mention`, `arrivee-titre`, `arrivee-message`, `arrivee-couleur`, `arrivee-miniature`, `arrivee-image` |
| 😢 Départ | `depart`, `depart-salon`, `depart-style`, `depart-titre`, `depart-message`, `depart-couleur`, `depart-miniature`, `depart-image` |
| ⚙️ Général | `footer`, `mp`, `ignorer-bots` |

Exemples :

```text
+welcome set arrivee-message Salut {user} ! Tu es le membre n°{memberCount} 🎉\nPasse dire bonjour !
+welcome set arrivee-image https://exemple.com/banniere.png
+welcome set depart-salon #logs
+welcome set depart-style texte
+welcome set mp Bienvenue sur {server} ! Lis le règlement avant de discuter.
+welcome set arrivee non
```

Formats des valeurs :

- Oui/non : `oui` ou `non`. Salon : mention ou ID.
- Style : `embed` (message encadré) ou `texte` (message simple).
- Couleurs : `#RRGGBB`.
- Miniature : `avatar` (avatar du membre), `serveur` (icône du serveur), une URL ou `aucun`.
- Textes : les retours à la ligne sont conservés ; `\n` en ajoute un.
- `aucun` vide une option : titre, footer, image, MP, salon de départ.

Les réglages s'appliquent immédiatement, sans redémarrage.

### Variables

| Variable | Remplacée par |
|---|---|
| `{user}` | Mention du membre |
| `{username}` | Nom d'utilisateur |
| `{displayName}` | Nom affiché sur le serveur |
| `{userId}` | ID du membre |
| `{server}` | Nom du serveur |
| `{memberCount}` | Nombre de membres |
| `{createdAt}` | Âge du compte (« il y a 2 ans ») |
| `{botName}`, `{prefix}` | Nom du bot, préfixe des commandes |

> 💡 Pour le message de départ, préfère `{displayName}` ou `{username}` à `{user}` : la mention d'un membre qui a quitté le serveur peut s'afficher « @utilisateur inconnu ».

### Dans `config.js`

Le bloc `welcome` contient toutes les options commentées, qui servent de valeurs par défaut :

```js
welcome: {
  ignoreBots: true,
  footer: '{server} • {memberCount} membres',
  join: {
    enabled: true,
    channelId: '',        // '' = aucun message
    style: 'embed',       // 'embed' ou 'text'
    mention: true,
    title: '👋 Bienvenue sur {server} !',
    message: 'Salut {user}, bienvenue sur **{server}** !\n...',
    color: '#57F287',
    thumbnail: 'avatar',  // 'avatar', 'server', '' ou une URL
    image: '',
  },
  leave: {
    enabled: true,
    channelId: '',        // '' = même salon que l'arrivée
    // mêmes options que join, sans mention
  },
  dmMessage: '',          // '' = pas de MP
},
```

### Fonctionnement avec l'anti-raid

- Pendant un lockdown anti-raid, aucun message d'arrivée ni de départ n'est envoyé, pour ne pas souhaiter la bienvenue aux comptes d'un raid.
- Un compte expulsé ou banni par le filtre de comptes récents ne reçoit ni message de bienvenue ni message de départ.
- La bienvenue fonctionne aussi quand l'anti-raid est désactivé.
- Un membre banni ou expulsé par un modérateur déclenche le message de départ, comme un départ normal.

### Permissions du bot

Dans les salons d'arrivée et de départ, le bot doit pouvoir **voir le salon**, **envoyer des messages** et **intégrer des liens**. Sinon, `+welcome` affiche une alerte et la console indique `[WELCOME] ... non envoyé`.

---

## 🚨 Anti-raid & anti-spam

Configurable dans `antiRaid`. Mets `enabled: false` pour tout désactiver.

| Protection | Fonctionnement | Options |
|---|---|---|
| Détection de raid | X arrivées en Y secondes → lockdown de tous les salons textuels | `joinThreshold`, `joinTimeWindow`, `lockdownDuration` |
| Comptes récents | Kick ou ban des comptes plus jeunes que N jours | `minAccountAgeDays` : 0 désactive le filtre ; `newAccountAction` |
| Anti-spam | N messages identiques en Y secondes → messages supprimés et timeout | `spamThreshold`, `spamTimeWindow`, `spamTimeoutMinutes` |
| Mass-mention | Message avec trop de mentions → suppression et timeout | `massMentionThreshold`, `massMentionTimeoutMinutes` |

Points importants :

- 🔁 Le lockdown mémorise l'état de chaque salon avant de le verrouiller. À la fin, chaque salon retrouve ses permissions d'origine. Un salon d'annonces en lecture seule le reste. Cet état est sauvegardé sur disque : `+unlock all` fonctionne même après un redémarrage.
- 👮 Les membres avec Gérer les messages ou Administrateur sont ignorés par l'anti-spam et l'anti-mention.
- 📣 Renseigne `channels.antiRaidLogs` pour recevoir les alertes dans un salon.
- 👋 Pendant un lockdown, les messages de bienvenue et de départ sont suspendus.
- Les messages sans texte, comme les images seules, ne comptent pas comme du spam.

---

## 💾 Données

Le bot stocke ses données dans le dossier `data/`, sous forme de fichiers JSON créés automatiquement avec écriture atomique.

| Fichier | Contenu |
|---|---|
| `warns.json` | Avertissements par serveur et par membre |
| `mutes.json` | Mutes temporaires en cours |
| `blacklist.json` | Membres blacklistés |
| `ticketConfig.json` / `ticketCategory.json` | Message et catégorie de tickets par serveur |
| `lockdown.json` | État des salons pendant un lockdown |
| `giveaways.json` | Concours, participants, dates de fin, résultats et historique des gagnants |
| `guildSettings.json` | Réglages faits avec `+gconfig` (giveaways) et `+welcome` (bienvenue / départ) |

Ces fichiers sont ignorés par Git.

> ⚠️ Sauvegarde le dossier `data/` avant une mise à jour, un redéploiement ou un déménagement de serveur. Ne remplace pas `giveaways.json` par un fichier vide si tu souhaites conserver les concours.

La reprise des giveaways dépend du disque de l'hébergement. Un système de fichiers effacé lors d'un redéploiement ne permet pas de conserver ces données sans stockage persistant.

---

## 🧩 Ajouter ta propre commande

Crée un fichier dans `commands/<catégorie>/`. Il est chargé automatiquement et apparaît dans `+help` :

```js
// commands/fun/salut.js
const { PermissionFlagsBits } = require('discord.js');
const embed = require('../../utils/embed');

module.exports = {
  name: 'salut',               // Obligatoire.
  aliases: ['hello'],          // Optionnel.
  description: 'Dit bonjour.', // Affiché dans +help.
  usage: 'salut [@membre]',     // Sans le préfixe.
  category: 'Fun',             // Modération | Administration | Tickets | Giveaway | Info | Fun.
  cooldown: 3,                // Secondes ; défaut : 3.

  // userPerms: [PermissionFlagsBits.ManageMessages],
  // botPerms: [PermissionFlagsBits.SendMessages],

  async execute(message, args, client) {
    message.reply({
      embeds: [
        embed.success(
          'Salut !',
          `Bonjour ${message.author} 👋`
        ),
      ],
    });
  },
};
```

Utilitaires disponibles :

- `utils/embed.js` : `embed.success/error/warning/info/mod(titre, description)` et `embed.custom(couleur)`, qui respectent la configuration des embeds standards.
- `utils/permissions.js` : `resolveMember`, `resolveUser` et `replyIfBlocked` pour la résolution des membres et la hiérarchie des rôles.
- `utils/logger.js` : `modLog(...)` pour écrire dans le salon de logs.
- `utils/db.js` : accès aux données persistantes.
- `utils/giveaways.js` : sauvegarde des concours, gestion des participations, tirage, mise à jour des messages et reprise automatique. `getSettings(guildId)` renvoie les réglages des giveaways (`config.js` + `+gconfig`).
- `utils/welcome.js` : construction et envoi des messages d'arrivée et de départ, MP au nouveau membre. `getSettings(guildId)` renvoie les réglages (`config.js` + `+welcome`).
- `utils/guildSettings.js` : lecture et écriture des réglages faits par commande (`data/guildSettings.json`), réutilisable pour d'autres modules.

Les commandes `gend`, `greroll` et `gcancel` utilisent la fonction `managementCommand()` du module giveaway pour partager les validations et la gestion des erreurs.

---

## 🔧 Dépannage

<details>
<summary>Le bot est en ligne mais ne répond pas aux commandes</summary>

Vérifie que le Message Content Intent est activé dans le Developer Portal, que le bot peut voir et écrire dans le salon et que tu utilises le bon préfixe.

</details>

<details>
<summary>Erreur <code>Used disallowed intents</code> au démarrage</summary>

Active Server Members Intent et Message Content Intent dans l'onglet Bot du Developer Portal.

</details>

<details>
<summary>Erreur <code>TokenInvalid</code> / <code>Aucun TOKEN trouvé</code></summary>

Vérifie que le fichier s'appelle `.env`, et pas `.env.txt`, qu'il contient `TOKEN=...` sans espaces ni guillemets et que le token n'a pas été régénéré.

</details>

<details>
<summary>« Je ne peux pas bannir / rendre muet / modifier ce membre »</summary>

Le rôle du bot doit être au-dessus du rôle le plus haut du membre visé, dans Paramètres du serveur → Rôles.

Le propriétaire du serveur ne peut jamais être sanctionné.

</details>

<details>
<summary>Les demandes de tickets ne sont pas envoyées</summary>

Renseigne `tickets.requestChannelId` avec l'ID d'un salon que le bot peut voir, ou passe `tickets.requireApproval` à `false`.

</details>

<details>
<summary>Le bot quitte mes serveurs tout seul</summary>

Si `security.allowedGuilds` n'est pas vide, le bot quitte tous les serveurs absents de la liste.

Mets `[]` pour autoriser tous les serveurs.

</details>

<details>
<summary>Le bouton giveaway ne répond pas</summary>

Vérifie que `events/interactionCreate.js` importe `utils/giveaways.js` et appelle son gestionnaire avant celui des autres boutons :

```js
if (interaction.isButton()) {
  const handled = await giveaways.handleButton(interaction);

  if (handled) return;

  return await handleButton(interaction, client);
}
```

Vérifie aussi les logs du bot et la présence du concours dans `data/giveaways.json`.

</details>

<details>
<summary>Les giveaways ne reprennent pas après un redémarrage</summary>

Vérifie :

- Que `index.js` importe `utils/giveaways.js`.
- Que `giveaways.init(client)` est appelé au démarrage.
- Que `data/giveaways.json` existe toujours après le redémarrage.
- Que le bot peut lire et écrire dans `data/`.
- Que le fichier n'est pas remplacé lors du redéploiement.

La vérification s'exécute toutes les 15 secondes après la connexion. Le traitement peut prendre davantage de temps selon le nombre de participants.

</details>

<details>
<summary>Le giveaway est terminé mais le message n'a pas été mis à jour</summary>

Vérifie que le message original et son salon existent toujours.

Le bot doit conserver les permissions Voir le salon, Envoyer des messages, Intégrer des liens et Voir les anciens messages.

Consulte les erreurs `[GIVEAWAY UPDATE ...]` et `[GIVEAWAY CHECK ...]` dans la console.

Lorsqu'une mise à jour reste en attente, le bot la réessaie. Si le message ou le salon a été supprimé, il ne peut pas y publier le résultat.

</details>

<details>
<summary>Le bot refuse de démarrer à cause de la sauvegarde giveaway</summary>

Le module refuse de charger un fichier `data/giveaways.json` illisible ou invalide.

Conserve une copie du fichier, puis corrige-le ou restaure une sauvegarde valide.

Ne le supprime pas sans sauvegarde : cela ferait perdre les concours enregistrés.

</details>

<details>
<summary>« Il te faut l'un de ces rôles pour gérer les giveaways »</summary>

Des rôles organisateurs sont définis : seuls ces rôles et les administrateurs peuvent utiliser `gstart`, `gend`, `greroll` et `gcancel`.

Vérifie avec `+gconfig organisateurs`, ajoute ton rôle avec `+gconfig set organisateurs @Role`, ou reviens à la permission Gérer les messages avec `+gconfig reset organisateurs`.

</details>

<details>
<summary>Le rôle mentionné à l'annonce ne reçoit pas de notification</summary>

Le rôle doit être mentionnable (Paramètres du serveur → Rôles → Autoriser tout le monde à @mentionner ce rôle), ou le bot doit avoir la permission Mentionner @everyone, @here et tous les rôles.

</details>

<details>
<summary>Mes réglages de <code>config.js</code> ne s'appliquent pas aux giveaways</summary>

Une option modifiée avec `+gconfig` remplace la valeur de `config.js`. Tape `+gconfig` : les options marquées ✏️ viennent de `+gconfig`. Utilise `+gconfig reset <option>` ou `+gconfig reset all` pour revenir à `config.js`.

Redémarre aussi le bot après une modification de `config.js`.

</details>

<details>
<summary>Les gagnants ne reçoivent pas de MP</summary>

Vérifie que `mp-gagnants` est sur `oui` (`+gconfig mp-gagnants`). Les membres qui ont fermé leurs MP aux membres du serveur ne peuvent pas recevoir le message : le bot l'ignore sans erreur.

</details>

<details>
<summary>Le message de bienvenue ou de départ ne s'affiche pas</summary>

Tape `+welcome` : les alertes en haut indiquent le problème.

- Aucun salon défini : `+welcome set arrivee-salon #salon`.
- Message désactivé : `+welcome set arrivee oui` ou `+welcome set depart oui`.
- Permissions : le bot doit pouvoir voir le salon, envoyer des messages et intégrer des liens.
- Le membre est un bot et `ignorer-bots` est sur `oui`.
- Un lockdown anti-raid est en cours, ou le compte a été expulsé par le filtre de comptes récents.

Vérifie aussi que Server Members Intent est activé dans le Developer Portal.

</details>

<details>
<summary>Le nouveau tirage ne trouve aucun gagnant</summary>

`greroll` exclut tous les gagnants précédemment sélectionnés pour ce concours, ainsi que les bots, les membres ayant quitté le serveur et ceux qui ne remplissent plus les conditions de rôles.

S'il ne reste aucun participant éligible, le nouveau tirage est refusé.

</details>

Pour vérifier rapidement ta configuration :

```bash
npm run check
```

---

## 📁 Structure du projet

```text
.
├── index.js                  # Client, commandes, événements et initialisation des giveaways
├── config.js                 # Configuration générale
├── .env.example              # Modèle du fichier de secrets
├── commands/
│   ├── moderation/           # ban, kick, mute, warn, purge...
│   ├── admin/                # lock, roles, embed, sondage, blacklist, welcome...
│   ├── tickets/              # ticket, close, adduser...
│   ├── giveaway/
│   │   ├── start.js          # gstart : création d'un concours
│   │   ├── end.js            # gend : fin immédiate et tirage
│   │   ├── reroll.js         # greroll : nouveau tirage
│   │   ├── cancel.js         # gcancel : annulation sans gagnant
│   │   └── config.js         # gconfig : réglages des giveaways par commande
│   ├── info/                 # help, ping, serverinfo...
│   └── fun/                  # 8ball, couple, wanted, blague, pfc...
├── events/                   # ready, messageCreate, interactionCreate...
│   ├── guildMemberAdd.js     # Anti-raid et message de bienvenue
│   └── guildMemberRemove.js  # Message de départ
├── utils/
│   ├── giveaways.js          # Persistance, participations, tirage et reprise des concours
│   ├── welcome.js            # Messages d'arrivée et de départ
│   ├── guildSettings.js      # Réglages faits par commande (+gconfig, +welcome)
│   └── ...                   # embed, db, logger, permissions, tickets, lockdown, credits...
├── scripts/check.js          # npm run check
└── data/                     # Données générées, ignorées par Git
    ├── giveaways.json        # Concours, participants et résultats
    ├── guildSettings.json    # Réglages faits avec +gconfig et +welcome
    └── ...                   # Avertissements, mutes, tickets, lockdown...
```

---

## 🤝 Contribuer

Les contributions sont les bienvenues !

1. Fork le dépôt et crée une branche :

   ```bash
   git checkout -b feature/ma-fonctionnalite
   ```

2. Commit tes changements :

   ```bash
   git commit -m "feat: ajoute ma fonctionnalité"
   ```

3. Vérifie que tout charge :

   ```bash
   npm run check
   ```

4. Push puis ouvre une Pull Request.

Pour un bug ou une idée, ouvre une [issue](../../issues) en décrivant le comportement attendu, le comportement observé et ta version de Node.js.

Pour un problème de giveaway, indique aussi si le bot a redémarré et joins les erreurs pertinentes de la console, sans publier de token ni de données privées.

---

## 🔐 Sécurité

- Ne publie jamais ton `.env` ni ton token. En cas de fuite, utilise Reset Token immédiatement dans le Developer Portal.
- Si tu découvres une faille, contacte le mainteneur en privé plutôt que d'ouvrir une issue publique.
- Ne publie pas les sauvegardes du dossier `data/` : elles contiennent notamment des identifiants de membres, de serveurs et de salons.

---

## 📄 Licence

Distribué sous licence MIT. Voir [`LICENSE`](LICENSE).

### 👑 Crédits du créateur

Ce bot a été créé par [Ezeril](https://ezeril.xo.je) — Discord : `638010023087177729`.

Les crédits, via la commande `+about` et `utils/credits.js`, ne sont pas configurables et leur intégrité est vérifiée au démarrage.

Si `commands/info/about.js` ou `utils/credits.js` sont modifiés, supprimés ou contournés via `config.js`, le bot refuse de démarrer en affichant un message explicite.

Le créateur est aussi crédité dans `+help`, `+botinfo` et la console.

Tu peux utiliser, modifier et redistribuer le projet librement sous licence MIT, à condition de conserver les crédits. Merci de respecter le travail de son créateur 🙏

---

<div align="center">

Fait avec ❤️ par [Ezeril](https://ezeril.xo.je) • [Discord](https://discord.com/users/638010023087177729)

⭐ Si ce projet t'aide, n'hésite pas à lui laisser une étoile !

</div>
