const { PermissionFlagsBits, ButtonStyle, ChannelType } = require('discord.js');
const config = require('../../config');
const embed = require('../../utils/embed');
const giveaways = require('../../utils/giveaways');
const guildSettings = require('../../utils/guildSettings');

const SECTION = 'giveaways';
const NONE = ['aucun', 'aucune', 'none', 'off', 'vide', '-'];
const TIME_STYLES = {
  R: 'relatif (dans 2 heures)',
  t: '16:20',
  T: '16:20:30',
  d: '20/04/2026',
  D: '20 avril 2026',
  f: '20 avril 2026 16:20',
  F: 'lundi 20 avril 2026 16:20',
};
const BUTTON_STYLES = {
  primary: 'Primary', bleu: 'Primary',
  secondary: 'Secondary', gris: 'Secondary',
  success: 'Success', vert: 'Success',
  danger: 'Danger', rouge: 'Danger',
};

const GROUPS = [
  {
    name: '🎨 Apparence',
    options: {
      'couleur-encours':  { path: ['colors', 'active'], type: 'color', label: 'Couleur pendant le giveaway' },
      'couleur-fini':     { path: ['colors', 'ended'], type: 'color', label: 'Couleur une fois terminé' },
      'couleur-annule':   { path: ['colors', 'cancelled'], type: 'color', label: 'Couleur si annulé' },
      'titre':            { path: ['embed', 'titleActive'], type: 'text', max: 256, label: 'Titre pendant le giveaway' },
      'titre-fini':       { path: ['embed', 'titleEnded'], type: 'text', max: 256, label: 'Titre une fois terminé' },
      'titre-reroll':     { path: ['embed', 'titleReroll'], type: 'text', max: 256, label: 'Titre après un nouveau tirage' },
      'titre-annule':     { path: ['embed', 'titleCancelled'], type: 'text', max: 256, label: 'Titre si annulé' },
      'description':      { path: ['embed', 'description'], type: 'text', max: 3000, label: 'Description pendant le giveaway', vars: '{prize}, {host}, {winnerCount}, {entries}, {timeLeft}, {endDate}' },
      'description-fin':  { path: ['embed', 'descriptionEnded'], type: 'text', max: 3000, label: 'Description une fois terminé', vars: '{prize}, {host}, {winnerCount}, {entries}, {endDate}' },
      'footer':           { path: ['embed', 'footer'], type: 'text', max: 2000, empty: true, label: 'Texte du footer', vars: '{id}' },
      'miniature':        { path: ['embed', 'thumbnail'], type: 'thumbnail', label: 'Miniature : bot, host, une URL ou aucun' },
      'image':            { path: ['embed', 'image'], type: 'url', label: 'Grande image : une URL ou aucun' },
      'format-temps':     { path: ['time', 'remainingFormat'], type: 'time', label: 'Format de {timeLeft}' },
      'format-date':      { path: ['time', 'endDateFormat'], type: 'time', label: 'Format de {endDate}' },
    },
  },
  {
    name: '🔘 Bouton',
    options: {
      'bouton-emoji':     { path: ['button', 'emoji'], type: 'emoji', label: 'Emoji du bouton (ou aucun)' },
      'bouton-texte':     { path: ['button', 'label'], type: 'text', max: 80, label: 'Texte du bouton' },
      'bouton-style':     { path: ['button', 'style'], type: 'buttonStyle', label: 'Couleur du bouton : bleu, gris, vert, rouge' },
    },
  },
  {
    name: '💬 Messages',
    options: {
      'msg-victoire':     { path: ['messages', 'win'], type: 'text', max: 1800, empty: true, label: 'Message de victoire', vars: '{winner}, {prize}, {host}, {link}' },
      'msg-reroll':       { path: ['messages', 'reroll'], type: 'text', max: 1800, empty: true, label: 'Message après un nouveau tirage', vars: '{winner}, {prize}, {host}, {link}' },
      'msg-aucun':        { path: ['messages', 'noWinner'], type: 'text', max: 1800, empty: true, label: 'Message si personne n\'a participé', vars: '{prize}, {host}, {link}' },
      'msg-mp':           { path: ['messages', 'dm'], type: 'text', max: 1800, label: 'MP envoyé aux gagnants', vars: '{winner}, {prize}, {host}, {link}, {server}' },
      'msg-inscrit':      { path: ['messages', 'joined'], type: 'text', max: 1800, label: 'Réponse quand un membre participe' },
      'msg-retire':       { path: ['messages', 'left'], type: 'text', max: 1800, label: 'Réponse quand un membre se retire' },
      'msg-ping':         { path: ['pingMessage'], type: 'text', max: 1800, label: 'Texte de la mention à l\'annonce', vars: '{role}' },
    },
  },
  {
    name: '⚙️ Règles',
    options: {
      'gagnants-defaut':  { path: ['defaultWinners'], type: 'int', min: 1, max: 100, label: 'Nombre de gagnants par défaut' },
      'gagnants-max':     { path: ['maxWinners'], type: 'int', min: 1, max: 100, label: 'Nombre maximum de gagnants' },
      'duree-min':        { path: ['minDuration'], type: 'duration', label: 'Durée minimale (ex: 10s, 5m)' },
      'duree-max':        { path: ['maxDuration'], type: 'duration', label: 'Durée maximale (ex: 7d, 30d)' },
      'mp-gagnants':      { path: ['dmWinners'], type: 'bool', label: 'Envoyer un MP aux gagnants (oui/non)' },
    },
  },
  {
    name: '👥 Rôles et salon',
    options: {
      'organisateurs':    { path: ['hostRoleIds'], type: 'roles', label: 'Rôles pouvant lancer/gérer les giveaways' },
      'roles-requis':     { path: ['requiredRoleIds'], type: 'roles', label: 'Rôles requis pour participer' },
      'mode-roles':       { path: ['requiredRolesMode'], type: 'rolesMode', label: 'un = au moins un rôle requis, tous = tous les rôles' },
      'roles-interdits':  { path: ['forbiddenRoleIds'], type: 'roles', label: 'Rôles interdits de participation' },
      'salon':            { path: ['defaultChannelId'], type: 'channel', label: 'Salon de publication (aucun = salon de la commande)' },
      'role-ping':        { path: ['pingRoleId'], type: 'role', label: 'Rôle mentionné à l\'annonce (ou aucun)' },
    },
  },
];

const OPTIONS = Object.assign({}, ...GROUPS.map(group => group.options));

const EXAMPLES = {
  color: '#FF0000',
  text: 'Mon texte (\\n = retour à la ligne)',
  thumbnail: 'bot',
  url: 'https://exemple.com/image.png',
  time: 'R',
  emoji: '🎁',
  buttonStyle: 'vert',
  int: '3',
  duration: '2h',
  bool: 'oui',
  roles: '@Role1 @Role2',
  rolesMode: 'tous',
  channel: '#giveaways',
  role: '@Giveaways',
};

const get = (object, path) => path.reduce((node, key) => node?.[key], object);
const truncate = (value, max) => (value.length > max ? `${value.slice(0, max - 1)}…` : value);
const isNone = value => NONE.includes(value.trim().toLowerCase());
const idOf = (value, pattern) => pattern.exec(value.trim())?.[1] ?? null;
const styleName = value => Object.entries(ButtonStyle).find(([, v]) => v === value)?.[0] ?? String(value);

function display(option, settings, { full = false } = {}) {
  const value = get(settings, option.path);

  switch (option.type) {
    case 'roles':
      return value.length ? value.map(id => `<@&${id}>`).join(', ') : '*aucun*';
    case 'role':
      return value ? `<@&${value}>` : '*aucun*';
    case 'channel':
      return value ? `<#${value}>` : '*salon de la commande*';
    case 'bool':
      return value ? 'oui' : 'non';
    case 'duration':
      return giveaways.humanDuration(value);
    case 'buttonStyle': {
      const name = styleName(value);
      const fr = { Primary: 'bleu', Secondary: 'gris', Success: 'vert', Danger: 'rouge' }[name];
      return fr ? `${fr} (${name})` : name;
    }
    case 'int':
      return String(value);
    case 'rolesMode':
      return value === 'all' ? 'tous' : 'un';
    case 'time':
      return `${value} (${TIME_STYLES[value]})`;
    default: {
      if (value === '' || value === undefined) return '*aucun*';
      const textValue = String(value);
      return full
        ? `\`\`\`\n${textValue.replace(/```/g, 'ˋˋˋ')}\n\`\`\``
        : `\`${truncate(textValue.replace(/\n/g, ' ⏎ ').replace(/`/g, 'ˋ'), 45)}\``;
    }
  }
}

async function parse(option, raw, message) {
  const input = raw.trim();

  if (!input) throw new Error('Indique une valeur.');

  switch (option.type) {
    case 'color': {
      if (!embed.isValidHex(input)) throw new Error('Couleur invalide : utilise le format #RRGGBB (ex: #FF0000).');
      return { value: embed.toColor(input).toUpperCase() };
    }

    case 'text': {
      if (option.empty && isNone(input)) return { value: '' };
      const value = input.replace(/\\n/g, '\n');
      if (value.length > option.max) throw new Error(`Texte trop long : ${option.max} caractères maximum.`);
      return { value };
    }

    case 'thumbnail': {
      if (isNone(input)) return { value: '' };
      if (['bot', 'host'].includes(input.toLowerCase())) return { value: input.toLowerCase() };
      if (!/^https?:\/\/\S+$/i.test(input) || input.length > 2000) {
        throw new Error('Valeur invalide : bot, host, aucun ou une URL (https://...).');
      }
      return { value: input };
    }

    case 'url': {
      if (isNone(input)) return { value: '' };
      if (!/^https?:\/\/\S+$/i.test(input) || input.length > 2000) {
        throw new Error('URL invalide : elle doit commencer par https:// (ou aucun pour retirer l\'image).');
      }
      return { value: input };
    }

    case 'time': {
      if (!(input in TIME_STYLES)) {
        throw new Error(`Format invalide. Choix possibles :\n${Object.entries(TIME_STYLES).map(([k, v]) => `\`${k}\` → ${v}`).join('\n')}`);
      }
      return { value: input };
    }

    case 'emoji': {
      if (isNone(input)) return { value: '' };
      const custom = /^<a?:\w{2,32}:\d{17,20}>$/.test(input);
      const unicode = /^(?:\p{Extended_Pictographic}|\p{Regional_Indicator}|[#*0-9]\uFE0F?\u20E3)/u.test(input)
        && !/\s/.test(input) && input.length <= 16;
      if (!custom && !unicode) throw new Error('Emoji invalide : envoie un seul emoji (ex: 🎉) ou un emoji du serveur.');
      return { value: input };
    }

    case 'buttonStyle': {
      const value = BUTTON_STYLES[input.toLowerCase()];
      if (!value) throw new Error('Style invalide : bleu, gris, vert ou rouge.');
      return { value };
    }

    case 'int': {
      if (!/^\d+$/.test(input)) throw new Error('Indique un nombre entier.');
      const value = Number(input);
      if (value < option.min || value > option.max) throw new Error(`Indique un nombre entre ${option.min} et ${option.max}.`);
      return { value };
    }

    case 'duration': {
      const ms = giveaways.toMs(input);
      if (!ms || ms < 10_000 || ms > 365 * 86_400_000) {
        throw new Error('Durée invalide : nombre + s, m, h ou d (ex: 30s, 10m, 2h, 7d), entre 10 secondes et 365 jours.');
      }
      return { value: input.toLowerCase() };
    }

    case 'bool': {
      const value = input.toLowerCase();
      if (['oui', 'on', 'true', 'vrai', '1'].includes(value)) return { value: true };
      if (['non', 'off', 'false', 'faux', '0'].includes(value)) return { value: false };
      throw new Error('Réponds par oui ou non.');
    }

    case 'rolesMode': {
      const value = input.toLowerCase();
      if (['un', 'any', 'au-moins-un'].includes(value)) return { value: 'any' };
      if (['tous', 'all'].includes(value)) return { value: 'all' };
      throw new Error('Mode invalide : un (au moins un des rôles) ou tous (tous les rôles).');
    }

    case 'roles': {
      if (isNone(input)) return { value: [] };
      const ids = [];
      for (const part of input.split(/[\s,]+/).filter(Boolean)) {
        const id = idOf(part, /^(?:<@&)?(\d{17,20})>?$/);
        if (!id || !message.guild.roles.cache.has(id)) throw new Error(`Rôle introuvable : ${part}`);
        if (id === message.guild.id) throw new Error('Le rôle @everyone ne peut pas être utilisé ici.');
        if (!ids.includes(id)) ids.push(id);
      }
      if (ids.length > 25) throw new Error('25 rôles maximum.');
      return { value: ids };
    }

    case 'role': {
      if (isNone(input)) return { value: '' };
      const id = idOf(input, /^(?:<@&)?(\d{17,20})>?$/);
      const role = id && message.guild.roles.cache.get(id);
      if (!role) throw new Error(`Rôle introuvable : ${input}`);
      if (id === message.guild.id) throw new Error('Utilise un vrai rôle, pas @everyone.');

      const me = message.guild.members.me;
      const warning = !role.mentionable && !me?.permissions.has(PermissionFlagsBits.MentionEveryone)
        ? 'Ce rôle n\'est pas mentionnable et je n\'ai pas la permission « Mentionner @everyone » : la mention ne notifiera personne.'
        : null;

      return { value: id, warning };
    }

    case 'channel': {
      if (isNone(input)) return { value: '' };
      const id = idOf(input, /^(?:<#)?(\d{17,20})>?$/);
      const channel = id && await message.guild.channels.fetch(id).catch(() => null);

      if (!channel || !channel.isTextBased() || channel.type === ChannelType.GuildVoice) {
        throw new Error(`Salon textuel introuvable : ${input}`);
      }

      const permissions = channel.permissionsFor(message.guild.members.me);
      const ok = permissions?.has([
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.EmbedLinks,
        PermissionFlagsBits.ReadMessageHistory,
      ]);

      return {
        value: id,
        warning: ok ? null : `Il me manque des permissions dans ${channel} (voir, envoyer, intégrer des liens, historique).`,
      };
    }

    default:
      throw new Error('Type d\'option inconnu.');
  }
}

function consistencyWarnings(settings, raw) {
  const warnings = [];
  const rawDefault = raw.defaultWinners;
  const rawMin = giveaways.toMs(raw.minDuration);
  const rawMax = giveaways.toMs(raw.maxDuration);

  if (Number.isSafeInteger(rawDefault) && rawDefault > settings.maxWinners) {
    warnings.push(`gagnants-defaut (${rawDefault}) dépasse gagnants-max : ${settings.maxWinners} sera utilisé.`);
  }
  if (rawMin && rawMax && rawMax < rawMin) {
    warnings.push('duree-max est plus courte que duree-min : duree-min sera utilisée comme maximum.');
  }

  return warnings;
}

function rawSettings(guildId) {
  return guildSettings.merge(config.giveaways ?? {}, guildSettings.getSection(guildId, SECTION));
}

function overview(message) {
  const guildId = message.guild.id;
  const settings = giveaways.getSettings(guildId);
  const p = config.prefix;

  const e = embed.custom(settings.colors.active)
    .setTitle('🎊 Configuration des giveaways')
    .setDescription(
      'Ces réglages s\'appliquent **uniquement à ce serveur** et remplacent `config.js`.\n' +
      '✏️ = valeur modifiée sur ce serveur.\n\n' +
      `\`${p}gconfig set <option> <valeur>\` — modifier\n` +
      `\`${p}gconfig reset <option|all>\` — revenir à config.js\n` +
      `\`${p}gconfig <option>\` — détails d'une option\n` +
      `\`${p}gconfig apercu\` — voir le rendu`
    );

  for (const group of GROUPS) {
    const lines = Object.entries(group.options).map(([key, option]) => {
      const custom = guildSettings.getValue(guildId, SECTION, option.path) !== undefined;
      return `${custom ? '✏️' : '▫️'} \`${key}\` : ${display(option, settings)}`;
    });

    e.addFields({ name: group.name, value: truncate(lines.join('\n'), 1024) });
  }

  return message.reply({ embeds: [e], allowedMentions: { parse: [] } });
}

function details(message, key) {
  const option = OPTIONS[key];
  const guildId = message.guild.id;
  const settings = giveaways.getSettings(guildId);
  const custom = guildSettings.getValue(guildId, SECTION, option.path) !== undefined;
  const p = config.prefix;

  const e = embed.custom(settings.colors.active)
    .setTitle(`⚙️ Option : ${key}`)
    .setDescription(option.label)
    .addFields(
      { name: 'Valeur actuelle', value: truncate(display(option, settings, { full: true }), 1024) },
      { name: 'Origine', value: custom ? '✏️ Modifiée sur ce serveur' : 'config.js', inline: true },
      { name: 'Exemple', value: `\`${p}gconfig set ${key} ${EXAMPLES[option.type]}\``, inline: true },
    );

  if (option.vars) e.addFields({ name: 'Variables', value: option.vars });
  if (custom) e.addFields({ name: 'Revenir à config.js', value: `\`${p}gconfig reset ${key}\`` });

  return message.reply({ embeds: [e], allowedMentions: { parse: [] } });
}

async function set(message, key, raw) {
  const option = OPTIONS[key];
  const { value, warning } = await parse(option, raw, message);

  guildSettings.setValue(message.guild.id, SECTION, option.path, value);

  const settings = giveaways.getSettings(message.guild.id);
  const warnings = [warning, ...consistencyWarnings(settings, rawSettings(message.guild.id))].filter(Boolean);

  return message.reply({
    embeds: [
      embed.success(
        'Giveaways',
        `\`${key}\` → ${display(option, settings, { full: true })}` +
        (warnings.length ? `\n\n⚠️ ${warnings.join('\n⚠️ ')}` : '')
      ),
    ],
    allowedMentions: { parse: [] },
  });
}

function reset(message, key) {
  if (['all', 'tout', 'tous'].includes(key)) {
    const done = guildSettings.resetSection(message.guild.id, SECTION);
    return message.reply({
      embeds: [
        done
          ? embed.success('Giveaways', 'Tous les réglages de ce serveur ont été supprimés : config.js est de nouveau utilisé.')
          : embed.info('Giveaways', 'Aucun réglage personnalisé sur ce serveur.'),
      ],
    });
  }

  const option = OPTIONS[key];
  const done = guildSettings.unsetValue(message.guild.id, SECTION, option.path);
  const settings = giveaways.getSettings(message.guild.id);

  return message.reply({
    embeds: [
      done
        ? embed.success('Giveaways', `\`${key}\` utilise de nouveau config.js : ${display(option, settings, { full: true })}`)
        : embed.info('Giveaways', `\`${key}\` n'était pas modifiée sur ce serveur.`),
    ],
    allowedMentions: { parse: [] },
  });
}

function preview(message) {
  const settings = giveaways.getSettings(message.guild.id);
  const sample = {
    messageId: null,
    guildId: message.guild.id,
    channelId: message.channel.id,
    hostId: message.author.id,
    hostAvatar: message.author.displayAvatarURL(),
    prize: 'Exemple de lot',
    winnerCount: settings.defaultWinners,
    endsAt: Date.now() + 3_600_000,
    status: 'active',
    participants: [message.author.id],
    winners: [],
    rerolls: 0,
    pingRoleId: settings.pingRoleId,
  };

  const active = giveaways.payload(message.client, sample, { preview: true });
  const ended = giveaways.payload(message.client, { ...sample, status: 'ended', winners: [message.author.id] });

  const win = embed.format(settings.messages.win, {
    winner: `<@${message.author.id}>`,
    winners: `<@${message.author.id}>`,
    prize: sample.prize,
    host: `<@${message.author.id}>`,
    link: message.url,
  });

  return message.reply({
    content: truncate(
      '👀 **Aperçu** (rien n\'est publié, aucune mention n\'est envoyée)\n' +
      (active.content ? `Annonce : ${active.content}\n` : '') +
      `Message de victoire : ${win || '*désactivé*'}`,
      2000
    ),
    embeds: [...active.embeds, ...ended.embeds],
    components: active.components,
    allowedMentions: { parse: [] },
  });
}

module.exports = {
  name: 'gconfig',
  aliases: ['giveawayconfig', 'gsettings'],
  description: 'Configure les giveaways de ce serveur sans modifier config.js.',
  usage: 'gconfig [option | set <option> <valeur> | reset <option|all> | apercu]',
  category: 'Giveaway',
  userPerms: [PermissionFlagsBits.ManageGuild],
  botPerms: [
    PermissionFlagsBits.SendMessages,
    PermissionFlagsBits.EmbedLinks,
  ],

  async execute(message, args) {
    try {
      const action = (args[0] || '').toLowerCase();
      const key = (args[1] || '').toLowerCase();
      const p = config.prefix;

      if (!action || (['voir', 'liste', 'list', 'show'].includes(action) && !key)) {
        return overview(message);
      }

      if (['apercu', 'aperçu', 'preview'].includes(action)) {
        return preview(message);
      }

      if (['set', 'definir', 'définir', 'def'].includes(action)) {
        if (!OPTIONS[key]) {
          throw new Error(`Option inconnue. Utilise \`${p}gconfig\` pour voir la liste.\nExemple : \`${p}gconfig set titre 🎁 Grand concours\``);
        }

        const raw = message.content
          .slice(p.length)
          .trim()
          .replace(/^\S+\s+\S+\s+\S+/, '');

        return await set(message, key, raw);
      }

      if (['reset', 'reinit', 'réinit', 'defaut', 'défaut'].includes(action)) {
        if (!key || (!OPTIONS[key] && !['all', 'tout', 'tous'].includes(key))) {
          throw new Error(`Utilisation : \`${p}gconfig reset <option>\` ou \`${p}gconfig reset all\``);
        }
        return reset(message, key);
      }

      const optionKey = ['voir', 'show', 'info'].includes(action) ? key : action;
      if (OPTIONS[optionKey]) return details(message, optionKey);

      throw new Error(`Option ou action inconnue : \`${action}\`. Utilise \`${p}gconfig\` pour voir la liste.`);
    } catch (error) {
      console.error('[GIVEAWAY CONFIG]', error);

      return message.reply({
        embeds: [embed.error('Erreur', error.message)],
        allowedMentions: { parse: [] },
      });
    }
  },
};
