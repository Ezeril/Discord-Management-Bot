const fs = require('node:fs');
const path = require('node:path');
const { randomInt } = require('node:crypto');
const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionFlagsBits,
  MessageFlags,
  escapeMarkdown,
} = require('discord.js');

const config = require('../config');
const embed = require('./embed');
const guildSettings = require('./guildSettings');

const FILE = path.join(__dirname, '../data/giveaways.json');
const BUTTON_ID = 'giveaway_join';
const locks = new Set();
const initializedClients = new WeakSet();

const UNITS = {
  s: 1000,
  m: 60_000,
  h: 3_600_000,
  d: 86_400_000,
};

const TIME_STYLES = ['t', 'T', 'd', 'D', 'f', 'F', 'R'];
const BUTTON_STYLES = ['Primary', 'Secondary', 'Success', 'Danger'];

const text = (value, fallback) => (typeof value === 'string' ? value : fallback);
const ids = value => (Array.isArray(value) ? value.map(String).filter(id => /^\d{17,20}$/.test(id)) : []);
const oneOf = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);
const int = (value, fallback, min = 1) =>
  Number.isSafeInteger(value) && value >= min ? value : fallback;

function toMs(value) {
  if (Number.isSafeInteger(value) && value > 0) return value;

  const match = /^([1-9]\d*)(s|m|h|d)$/i.exec(String(value ?? '').trim());
  if (!match) return null;

  const ms = Number(match[1]) * UNITS[match[2].toLowerCase()];
  return Number.isSafeInteger(ms) ? ms : null;
}

function resolve(g = {}) {
  const minDuration = toMs(g.minDuration) ?? 10_000;
  const maxDuration = Math.max(toMs(g.maxDuration) ?? 30 * UNITS.d, minDuration);
  const maxWinners = int(g.maxWinners, 20);

  return Object.freeze({
    colors: {
      active:    embed.toColor(g.colors?.active,    '#5865F2'),
      ended:     embed.toColor(g.colors?.ended,     '#57F287'),
      cancelled: embed.toColor(g.colors?.cancelled, '#ED4245'),
    },

    button: {
      emoji:          text(g.button?.emoji, '🎉'),
      label:          text(g.button?.label, 'Participer / Se retirer') || 'Participer',
      labelEnded:     text(g.button?.labelEnded, 'Giveaway terminé') || 'Terminé',
      labelCancelled: text(g.button?.labelCancelled, 'Giveaway annulé') || 'Annulé',
      style:          ButtonStyle[oneOf(g.button?.style, BUTTON_STYLES, 'Primary')],
    },

    embed: {
      titleActive:      text(g.embed?.titleActive, '🎉 Giveaway'),
      titleEnded:       text(g.embed?.titleEnded, '🎉 Giveaway terminé'),
      titleReroll:      text(g.embed?.titleReroll, '🔄 Giveaway — nouveau tirage'),
      titleCancelled:   text(g.embed?.titleCancelled, '🚫 Giveaway annulé'),
      description:      text(
        g.embed?.description,
        'Lot : **{prize}**\nOrganisateur : {host}\nNombre de gagnants : {winnerCount}\n' +
        'Participants : {entries}\nFin : {timeLeft} — {endDate}'
      ),
      descriptionEnded: text(
        g.embed?.descriptionEnded,
        'Lot : **{prize}**\nOrganisateur : {host}\nNombre de gagnants : {winnerCount}\n' +
        'Participants : {entries}\nFin prévue : {endDate}'
      ),
      winnersLine:      text(g.embed?.winnersLine, 'Gagnant(s) : {winners}'),
      noWinnerLine:     text(g.embed?.noWinnerLine, 'Aucun participant éligible : aucun gagnant.'),
      cancelledLine:    text(g.embed?.cancelledLine, 'Ce concours a été annulé.'),
      footer:           text(g.embed?.footer, 'ID du giveaway : {id}'),
      thumbnail:        text(g.embed?.thumbnail, ''),
      image:            text(g.embed?.image, ''),
    },

    time: {
      remainingFormat: oneOf(g.time?.remainingFormat, TIME_STYLES, 'R'),
      endDateFormat:   oneOf(g.time?.endDateFormat, TIME_STYLES, 'f'),
    },

    messages: {
      win:           text(g.messages?.win, '🎉 Félicitations {winner} ! Tu remportes **{prize}** ! ({link})'),
      reroll:        text(g.messages?.reroll, '🔄 Nouveau tirage ! Félicitations {winner}, tu remportes **{prize}** ! ({link})'),
      noWinner:      text(g.messages?.noWinner, '😢 Personne n\'a participé au giveaway **{prize}** : aucun gagnant. ({link})'),
      dm:            text(g.messages?.dm, '🎉 Bravo {winner} ! Tu as gagné **{prize}** sur **{server}** !\n{link}'),
      joined:        text(g.messages?.joined, '🎉 Ta participation a été enregistrée !'),
      left:          text(g.messages?.left, '✅ Ta participation a été retirée.'),
      missingRole:   text(g.messages?.missingRole, '❌ Il te faut le(s) rôle(s) {roles} pour participer.'),
      forbiddenRole: text(g.messages?.forbiddenRole, '❌ Les membres ayant le rôle {roles} ne peuvent pas participer.'),
    },

    maxWinners,
    defaultWinners:    Math.min(int(g.defaultWinners, 1), maxWinners),
    minDuration,
    maxDuration,
    hostRoleIds:       ids(g.hostRoleIds),
    requiredRoleIds:   ids(g.requiredRoleIds),
    requiredRolesMode: oneOf(g.requiredRolesMode, ['any', 'all'], 'any'),
    forbiddenRoleIds:  ids(g.forbiddenRoleIds),
    defaultChannelId:  ids([g.defaultChannelId])[0] ?? '',
    pingRoleId:        ids([g.pingRoleId])[0] ?? '',
    pingMessage:       text(g.pingMessage, '{role} Nouveau giveaway !'),
    dmWinners:         typeof g.dmWinners === 'boolean' ? g.dmWinners : true,
  });
}

const defaults = resolve(config.giveaways ?? {});

function getSettings(guildId) {
  if (!guildId) return defaults;

  const overrides = guildSettings.getSection(guildId, 'giveaways');
  if (!Object.keys(overrides).length) return defaults;

  return resolve(guildSettings.merge(config.giveaways ?? {}, overrides));
}

let records = {};

if (fs.existsSync(FILE)) {
  try {
    records = JSON.parse(fs.readFileSync(FILE, 'utf8'));

    if (!records || typeof records !== 'object' || Array.isArray(records)) {
      throw new Error('Format de sauvegarde invalide.');
    }
  } catch (error) {
    throw new Error(
      `Impossible de lire ${FILE}. Corrige ou restaure ce fichier avant de démarrer.\n${error.message}`
    );
  }
}

function commit(giveaway) {
  const next = {
    ...records,
    [giveaway.messageId]: giveaway,
  };

  fs.mkdirSync(path.dirname(FILE), { recursive: true });

  const temporary = `${FILE}.tmp`;
  fs.writeFileSync(temporary, JSON.stringify(next, null, 2), 'utf8');
  fs.renameSync(temporary, FILE);

  records = next;
  return giveaway;
}

function get(id, guildId) {
  const giveaway = records[id];

  if (!giveaway || giveaway.guildId !== guildId) {
    throw new Error('Giveaway introuvable sur ce serveur.');
  }

  return giveaway;
}

async function exclusive(id, callback) {
  if (locks.has(id)) {
    throw new Error('Ce giveaway est en cours de traitement. Réessaie dans un instant.');
  }

  locks.add(id);

  try {
    return await callback();
  } finally {
    locks.delete(id);
  }
}

function humanDuration(ms) {
  const names = { d: 'jour', h: 'heure', m: 'minute', s: 'seconde' };

  for (const unit of ['d', 'h', 'm', 's']) {
    if (ms % UNITS[unit] === 0) {
      const count = ms / UNITS[unit];
      return `${count} ${names[unit]}${count > 1 ? 's' : ''}`;
    }
  }

  return `${Math.round(ms / 1000)} secondes`;
}

function parseDuration(value, guildId) {
  const settings = getSettings(guildId);
  const duration = toMs(value);

  if (!duration) return null;
  if (duration < settings.minDuration || duration > settings.maxDuration) return null;

  return duration;
}

function parseMessageId(value, guildId) {
  if (/^\d{17,20}$/.test(value || '')) return value;

  const match = /^https:\/\/(?:(?:canary|ptb)\.)?discord(?:app)?\.com\/channels\/(\d+)\/(\d+)\/(\d+)\/?$/.exec(
    value || ''
  );

  if (!match || match[1] !== guildId) return null;

  return match[3];
}

const truncate = (value, max) => (value.length > max ? `${value.slice(0, max - 1)}…` : value);
const isUrl = value => /^https?:\/\/\S+$/i.test(value);
const mentions = list => list.map(id => `<@${id}>`).join(', ');
const roleMentions = list => list.map(id => `<@&${id}>`).join(', ');

function link(giveaway) {
  return `https://discord.com/channels/${giveaway.guildId}/${giveaway.channelId}/${giveaway.messageId}`;
}

function canHost(member) {
  if (!member) return false;
  if (member.permissions.has(PermissionFlagsBits.Administrator)) return true;

  const settings = getSettings(member.guild?.id);

  if (settings.hostRoleIds.length) {
    return settings.hostRoleIds.some(id => member.roles.cache.has(id));
  }

  return member.permissions.has(PermissionFlagsBits.ManageMessages);
}

function hostError(guildId) {
  const settings = getSettings(guildId);

  return settings.hostRoleIds.length
    ? `Il te faut l'un de ces rôles pour gérer les giveaways : ${roleMentions(settings.hostRoleIds)}.`
    : 'Tu dois avoir la permission Gérer les messages.';
}

function participationError(member, settings = getSettings(member.guild?.id)) {
  const has = id => member.roles.cache.has(id);
  const required = settings.requiredRoleIds;
  const forbidden = settings.forbiddenRoleIds.filter(has);

  if (forbidden.length) {
    return embed.format(settings.messages.forbiddenRole, { roles: roleMentions(forbidden) });
  }

  if (required.length) {
    const ok = settings.requiredRolesMode === 'all'
      ? required.every(has)
      : required.some(has);

    if (!ok) {
      return embed.format(settings.messages.missingRole, { roles: roleMentions(required) });
    }
  }

  return null;
}

function payload(client, giveaway, { ping = false, preview = false } = {}) {
  const settings = getSettings(giveaway.guildId);
  const active = giveaway.status === 'active';
  const cancelled = giveaway.status === 'cancelled';
  const winners = giveaway.winners || [];
  const timestamp = Math.floor(giveaway.endsAt / 1000);
  const e = settings.embed;

  const vars = {
    prize:       escapeMarkdown(giveaway.prize),
    host:        `<@${giveaway.hostId}>`,
    winnerCount: giveaway.winnerCount,
    entries:     giveaway.participants.length,
    timeLeft:    `<t:${timestamp}:${settings.time.remainingFormat}>`,
    endDate:     `<t:${timestamp}:${settings.time.endDateFormat}>`,
    id:          giveaway.messageId ?? '—',
    winners:     mentions(winners),
  };

  let title = e.titleActive;
  let color = settings.colors.active;
  let description = embed.format(e.description, vars);

  if (cancelled) {
    title = e.titleCancelled;
    color = settings.colors.cancelled;
    description = [embed.format(e.descriptionEnded, vars), embed.format(e.cancelledLine, vars)]
      .filter(Boolean).join('\n\n');
  } else if (!active) {
    title = giveaway.rerolls ? e.titleReroll : e.titleEnded;
    color = settings.colors.ended;
    description = [
      embed.format(e.descriptionEnded, vars),
      embed.format(winners.length ? e.winnersLine : e.noWinnerLine, vars),
    ].filter(Boolean).join('\n\n');
  }

  const giveawayEmbed = new EmbedBuilder()
    .setColor(color)
    .setTimestamp();

  if (title) giveawayEmbed.setTitle(truncate(embed.format(title, vars), 256));
  giveawayEmbed.setDescription(truncate(description || '\u200b', 4096));

  const footer = embed.format(e.footer, vars);
  if (footer) giveawayEmbed.setFooter({ text: truncate(footer, 2048) });

  const thumbnail = e.thumbnail === 'bot'
    ? client?.user?.displayAvatarURL()
    : e.thumbnail === 'host'
      ? giveaway.hostAvatar
      : e.thumbnail;

  if (thumbnail && isUrl(thumbnail)) giveawayEmbed.setThumbnail(thumbnail);
  if (e.image && isUrl(e.image)) giveawayEmbed.setImage(e.image);

  const b = settings.button;
  const button = new ButtonBuilder()
    .setCustomId(BUTTON_ID)
    .setLabel(truncate(active ? b.label : cancelled ? b.labelCancelled : b.labelEnded, 80))
    .setStyle(active ? b.style : ButtonStyle.Secondary)
    .setDisabled(!active || preview);

  if (b.emoji) button.setEmoji(b.emoji);

  const pingRoleId = giveaway.pingRoleId;
  const content = active && pingRoleId
    ? truncate(embed.format(settings.pingMessage, { role: `<@&${pingRoleId}>` }), 2000)
    : '';

  return {
    content,
    embeds: [giveawayEmbed],
    components: [new ActionRowBuilder().addComponents(button)],
    allowedMentions: {
      parse: [],
      roles: ping && pingRoleId ? [pingRoleId] : [],
    },
  };
}

async function fetchChannel(client, giveaway) {
  const channel = await client.channels.fetch(giveaway.channelId);

  if (!channel?.isTextBased() || !channel.messages) {
    throw new Error('Le salon du giveaway est introuvable ou inaccessible.');
  }

  return channel;
}

async function updateMessage(client, giveaway) {
  const channel = await fetchChannel(client, giveaway);
  const message = await channel.messages.fetch(giveaway.messageId);

  await message.edit(payload(client, giveaway));
  return commit({ ...records[giveaway.messageId], pendingUpdate: false });
}

async function tryUpdate(client, giveaway) {
  try {
    await updateMessage(client, giveaway);
    return true;
  } catch (error) {
    console.error(`[GIVEAWAY UPDATE ${giveaway.messageId}]`, error);

    if ([10003, 10008].includes(Number(error.code))) {
      commit({ ...records[giveaway.messageId], pendingUpdate: false });
    }

    return false;
  }
}

async function announce(client, giveaway) {
  const settings = getSettings(giveaway.guildId);
  const winners = giveaway.winners || [];
  const vars = {
    winner: mentions(winners),
    winners: mentions(winners),
    prize: escapeMarkdown(giveaway.prize),
    host: `<@${giveaway.hostId}>`,
    link: link(giveaway),
  };

  const template = !winners.length
    ? settings.messages.noWinner
    : giveaway.rerolls
      ? settings.messages.reroll
      : settings.messages.win;

  if (template) {
    try {
      const channel = await fetchChannel(client, giveaway);

      await channel.send({
        content: truncate(embed.format(template, vars), 2000),
        reply: { messageReference: giveaway.messageId, failIfNotExists: false },
        allowedMentions: { parse: [], users: winners, repliedUser: false },
      });
    } catch (error) {
      if (![10003, 10008, 50001, 50013].includes(Number(error.code))) throw error;
      console.error(`[GIVEAWAY ANNOUNCE ${giveaway.messageId}]`, error);
    }
  }

  if (settings.dmWinners && winners.length) {
    const guild = client.guilds.cache.get(giveaway.guildId);

    for (const id of winners) {
      const content = embed.format(settings.messages.dm, {
        ...vars,
        winner: `<@${id}>`,
        server: escapeMarkdown(guild?.name ?? 'le serveur'),
      });

      if (!content) continue;

      await client.users
        .send(id, { content: truncate(content, 2000) })
        .catch(() => {});
    }
  }

  commit({ ...records[giveaway.messageId], pendingAnnounce: false });
}

async function tryAnnounce(client, giveaway) {
  try {
    await announce(client, giveaway);
    return true;
  } catch (error) {
    console.error(`[GIVEAWAY ANNOUNCE ${giveaway.messageId}]`, error);
    return false;
  }
}

async function publish(client, giveaway) {
  const published = await tryUpdate(client, giveaway);
  if (giveaway.pendingAnnounce) await tryAnnounce(client, giveaway);
  return published;
}

async function eligibleParticipants(client, giveaway, excluded = []) {
  const guild = await client.guilds.fetch(giveaway.guildId);
  const excludedIds = new Set(excluded);

  const candidates = [...new Set(giveaway.participants)]
    .filter(id => !excludedIds.has(id));

  const settings = getSettings(giveaway.guildId);
  const eligible = [];

  for (let i = 0; i < candidates.length; i += 5) {
    const members = await Promise.all(
      candidates.slice(i, i + 5).map(async id => {
        try {
          return await guild.members.fetch({
            user: id,
            force: true,
          });
        } catch (error) {
          if (Number(error.code) === 10007) return null;
          throw error;
        }
      })
    );

    for (const member of members) {
      if (member && !member.user.bot && !participationError(member, settings)) {
        eligible.push(member.id);
      }
    }
  }

  return eligible;
}

function draw(list, count) {
  const pool = [...list];
  const winners = [];

  while (pool.length && winners.length < count) {
    const index = randomInt(pool.length);
    winners.push(pool.splice(index, 1)[0]);
  }

  return winners;
}

async function finishUnlocked(client, giveaway) {
  if (giveaway.status !== 'active') {
    throw new Error('Ce giveaway est déjà terminé ou annulé.');
  }

  const eligible = await eligibleParticipants(client, giveaway);
  const winners = draw(eligible, giveaway.winnerCount);

  const updated = commit({
    ...giveaway,
    status: 'ended',
    endedAt: Date.now(),
    winners,
    winnerHistory: winners,
    pendingUpdate: true,
    pendingAnnounce: true,
  });

  const published = await publish(client, updated);
  return { giveaway: updated, published };
}

async function resolveChannel(message) {
  const settings = getSettings(message.guild.id);

  if (!settings.defaultChannelId) return message.channel;

  const channel = await message.guild.channels
    .fetch(settings.defaultChannelId)
    .catch(() => null);

  if (!channel || channel.guildId !== message.guild.id || !channel.isTextBased()) {
    throw new Error(
      'Le salon par défaut des giveaways est introuvable ou n\'est pas un salon textuel.\n' +
      `Change-le avec \`${config.prefix}gconfig set salon #salon\` ` +
      `ou retire-le avec \`${config.prefix}gconfig reset salon\`.`
    );
  }

  return channel;
}

async function create(message, duration, winnerCount, prize) {
  if (!message.guild) {
    throw new Error('Cette commande doit être utilisée sur un serveur.');
  }

  if (!canHost(message.member)) {
    throw new Error(hostError(message.guild.id));
  }

  const settings = getSettings(message.guild.id);
  const channel = await resolveChannel(message);

  const botMember = message.guild.members.me
    || await message.guild.members.fetchMe();

  const permissions = channel.permissionsFor(botMember);
  const required = [
    PermissionFlagsBits.ViewChannel,
    PermissionFlagsBits.SendMessages,
    PermissionFlagsBits.EmbedLinks,
    PermissionFlagsBits.ReadMessageHistory,
  ];

  if (!permissions?.has(required)) {
    throw new Error(
      `Il me faut les permissions Voir le salon, Envoyer des messages, ` +
      `Intégrer des liens et Voir les anciens messages dans ${channel}.`
    );
  }

  init(message.client);

  const giveaway = {
    messageId: null,
    guildId: message.guild.id,
    channelId: channel.id,
    hostId: message.author.id,
    hostAvatar: message.author.displayAvatarURL(),
    prize,
    winnerCount,
    endsAt: Date.now() + duration,
    status: 'active',
    participants: [],
    winners: [],
    winnerHistory: [],
    rerolls: 0,
    pingRoleId: settings.pingRoleId,
    pendingUpdate: true,
    pendingAnnounce: false,
  };

  const sent = await channel.send(payload(message.client, giveaway, { ping: true }));
  giveaway.messageId = sent.id;

  try {
    commit(giveaway);
  } catch (error) {
    await sent.delete().catch(() => {});
    throw error;
  }

  await exclusive(sent.id, () => tryUpdate(message.client, giveaway));

  return sent;
}

async function handleButton(interaction) {
  if (!interaction.isButton() || interaction.customId !== BUTTON_ID) {
    return false;
  }

  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  try {
    if (!interaction.inGuild()) {
      throw new Error('Cette interaction doit être utilisée sur un serveur.');
    }

    if (interaction.user.bot) {
      throw new Error('Les bots ne peuvent pas participer.');
    }

    const member = interaction.member?.roles?.cache
      ? interaction.member
      : await (interaction.guild ?? await interaction.client.guilds.fetch(interaction.guildId))
        .members.fetch(interaction.user.id);

    await exclusive(interaction.message.id, async () => {
      const giveaway = get(interaction.message.id, interaction.guildId);

      if (giveaway.channelId !== interaction.channelId) {
        throw new Error('Ce bouton ne correspond pas au salon du giveaway.');
      }

      if (giveaway.status !== 'active' || Date.now() >= giveaway.endsAt) {
        throw new Error('Ce giveaway est terminé.');
      }

      const settings = getSettings(giveaway.guildId);
      const alreadyEntered = giveaway.participants.includes(interaction.user.id);

      if (!alreadyEntered) {
        const roleError = participationError(member, settings);
        if (roleError) {
          await interaction.editReply({ content: roleError, allowedMentions: { parse: [] } });
          return;
        }
      }

      const participants = alreadyEntered
        ? giveaway.participants.filter(id => id !== interaction.user.id)
        : [...giveaway.participants, interaction.user.id];

      commit({
        ...giveaway,
        participants,
        pendingUpdate: true,
      });

      await interaction.editReply({
        content: alreadyEntered ? settings.messages.left : settings.messages.joined,
        allowedMentions: { parse: [] },
      });
    });
  } catch (error) {
    await interaction.editReply({
      content: `❌ ${error.message}`,
      allowedMentions: { parse: [] },
    });
  }

  return true;
}

async function manage(client, id, guildId, action) {
  return exclusive(id, async () => {
    const giveaway = get(id, guildId);

    if (action === 'end') {
      return finishUnlocked(client, giveaway);
    }

    if (action === 'cancel') {
      if (giveaway.status !== 'active') {
        throw new Error('Seul un giveaway en cours peut être annulé.');
      }

      const updated = commit({
        ...giveaway,
        status: 'cancelled',
        endedAt: Date.now(),
        pendingUpdate: true,
      });

      const published = await tryUpdate(client, updated);
      return { giveaway: updated, published };
    }

    if (action === 'reroll') {
      if (giveaway.status !== 'ended') {
        throw new Error('Il faut terminer le giveaway avant de refaire un tirage.');
      }

      const eligible = await eligibleParticipants(
        client,
        giveaway,
        giveaway.winnerHistory || giveaway.winners
      );

      if (!eligible.length) {
        throw new Error('Aucun nouveau participant éligible à tirer.');
      }

      const winners = draw(eligible, giveaway.winnerCount);

      const updated = commit({
        ...giveaway,
        winners,
        winnerHistory: [
          ...new Set([
            ...(giveaway.winnerHistory || giveaway.winners),
            ...winners,
          ]),
        ],
        rerolls: (giveaway.rerolls || 0) + 1,
        pendingUpdate: true,
        pendingAnnounce: true,
      });

      const published = await publish(client, updated);
      return { giveaway: updated, published };
    }

    throw new Error('Action inconnue.');
  });
}

function managementCommand(action) {
  const definitions = {
    end: {
      name: 'gend',
      aliases: ['giveawayend'],
      description: 'Termine un giveaway et tire les gagnants.',
      success: 'Le giveaway a été terminé.',
    },
    reroll: {
      name: 'greroll',
      aliases: ['giveawayreroll'],
      description: 'Tire de nouveaux gagnants pour un giveaway terminé.',
      success: 'Un nouveau tirage a été effectué.',
    },
    cancel: {
      name: 'gcancel',
      aliases: ['giveawaycancel'],
      description: 'Annule un giveaway sans tirer de gagnants.',
      success: 'Le giveaway a été annulé.',
    },
  };

  const definition = definitions[action];

  return {
    name: definition.name,
    aliases: definition.aliases,
    description: definition.description,
    usage: `${definition.name} <ID|lien du message>`,
    category: 'Giveaway',
    botPerms: [
      PermissionFlagsBits.SendMessages,
      PermissionFlagsBits.EmbedLinks,
    ],

    async execute(message, args) {
      try {
        if (!message.guild) {
          throw new Error('Cette commande doit être utilisée sur un serveur.');
        }

        if (!canHost(message.member)) {
          throw new Error(hostError(message.guild.id));
        }

        const id = parseMessageId(args[0], message.guild.id);

        if (!id) {
          throw new Error(
            `Utilisation : ${config.prefix}${definition.name} <ID|lien du message>`
          );
        }

        init(message.client);

        const result = await manage(
          message.client,
          id,
          message.guild.id,
          action
        );

        const publicationNote = result.published
          ? ''
          : '\nLa sauvegarde est effectuée, mais le message Discord ' +
            'n’a pas pu être mis à jour. Vérifie les logs et les permissions.';

        return message.reply({
          embeds: [
            embed.success(
              'Giveaway',
              definition.success + publicationNote
            ),
          ],
          allowedMentions: { parse: [] },
        });
      } catch (error) {
        console.error(`[GIVEAWAY ${action.toUpperCase()}]`, error);

        return message.reply({
          embeds: [embed.error('Erreur', error.message)],
          allowedMentions: { parse: [] },
        });
      }
    },
  };
}

function init(client) {
  if (initializedClients.has(client)) return;
  initializedClients.add(client);

  let running = false;

  async function tick() {
    if (!client.isReady() || running) return;
    running = true;

    try {
      for (const snapshot of Object.values(records)) {
        const due = snapshot.status === 'active'
          && snapshot.endsAt <= Date.now();

        if (
          (!due && !snapshot.pendingUpdate && !snapshot.pendingAnnounce)
          || locks.has(snapshot.messageId)
        ) {
          continue;
        }

        try {
          await exclusive(snapshot.messageId, async () => {
            const current = records[snapshot.messageId];

            if (
              current.status === 'active'
              && current.endsAt <= Date.now()
            ) {
              await finishUnlocked(client, current);
              return;
            }

            if (current.pendingUpdate) {
              await tryUpdate(client, current);
            }

            if (records[snapshot.messageId].pendingAnnounce) {
              await tryAnnounce(client, records[snapshot.messageId]);
            }
          });
        } catch (error) {
          console.error(
            `[GIVEAWAY CHECK ${snapshot.messageId}]`,
            error
          );
        }
      }
    } finally {
      running = false;
    }
  }

  const interval = setInterval(() => {
    tick().catch(error => console.error('[GIVEAWAY TIMER]', error));
  }, 15_000);

  interval.unref();

  tick().catch(error => console.error('[GIVEAWAY INIT]', error));
}

module.exports = {
  init,
  create,
  handleButton,
  parseDuration,
  humanDuration,
  managementCommand,
  canHost,
  hostError,
  getSettings,
  toMs,
  payload,
};
