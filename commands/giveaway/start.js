const { PermissionFlagsBits } = require('discord.js');
const config = require('../../config');
const embed = require('../../utils/embed');
const giveaways = require('../../utils/giveaways');

module.exports = {
  name: 'gstart',
  aliases: ['giveawaystart'],
  description: 'Lance un giveaway (dans le salon actuel ou le salon par défaut défini avec +gconfig).',
  usage: 'gstart <durée> [nombre de gagnants] <lot>',
  category: 'Giveaway',
  botPerms: [
    PermissionFlagsBits.ViewChannel,
    PermissionFlagsBits.SendMessages,
    PermissionFlagsBits.EmbedLinks,
    PermissionFlagsBits.ReadMessageHistory,
  ],

  async execute(message, args) {
    try {
      if (!giveaways.canHost(message.member)) {
        throw new Error(giveaways.hostError(message.guild.id));
      }

      const settings = giveaways.getSettings(message.guild.id);

      const min = giveaways.humanDuration(settings.minDuration);
      const max = giveaways.humanDuration(settings.maxDuration);
      const duration = giveaways.parseDuration(args[0], message.guild.id);

      if (!duration) {
        throw new Error(
          `Durée invalide : utilise s, m, h ou d, entre ${min} et ${max}.\n` +
          `Exemple : ${config.prefix}gstart 1h ${settings.defaultWinners} Nitro Discord`
        );
      }

      let winnerCount = settings.defaultWinners;
      let prizeStart = 1;

      if (/^\d+$/.test(args[1] || '') && args.length > 2) {
        winnerCount = Number(args[1]);
        prizeStart = 2;
      }

      if (!Number.isSafeInteger(winnerCount) || winnerCount < 1 || winnerCount > settings.maxWinners) {
        throw new Error(`Tu peux choisir entre 1 et ${settings.maxWinners} gagnant(s).`);
      }

      const prize = args.slice(prizeStart).join(' ').trim();

      if (!prize || prize.length > 500) {
        throw new Error('Indique un lot contenant entre 1 et 500 caractères.');
      }

      const giveawayMessage = await giveaways.create(
        message,
        duration,
        winnerCount,
        prize
      );

      return message.reply({
        embeds: [
          embed.success(
            'Giveaway créé',
            `Le concours a été lancé : ${giveawayMessage.url}\n` +
            `ID : \`${giveawayMessage.id}\``
          ),
        ],
        allowedMentions: { parse: [] },
      });
    } catch (error) {
      console.error('[GIVEAWAY START]', error);

      return message.reply({
        embeds: [embed.error('Erreur', error.message)],
        allowedMentions: { parse: [] },
      });
    }
  },
};
