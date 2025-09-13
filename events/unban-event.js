const { Events, EmbedBuilder } = require('discord.js');
const Moderation = require('../models/moderation');

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction) {
        if (!interaction.isModalSubmit()) return;

        // Unban modal
        if (interaction.customId.startsWith('unbanModal_')) {
            const userId = interaction.customId.split('_')[1];

            const reason = interaction.fields.getTextInputValue('reason');
            const proof = interaction.fields.getTextInputValue('proof');

            await Moderation.create({
                moderatorId: interaction.user.id,
                userId: userId,
                type: 'unban',
                reason: `${reason} | Proof: ${proof}`
            });

            try {
                await interaction.guild.bans.remove(userId, reason);
            } catch (err) {
                return interaction.reply({ content: 'User is not banned or ID invalid.', ephemeral: true });
            }

            const dmEmbed = new EmbedBuilder()
                .setTitle('Server Unban')
                .setDescription(`Hello, You have been unbanned from **${interaction.guild.name}**.

**Reason:** ${reason}
${proof ? `**Proof/Notes:** ${proof}` : ''}`)
                .setColor('#232429');

            try { 
                const user = await interaction.client.users.fetch(userId);
                await user.send({ embeds: [dmEmbed] }); 
            } catch {}

            await interaction.reply({ content: `Unbanned user with ID ${userId}`, ephemeral: true });
        }

    }
};
