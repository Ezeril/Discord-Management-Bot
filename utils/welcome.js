const { EmbedBuilder, PermissionFlagsBits, escapeMarkdown } = require('discord.js');
const config = require('../config');
const embed = require('./embed');
const guildSettings = require('./guildSettings');

const SECTION = 'welcome';

const silencedLeaves = new Set();

const text = (value, fallback) => (typeof value === 'string' ? value : fallback);
const bool = (value, fallback) => (typeof value === 'boolean' ? value : fallback);
const id = value => (/^\d{17,20}$/.test(String(value ?? '')) ? String(value) : '');
const style = value => (value === 'text' ? 'text' : 'embed');

const DEFAULTS = {
  join: {
    title: '👋 Bienvenue sur {server} !',
    message:
      'Salut {user}, bienvenue sur **{server}** !\n' +
      'Nous sommes maintenant **{memberCount}** membres.\n' +
      'Pense à lire le règlement et amuse-toi bien 🎉',
    color: '#57F287',
  },
  leave: {
    title: '😢 Au revoir',
    message:
      '**{displayName}** a quitté le serveur.\n' +
      'Nous sommes maintenant **{memberCount}** membres.',
    color: '#ED4245',
  },
};

function resolve(w = {}) {
  const join = w.join ?? {};
  const leave = w.leave ?? {};
  const joinChannelId = id(join.channelId);

  return Object.freeze({
    ignoreBots: bool(w.ignoreBots, true),
    footer: text(w.footer, '{server} • {memberCount} membres'),
    dmMessage: text(w.dmMessage, ''),

    join: {
      enabled: bool(join.enabled, true),
      channelId: joinChannelId,
      style: style(join.style),
      mention: bool(join.mention, true),
      title: text(join.title, DEFAULTS.join.title),
      message: text(join.message, DEFAULTS.join.message),
      color: embed.toColor(join.color, DEFAULTS.join.color),
      thumbnail: text(join.thumbnail, 'avatar'),
      image: text(join.image, ''),
    },

    leave: {
      enabled: bool(leave.enabled, true),
      channelId: id(leave.channelId) || joinChannelId,
      ownChannelId: id(leave.channelId),
      style: style(leave.style),
      title: text(leave.title, DEFAULTS.leave.title),
      message: text(leave.message, DEFAULTS.leave.message),
      color: embed.toColor(leave.color, DEFAULTS.leave.color),
      thumbnail: text(leave.thumbnail, 'avatar'),
      image: text(leave.image, ''),
    },
  });
}

function getSettings(guildId) {
  const overrides = guildId ? guildSettings.getSection(guildId, SECTION) : {};
  return resolve(guildSettings.merge(config.welcome ?? {}, overrides));
}

const truncate = (value, max) => (value.length > max ? `${value.slice(0, max - 1)}…` : value);
const isUrl = value => /^https?:\/\/\S+$/i.test(value);

function variables(member) {
  const user = member.user;

  return {
    user: `<@${member.id}>`,
    username: escapeMarkdown(user?.username ?? 'Membre inconnu'),
    displayName: escapeMarkdown(member.displayName ?? user?.globalName ?? user?.username ?? 'Membre inconnu'),
    userId: member.id,
    server: escapeMarkdown(member.guild.name),
    memberCount: member.guild.memberCount ?? '?',
    createdAt: user?.createdTimestamp
      ? `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`
      : 'inconnue',
  };
}

function buildMessage(type, member, settings = getSettings(member.guild.id), { preview = false } = {}) {
  const options = settings[type];
  const vars = variables(member);
  const body = embed.format(options.message, vars);
  const mention = type === 'join' && options.mention ? `<@${member.id}>` : '';

  const allowedMentions = {
    parse: [],
    users: !preview && type === 'join' ? [member.id] : [],
  };

  if (options.style === 'text') {
    return {
      content: truncate(body || '\u200b', 2000),
      allowedMentions,
    };
  }

  const e = new EmbedBuilder()
    .setColor(options.color)
    .setDescription(truncate(body || '\u200b', 4096));

  const title = embed.format(options.title, vars);
  if (title) e.setTitle(truncate(title, 256));

  const footer = embed.format(settings.footer, vars);
  if (footer) e.setFooter({ text: truncate(footer, 2048) });

  if (config.embeds?.timestamp !== false) e.setTimestamp();

  const thumbnail = options.thumbnail === 'avatar'
    ? member.user?.displayAvatarURL({ size: 256 })
    : options.thumbnail === 'server'
      ? member.guild.iconURL({ size: 256 })
      : options.thumbnail;

  if (thumbnail && isUrl(thumbnail)) e.setThumbnail(thumbnail);
  if (options.image && isUrl(options.image)) e.setImage(options.image);

  return {
    content: mention,
    embeds: [e],
    allowedMentions,
  };
}

function channelProblem(channel) {
  if (!channel) return 'salon introuvable';
  if (!channel.isTextBased?.()) return 'ce n\'est pas un salon textuel';

  const me = channel.guild?.members.me;
  const permissions = me && channel.permissionsFor(me);

  if (!permissions?.has([
    PermissionFlagsBits.ViewChannel,
    PermissionFlagsBits.SendMessages,
    PermissionFlagsBits.EmbedLinks,
  ])) {
    return 'il me manque Voir le salon, Envoyer des messages ou Intégrer des liens';
  }

  return null;
}

async function send(type, member) {
  const settings = getSettings(member.guild.id);
  const options = settings[type];

  if (!options.enabled || !options.channelId) return false;
  if (settings.ignoreBots && member.user?.bot) return false;

  const channel = member.guild.channels.cache.get(options.channelId)
    ?? await member.guild.channels.fetch(options.channelId).catch(() => null);

  const problem = channelProblem(channel);
  if (problem) {
    console.warn(`[WELCOME] Message ${type === 'join' ? 'd\'arrivée' : 'de départ'} non envoyé : ${problem}.`);
    return false;
  }

  try {
    await channel.send(buildMessage(type, member, settings));
    return true;
  } catch (error) {
    console.error(`[WELCOME ${type.toUpperCase()}]`, error);
    return false;
  }
}

async function sendDm(member) {
  const settings = getSettings(member.guild.id);
  if (!settings.dmMessage || (settings.ignoreBots && member.user?.bot)) return false;

  const content = embed.format(settings.dmMessage, variables(member));
  if (!content) return false;

  return member
    .send({ content: truncate(content, 2000), allowedMentions: { parse: [] } })
    .then(() => true)
    .catch(() => false);
}

function silenceLeave(guildId, userId) {
  const key = `${guildId}:${userId}`;
  silencedLeaves.add(key);
  setTimeout(() => silencedLeaves.delete(key), 60_000).unref();
}

function isSilenced(guildId, userId) {
  return silencedLeaves.delete(`${guildId}:${userId}`);
}

module.exports = {
  getSettings,
  buildMessage,
  channelProblem,
  send,
  sendDm,
  silenceLeave,
  isSilenced,
};
