module.exports = {
  /** Préfixe des commandes (ex: '+' → +help, '!' → !help) */
  prefix: '+',

  /** Nom affiché dans les footers des embeds et dans les messages du bot */
  botName: 'Open Source',

  /** Nom de l'hébergeur / de l'équipe, utilisable dans les textes via {developer} */
  developer: 'Ezeril',

  embeds: {
    /**
     * Texte du footer de tous les embeds.
     * Variables : {botName}, {developer}
     */
    footerText: '{botName}',

    /** URL d'une icône affichée dans le footer ('' = aucune, 'bot' = avatar du bot) */
    footerIcon: '',

    /** Afficher l'heure en bas des embeds. */
    timestamp: true,

    /** Afficher la miniature (avatar du bot) dans les embeds d'aide / d'infos */
    showBotThumbnail: true,

    /** Image de bannière optionnelle sous le menu d'aide ('' = aucune) */
    helpBannerUrl: '',
  },

  colors: {
    main:    '#5865F2',
    success: '#57F287',
    error:   '#ED4245',
    warning: '#FEE75C',
    info:    '#5865F2',
    dark:    '#2B2D31',

    ban:     '#ED4245',
    kick:    '#FEE75C',
    mute:    '#FEE75C',
    warn:    '#FEE75C',
    unban:   '#57F287',
    unmute:  '#57F287',

    ticketRequest:  '#FFA500',
    ticketAccepted: '#57F287',
    ticketDenied:   '#ED4245',

    poll:   '#FFA500',
    love:   '#FF69B4',
    wanted: '#8B4513',
    embedBuilderDefault: '#2B2D31',
  },

  emojis: {
    success: '✅',
    error:   '❌',
    warning: '⚠️',
    info:    'ℹ️',
    mod:     '🛡️',
    ticket:  '🎫',
    lock:    '🔒',
    unlock:  '🔓',
    ban:     '🔨',
    kick:    '👢',
    mute:    '🔇',
    warn:    '⚠️',
    time:    '⏱️',
    user:    '👤',
    server:  '🌐',
  },

  // ───────────────────────────────────────────────────────────────────────
  //  STATUT / PRÉSENCE DU BOT
  //  Variables : {prefix}, {botName}, {members}, {servers}
  //  type : 'Playing' | 'Watching' | 'Listening'
  // ───────────────────────────────────────────────────────────────────────
  presence: {
    /** 'online' | 'idle' | 'dnd' */
    status: 'online',

    /** Délai (en secondes) entre chaque changement de statut */
    rotationSeconds: 15,

    activities: [
      { name: '{prefix}help | {botName}', type: 'Playing' },
      { name: '{members} membres', type: 'Watching' },
    ],
  },

  security: {
    /**
     * Liste blanche de serveurs. Le bot quitte automatiquement tout serveur
     * dont l'ID n'est pas dans cette liste
     * Laisse vide [] pour autoriser tous les serveurs (bot public)
     * Exemple : ['123456789012345678', '987654321098765432']
     */
    allowedGuilds: [],
  },

  channels: {
    /** Logs de modération (ban, kick, mute, warn...). */
    modLogs: '',

    /** Alertes anti-raid / anti-spam. */
    antiRaidLogs: '',
  },

  moderation: {
    /** Raison utilisée quand aucune raison n'est donnée */
    defaultReason: 'Aucune raison fournie.',

    /** Envoyer un MP au membre sanctionné (ban, kick, warn) */
    dmOnSanction: true,

    /** Durée (secondes) avant suppression des messages de confirmation de +purge */
    purgeConfirmDeleteSeconds: 3,
  },

  antiRaid: {
    enabled: true,

    // Anti-raid (arrivées)
    joinThreshold:      10,     // nombre de joins qui déclenche l'alerte
    joinTimeWindow:     10000,  // fenêtre de détection en ms (10 s)
    lockdownDuration:   60000,  // durée du lockdown automatique en ms (1 min)

    // Filtre de comptes récents
    minAccountAgeDays:  1,      // âge minimum du compte en jours (0 = désactivé)
    newAccountAction:   'kick', // 'kick' ou 'ban'

    // Anti-spam (messages identiques)
    spamThreshold:      5,      // nombre de messages identiques
    spamTimeWindow:     5000,   // fenêtre en ms (5 s)
    spamTimeoutMinutes: 5,      // durée du timeout appliqué

    // Anti mass-mention
    massMentionThreshold: 5,    // nombre de mentions dans un seul message
    massMentionTimeoutMinutes: 10,
  },

  // ───────────────────────────────────────────────────────────────────────
  //  TICKETS
  // ───────────────────────────────────────────────────────────────────────
  tickets: {
    /**
     * true  → la demande est envoyée au staff qui l'accepte ou la refuse
     * false → le ticket est créé directement quand le membre clique
     */
    requireApproval: true,

    /** Salon où arrivent les demandes de tickets */
    requestChannelId: '',

    /**
     * Rôles staff ajoutés automatiquement dans chaque ticket.
     * Exemple : ['123456789012345678']
     */
    staffRoleIds: [],

    /**
     * Catégorie par défaut où créer les tickets ('' = sans catégorie)
     * Peut aussi être définie en jeu avec +setticketcategory
     */
    categoryId: '',

    /** Préfixe du nom des salons de tickets */
    channelPrefix: 'ticket-',

    /** Délai avant suppression d'un ticket fermé (secondes). */
    closeDelaySeconds: 5,

    // Panel
    panel: {
      title:       'Support Utilisateur',
      description: "Besoin d'aide ou d'une assistance ? Cliquez sur le bouton ci-dessous pour ouvrir un ticket privé avec l'équipe de modération.",
      buttonLabel: 'Ouvrir un ticket',
      buttonEmoji: '📩',
    },

    // Formulaire affiché quand un membre clique sur le bouton
    modal: {
      title:       'Demande de Ticket',
      label:       'Raison de votre ticket ?',
      placeholder: 'Expliquez brièvement pourquoi vous contactez le staff...',
      minLength:   5,
      maxLength:   1000,
    },

    /**
     * Message d'accueil par défaut dans un ticket
     * (peut être remplacé par serveur avec +setticketmsg).
     * Variables : {user}
     */
    welcomeMessage: 'Bienvenue {user} !\nPosez votre question ici, le staff vous répondra sous peu.',
  },

  // ───────────────────────────────────────────────────────────────────────
  //  GIVEAWAYS
  //  Variables disponibles dans les textes de l'embed :
  //  {prize}, {host}, {winnerCount}, {entries}, {timeLeft}, {endDate}, {id},
  //  {botName}, {developer}, {prefix}
  // ───────────────────────────────────────────────────────────────────────
  giveaways: {
    /** Couleurs de l'embed selon l'état du giveaway (#RRGGBB) */
    colors: {
      active:    '#5865F2',
      ended:     '#57F287',
      cancelled: '#ED4245',
    },

    /** Bouton de participation */
    button: {
      /** Emoji affiché sur le bouton ('' = aucun) */
      emoji: '🎉',

      /** Libellé pendant le giveaway */
      label: 'Participer / Se retirer',

      /** Libellé une fois le giveaway terminé */
      labelEnded: 'Giveaway terminé',

      /** Libellé si le giveaway est annulé */
      labelCancelled: 'Giveaway annulé',

      /** Couleur du bouton : 'Primary' | 'Secondary' | 'Success' | 'Danger' */
      style: 'Primary',
    },

    embed: {
      /** Titres selon l'état du giveaway */
      titleActive:    '🎉 Giveaway',
      titleEnded:     '🎉 Giveaway terminé',
      titleReroll:    '🔄 Giveaway — nouveau tirage',
      titleCancelled: '🚫 Giveaway annulé',

      /** Description pendant le giveaway */
      description:
        'Lot : **{prize}**\n' +
        'Organisateur : {host}\n' +
        'Nombre de gagnants : {winnerCount}\n' +
        'Participants : {entries}\n' +
        'Fin : {timeLeft} — {endDate}',

      /** Description une fois le giveaway terminé ou annulé */
      descriptionEnded:
        'Lot : **{prize}**\n' +
        'Organisateur : {host}\n' +
        'Nombre de gagnants : {winnerCount}\n' +
        'Participants : {entries}\n' +
        'Fin prévue : {endDate}',

      /** Ligne ajoutée sous la description quand il y a des gagnants. Variable : {winners} */
      winnersLine: 'Gagnant(s) : {winners}',

      /** Ligne ajoutée quand personne n'a gagné */
      noWinnerLine: 'Aucun participant éligible : aucun gagnant.',

      /** Ligne ajoutée quand le giveaway est annulé */
      cancelledLine: 'Ce concours a été annulé.',

      /** Texte du footer. Variable : {id} (ID du message du giveaway) */
      footer: 'ID du giveaway : {id}',

      /**
       * Miniature en haut à droite de l'embed.
       * '' = aucune, 'bot' = avatar du bot, 'host' = avatar de l'organisateur,
       * ou une URL d'image
       */
      thumbnail: '',

      /** Grande image en bas de l'embed ('' = aucune, sinon URL) */
      image: '',
    },

    /**
     * Format d'affichage des dates (timestamps Discord, adaptés au fuseau de chacun) :
     * 'R' = relatif (dans 2 heures), 't' = 16:20, 'T' = 16:20:30,
     * 'd' = 20/04/2026, 'D' = 20 avril 2026, 'f' = 20 avril 2026 16:20,
     * 'F' = lundi 20 avril 2026 16:20
     */
    time: {
      /** Format de {timeLeft} (temps restant) */
      remainingFormat: 'R',

      /** Format de {endDate} (date de fin) */
      endDateFormat: 'f',
    },

    messages: {
      /**
       * Message envoyé dans le salon à la fin du giveaway.
       * Variables : {winner}, {prize}, {host}, {link}
       * ('' = aucun message)
       */
      win: '🎉 Félicitations {winner} ! Tu remportes **{prize}** ! ({link})',

      /** Message envoyé après un nouveau tirage (+greroll). Mêmes variables que win */
      reroll: '🔄 Nouveau tirage ! Félicitations {winner}, tu remportes **{prize}** ! ({link})',

      /**
       * Message envoyé quand personne n'a participé (ou aucun participant éligible).
       * Variables : {prize}, {host}, {link} ('' = aucun message)
       */
      noWinner: '😢 Personne n\'a participé au giveaway **{prize}** : aucun gagnant. ({link})',

      /**
       * MP envoyé à chaque gagnant (si dmWinners est activé).
       * Variables : {winner}, {prize}, {host}, {link}, {server}
       */
      dm: '🎉 Bravo {winner} ! Tu as gagné **{prize}** sur **{server}** !\n{link}',

      /** Réponses (visibles uniquement par le membre) quand il clique sur le bouton */
      joined: '🎉 Ta participation a été enregistrée !',
      left:   '✅ Ta participation a été retirée.',

      /** Réponse si le membre n'a pas le(s) rôle(s) requis. Variable : {roles} */
      missingRole: '❌ Il te faut le(s) rôle(s) {roles} pour participer.',

      /** Réponse si le membre a un rôle interdit. Variable : {roles} */
      forbiddenRole: '❌ Les membres ayant le rôle {roles} ne peuvent pas participer.',
    },

    /** Nombre de gagnants utilisé si on ne le précise pas dans +gstart */
    defaultWinners: 1,

    /** Nombre maximum de gagnants autorisé */
    maxWinners: 20,

    /**
     * Durée minimale et maximale d'un giveaway.
     * Format : nombre + unité (s, m, h, d). Ex: '10s', '5m', '2h', '30d'
     */
    minDuration: '10s',
    maxDuration: '30d',

    /**
     * Rôles autorisés à lancer et gérer les giveaways (+gstart, +gend, +greroll, +gcancel).
     * Laisse vide [] pour exiger la permission « Gérer les messages ».
     * Les administrateurs sont toujours autorisés.
     * Exemple : ['123456789012345678']
     */
    hostRoleIds: [],

    /**
     * Rôles requis pour participer ([] = tout le monde peut participer).
     * Exemple : ['123456789012345678']
     */
    requiredRoleIds: [],

    /**
     * 'any' → le membre doit avoir AU MOINS UN des rôles requis
     * 'all' → le membre doit avoir TOUS les rôles requis
     */
    requiredRolesMode: 'any',

    /** Rôles interdits de participation (ex: rôle « Muet », comptes secondaires...) */
    forbiddenRoleIds: [],

    /**
     * Salon où publier les giveaways ('' = le salon où la commande est tapée).
     * Exemple : '123456789012345678'
     */
    defaultChannelId: '',

    /** Rôle mentionné à l'annonce d'un giveaway ('' = aucune mention) */
    pingRoleId: '',

    /** Texte de la mention à l'annonce. Variable : {role} */
    pingMessage: '{role} Nouveau giveaway !',

    /** Envoyer un MP aux gagnants (true/false) */
    dmWinners: true,
  },
  
  // ───────────────────────────────────────────────────────────────────────
  //  BIENVENUE / DÉPART
  //  Valeurs par défaut : elles peuvent être modifiées sur Discord avec +welcome.
  //  Variables : {user} (mention), {username}, {displayName}, {userId},
  //  {server}, {memberCount}, {createdAt} (âge du compte), {botName}, {prefix}
  // ───────────────────────────────────────────────────────────────────────
  welcome: {
    /** Ignorer l'arrivée et le départ des bots */
    ignoreBots: true,

    /** Texte du footer des deux messages ('' = aucun) */
    footer: '{server} • {memberCount} membres',

    join: {
      /** Envoyer un message quand un membre arrive */
      enabled: true,

      /** Salon du message d'arrivée ('' = aucun message) */
      channelId: '',

      /** 'embed' = message encadré, 'text' = message simple */
      style: 'embed',

      /** Mentionner le membre au-dessus de l'embed (il reçoit une notification) */
      mention: true,

      /** Titre de l'embed (ignoré en style 'text') */
      title: '👋 Bienvenue sur {server} !',

      /** Texte du message */
      message:
        'Salut {user}, bienvenue sur **{server}** !\n' +
        'Nous sommes maintenant **{memberCount}** membres.\n' +
        'Pense à lire le règlement et amuse-toi bien 🎉',

      /** Couleur de l'embed (#RRGGBB) */
      color: '#57F287',

      /** Miniature : 'avatar' (avatar du membre), 'server' (icône du serveur), '' ou une URL */
      thumbnail: 'avatar',

      /** Grande image en bas de l'embed ('' = aucune, sinon URL https://...) */
      image: '',
    },

    leave: {
      /** Envoyer un message quand un membre part */
      enabled: true,

      /** Salon du message de départ ('' = même salon que l'arrivée) */
      channelId: '',

      /** 'embed' = message encadré, 'text' = message simple */
      style: 'embed',

      /** Titre de l'embed (ignoré en style 'text') */
      title: '😢 Au revoir',

      /**
       * Texte du message. Préfère {displayName} ou {username} à {user} :
       * la mention d'un membre parti peut s'afficher « @utilisateur inconnu ».
       */
      message:
        '**{displayName}** a quitté le serveur.\n' +
        'Nous sommes maintenant **{memberCount}** membres.',

      /** Couleur de l'embed (#RRGGBB) */
      color: '#ED4245',

      /** Miniature : 'avatar', 'server', '' ou une URL */
      thumbnail: 'avatar',

      /** Grande image en bas de l'embed ('' = aucune) */
      image: '',
    },

    /**
     * MP envoyé au nouveau membre ('' = désactivé).
     * Mêmes variables que les messages.
     */
    dmMessage: '',
  },

  // ───────────────────────────────────────────────────────────────────────
  //  COMMANDES DÉSACTIVÉES
  //  Ajoute le nom d'une commande pour la désactiver. Ex: ['wanted', 'couple']
  //  Tu peux aussi désactiver une catégorie entière avec disabledCategories,
  //  ex: ['Fun'] (noms : Modération, Administration, Tickets, Info, Fun).
  // ───────────────────────────────────────────────────────────────────────
  disabledCommands: [],
  disabledCategories: [],
};
