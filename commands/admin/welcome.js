const { PermissionFlagsBits, ChannelType } = require('discord.js');
const config = require('../../config');
const embed = require('../../utils/embed');
const welcome = require('../../utils/welcome');
const guildSettings = require('../../utils/guildSettings');

const SECTION = 'welcome';
const NONE = ['aucun', 'aucune', 'none', 'off', 'vide', '-'];
const VARS = '{user}, {username}, {displayName}, {userId}, {server}, {memberCount}, {createdAt}';

function typeOptions(type, prefix) {
  const join = type === 'join';

  return {
    [prefix]:                { path: [type, 'enabled'], type: 'bool', label: `Activer le message ${join ? 'd\'arrivée' : 'de départ'} (oui/non)` },
    [`${prefix}-salon`]:     { path: [type, 'channelId'], type: 'channel', label: join ? 'Salon du message d\'arrivée' : 'Salon du message de départ (aucun = même salon que l\'arrivée)' },
    [`${prefix}-style`]:     { path: [type, 'style'], type: 'style', label: 'embed (message encadré) ou texte (message simple)' },
    ...(join ? { [`${prefix}-mention`]: { path: [type, 'mention'], type: 'bool', label: 'Mentionner le membre au-dessus de l\'embed (oui/non)' } } : {}),
    [`${prefix}-titre`]:     { path: [type, 'title'], type: 'text', max: 256, empty: true, label: 'Titre de l\'embed', vars: VARS },
    [`${prefix}-message`]:   { path: [type, 'message'], type: 'text', max: 3000, label: 'Texte du message', vars: VARS },
    [`${prefix}-couleur`]:   { path: [type, 'color'], type: 'color', label: 'Couleur de l\'embed' },
    [`${prefix}-miniature`]: { path: [type, 'thumbnail'], type: 'thumbnail', label: 'Miniature : avatar, serveur, une URL ou aucun' },
    [`${prefix}-image`]:     { path: [type, 'image'], type: 'url', label: 'Grande image : une URL ou aucun' },
  };
}

const GROUPS = [
  { name: '👋 Arrivée', options: typeOptions('join', 'arrivee') },
  { name: '😢 Départ', options: typeOptions('leave', 'depart') },
  {
    name: '⚙️ Général',
    options: {
      'footer':        { path: ['footer'], type: 'text', max: 2000, empty: true, label: 'Footer des deux messages', vars: VARS },
      'mp':            { path: ['dmMessage'], type: 'text', max: 1800, empty: true, label: 'MP envoyé au nouveau membre (aucun = désactivé)', vars: VARS },
      'ignorer-bots':  { path: ['ignoreBots'], type: 'bool', label: 'Ignorer l\'arrivée et le départ des bots (oui/non)' },
    },
  },
];

const OPTIONS = Object.assign({}, ...GROUPS.map(group => group.options));

const EXAMPLES = {
  bool: 'oui',
  channel: '#bienvenue',
  style: 'embed',
  text: 'Mon texte (\\n = retour à la ligne)',
  color: '#57F287',
  thumbnail: 'avatar',
  url: 'https://exemple.com/banniere.png',
};

const get = (object, path) => path.reduce((node, key) => node?.[key], object);
const truncate = (value, max) => (value.length > max ? `${value.slice(0, max - 1)}…` : value);
const isNone = value => NONE.includes(value.trim().toLowerCase());
const isCustom = (guildId, option) => guildSettings.getValue(guildId, SECTION, option.path) !== undefined;

function display(key, option, settings, { full = false } = {}) {
  let value = get(settings, option.path);

  if (key === 'depart-salon') value = settings.leave.ownChannelId;

  switch (option.type) {
    case 'bool':
      return value ? 'oui' : 'non';
    case 'channel':
      if (value) return `<#${value}>`;
      return key === 'depart-salon' ? '*même salon que l\'arrivée*' : '⚠️ *aucun (message désactivé)*';
    case 'style':
      return value === 'text' ? 'texte' : 'embed';
    case 'thumbnail':
      if (value === 'avatar') return 'avatar du membre';
      if (value === 'server') return 'icône du serveur';
      return value ? `\`${truncate(value, 45)}\`` : '*aucune*';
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
    case 'bool': {
      const value = input.toLowerCase();
      if (['oui', 'on', 'true', 'vrai', '1'].includes(value)) return { value: true };
      if (['non', 'off', 'false', 'faux', '0'].includes(value)) return { value: false };
      throw new Error('Réponds par oui ou non.');
    }

    case 'style': {
      const value = input.toLowerCase();
      if (value === 'embed') return { value: 'embed' };
      if (['texte', 'text'].includes(value)) return { value: 'text' };
      throw new Error('Style invalide : embed ou texte.');
    }

    case 'text': {
      if (option.empty && isNone(input)) return { value: '' };
      const value = input.replace(/\\n/g, '\n');
      if (value.length > option.max) throw new Error(`Texte trop long : ${option.max} caractères maximum.`);
      return { value };
    }

    case 'color': {
      if (!embed.isValidHex(input)) throw new Error('Couleur invalide : utilise le format #RRGGBB (ex: #57F287).');
      return { value: embed.toColor(input).toUpperCase() };
    }

    case 'thumbnail': {
      const value = input.toLowerCase();
      if (isNone(input)) return { value: '' };
      if (value === 'avatar') return { value: 'avatar' };
      if (['serveur', 'server'].includes(value)) return { value: 'server' };
      if (!/^https?:\/\/\S+$/i.test(input) || input.length > 2000) {
        throw new Error('Valeur invalide : avatar, serveur, aucun ou une URL (https://...).');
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

    case 'channel': {
      if (isNone(input)) return { value: '' };
      const channelId = /^(?:<#)?(\d{17,20})>?$/.exec(input)?.[1];
      const channel = channelId && await message.guild.channels.fetch(channelId).catch(() => null);

      if (!channel || !channel.isTextBased() || channel.type === ChannelType.GuildVoice) {
        throw new Error(`Salon textuel introuvable : ${input}`);
      }

      const problem = welcome.channelProblem(channel);
      return { value: channel.id, warning: problem ? `Dans ${channel} : ${problem}.` : null };
    }

    default:
      throw new Error('Type d\'option inconnu.');
  }
}

function configWarnings(guild, settings) {
  const warnings = [];

  for (const [type, label, key] of [['join', 'd\'arrivée', 'arrivee-salon'], ['leave', 'de départ', 'depart-salon']]) {
    const options = settings[type];
    if (!options.enabled) continue;

    if (!options.channelId) {
      warnings.push(`Aucun salon pour le message ${label} : \`${config.prefix}welcome set ${key} #salon\``);
      continue;
    }

    const problem = welcome.channelProblem(guild.channels.cache.get(options.channelId));
    if (problem) warnings.push(`Salon du message ${label} (<#${options.channelId}>) : ${problem}.`);
  }

  return [...new Set(warnings)];
}

function overview(message) {
  const guildId = message.guild.id;
  const settings = welcome.getSettings(guildId);
  const p = config.prefix;
  const warnings = configWarnings(message.guild, settings);

  const e = embed.custom(settings.join.color)
    .setTitle('👋 Messages de bienvenue et de départ')
    .setDescription(
      'Ces réglages remplacent ceux de `config.js` et s\'appliquent immédiatement.\n' +
      '✏️ = valeur modifiée avec +welcome.\n\n' +
      `\`${p}welcome set <option> <valeur>\` — modifier\n` +
      `\`${p}welcome reset <option|all>\` — revenir à config.js\n` +
      `\`${p}welcome <option>\` — détails d'une option\n` +
      `\`${p}welcome test\` — voir le rendu` +
      (warnings.length ? `\n\n⚠️ ${warnings.join('\n⚠️ ')}` : '')
    );

  for (const group of GROUPS) {
    const lines = Object.entries(group.options).map(([key, option]) =>
      `${isCustom(guildId, option) ? '✏️' : '▫️'} \`${key}\` : ${display(key, option, settings)}`
    );

    e.addFields({ name: group.name, value: truncate(lines.join('\n'), 1024) });
  }

  return message.reply({ embeds: [e], allowedMentions: { parse: [] } });
}

function details(message, key) {
  const option = OPTIONS[key];
  const settings = welcome.getSettings(message.guild.id);
  const custom = isCustom(message.guild.id, option);
  const p = config.prefix;

  const e = embed.custom(settings.join.color)
    .setTitle(`⚙️ Option : ${key}`)
    .setDescription(option.label)
    .addFields(
      { name: 'Valeur actuelle', value: truncate(display(key, option, settings, { full: true }), 1024) },
      { name: 'Origine', value: custom ? '✏️ Modifiée avec +welcome' : 'config.js', inline: true },
      { name: 'Exemple', value: `\`${p}welcome set ${key} ${EXAMPLES[option.type]}\``, inline: true },
    );

  if (option.vars) e.addFields({ name: 'Variables', value: option.vars });
  if (custom) e.addFields({ name: 'Revenir à config.js', value: `\`${p}welcome reset ${key}\`` });

  return message.reply({ embeds: [e], allowedMentions: { parse: [] } });
}

async function set(message, key, raw) {
  const option = OPTIONS[key];
  const { value, warning } = await parse(option, raw, message);

  guildSettings.setValue(message.guild.id, SECTION, option.path, value);

  const settings = welcome.getSettings(message.guild.id);

  return message.reply({
    embeds: [
      embed.success(
        'Bienvenue / départ',
        `\`${key}\` → ${display(key, option, settings, { full: true })}` +
        (warning ? `\n\n⚠️ ${warning}` : '')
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
          ? embed.success('Bienvenue / départ', 'Tous les réglages faits avec +welcome ont été supprimés : config.js est de nouveau utilisé.')
          : embed.info('Bienvenue / départ', 'Aucun réglage fait avec +welcome.'),
      ],
    });
  }

  const option = OPTIONS[key];
  const done = guildSettings.unsetValue(message.guild.id, SECTION, option.path);
  const settings = welcome.getSettings(message.guild.id);

  return message.reply({
    embeds: [
      done
        ? embed.success('Bienvenue / départ', `\`${key}\` utilise de nouveau config.js : ${display(key, option, settings, { full: true })}`)
        : embed.info('Bienvenue / départ', `\`${key}\` n'était pas modifiée avec +welcome.`),
    ],
    allowedMentions: { parse: [] },
  });
}

async function test(message) {
  const settings = welcome.getSettings(message.guild.id);
  const member = message.member;
  const lines = ['👀 **Aperçu** avec ton profil (rien n\'est publié, aucune mention n\'est envoyée)'];
  const embeds = [];

  for (const [type, label] of [['join', 'Arrivée'], ['leave', 'Départ']]) {
    if (!settings[type].enabled) {
      lines.push(`**${label}** : *désactivé*`);
      continue;
    }

    const payload = welcome.buildMessage(type, member, settings, { preview: true });

    if (payload.embeds) {
      embeds.push(...payload.embeds);
      lines.push(`**${label}** : embed ci-dessous${payload.content ? ` (avec la mention ${payload.content} au-dessus)` : ''}`);
    } else {
      lines.push(`**${label}** :\n> ${payload.content.replace(/\n/g, '\n> ')}`);
    }
  }

  if (settings.dmMessage) {
    lines.push('**MP au nouveau membre** : activé');
  }

  const warnings = configWarnings(message.guild, settings);
  if (warnings.length) lines.push(`\n⚠️ ${warnings.join('\n⚠️ ')}`);

  return message.reply({
    content: truncate(lines.join('\n'), 2000),
    embeds,
    allowedMentions: { parse: [] },
  });
}

module.exports = {
  name: 'welcome',
  aliases: ['bienvenue', 'wconfig'],
  description: 'Configure les messages de bienvenue et de départ sans modifier config.js.',
  usage: 'welcome [option | set <option> <valeur> | reset <option|all> | test]',
  category: 'Administration',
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

      if (['test', 'apercu', 'aperçu', 'preview'].includes(action)) {
        return await test(message);
      }

      if (['set', 'definir', 'définir', 'def'].includes(action)) {
        if (!OPTIONS[key]) {
          throw new Error(`Option inconnue. Utilise \`${p}welcome\` pour voir la liste.\nExemple : \`${p}welcome set arrivee-salon #bienvenue\``);
        }

        const raw = message.content
          .slice(p.length)
          .trim()
          .replace(/^\S+\s+\S+\s+\S+/, '');

        return await set(message, key, raw);
      }

      if (['reset', 'reinit', 'réinit', 'defaut', 'défaut'].includes(action)) {
        if (!key || (!OPTIONS[key] && !['all', 'tout', 'tous'].includes(key))) {
          throw new Error(`Utilisation : \`${p}welcome reset <option>\` ou \`${p}welcome reset all\``);
        }
        return reset(message, key);
      }

      const optionKey = ['voir', 'show', 'info'].includes(action) ? key : action;
      if (OPTIONS[optionKey]) return details(message, optionKey);

      throw new Error(`Option ou action inconnue : \`${action}\`. Utilise \`${p}welcome\` pour voir la liste.`);
    } catch (error) {
      console.error('[WELCOME CONFIG]', error);

      return message.reply({
        embeds: [embed.error('Erreur', error.message)],
        allowedMentions: { parse: [] },
      });
    }
  },
};
