const { Events, EmbedBuilder } = require('discord.js');
const Moderation = require('../models/moderation');

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction) {
        if (!interaction.isModalSubmit()) return;

        // Kick modal
        if (interaction.customId.startsWith('kickModal_')) {
            const userId = interaction.customId.split('_')[1];
            const member = await interaction.guild.members.fetch(userId).catch(() => null);
            if (!member) return interaction.reply({ content: 'User not found', ephemeral: true });

            const reason = interaction.fields.getTextInputValue('reason');
            const proof = interaction.fields.getTextInputValue('proof');

            await Moderation.create({
                moderatorId: interaction.user.id,
                userId: member.id,
                type: 'kick',
                reason: `${reason} | Proof: ${proof}`
            });

            const dmEmbed = new EmbedBuilder()
                .setTitle('Server Kick')
                .setDescription(`Hello, You have been kicked from **${interaction.guild.name}** for the following reason. If you think this is unfair, please contact the Ownership Team.

**Reason:** ${reason}
**Proof:** ${proof}`)
                .setColor('#232429');

            try { await member.send({ embeds: [dmEmbed] }); } catch {}

            await member.kick(reason);

            await interaction.reply({ content: `Kicked ${member.user.tag}`, ephemeral: true });
        }

    }
};
