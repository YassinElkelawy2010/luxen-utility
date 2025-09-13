const { Events, EmbedBuilder } = require('discord.js');
const Moderation = require('../models/moderation');

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction) {
        if (!interaction.isModalSubmit()) return;

        // Warn modal
        if (interaction.customId.startsWith('warnModal_')) {
            const userId = interaction.customId.split('_')[1];
            const member = await interaction.guild.members.fetch(userId).catch(() => null);
            if (!member) return interaction.reply({ content: 'User not found', ephemeral: true });

            const reason = interaction.fields.getTextInputValue('reason');
            const proof = interaction.fields.getTextInputValue('proof');

            await Moderation.create({
                moderatorId: interaction.user.id,
                userId: member.id,
                type: 'warn',
                reason: `${reason} | Proof: ${proof}`
            });

            const dmEmbed = new EmbedBuilder()
                .setTitle('Server Warning')
                .setDescription(`Hello, You have been warned in **${interaction.guild.name}** for the following reason. If you think this is unfair, please contact the Ownership Team.

**Reason:** ${reason}
**Proof:** ${proof}`)
                .setColor('#232429');

            try { await member.send({ embeds: [dmEmbed] }); } catch {}

            await interaction.reply({ content: `Warned ${member.user.tag}`, ephemeral: true });
        }

    }
};
