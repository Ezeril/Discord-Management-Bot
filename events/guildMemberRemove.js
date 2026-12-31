const welcome = require('../utils/welcome');

module.exports = {
  name: 'guildMemberRemove',
  async execute(member, client) {
    if (welcome.isSilenced(member.guild.id, member.id)) return;
    if (client.lockedDown.get(member.guild.id)) return;

    await welcome.send('leave', member);
  },
};
