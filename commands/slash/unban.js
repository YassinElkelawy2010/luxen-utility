const { SlashCommandBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unban')
        .setDescription('Unban a user')
        .addStringOption(option =>
            option.setName('userid')
                .setDescription('ID of the user to unban')
                .setRequired(true)
        ),

    async execute(interaction) {
        const userId = interaction.options.getString('userid');

        if (!interaction.member.roles.highest.position || 
            interaction.member.roles.highest.position < interaction.guild.roles.cache.get('1416327440112025691').position
        ) return interaction.reply({ content: 'You do not have permission', ephemeral: true });

        const modal = new ModalBuilder()
            .setCustomId(`unbanModal_${userId}`)
            .setTitle('Unban User');

        const reasonInput = new TextInputBuilder()
            .setCustomId('reason')
            .setLabel('Reason for unban')
            .setStyle(TextInputStyle.Paragraph)
            .setRequired(true);

        const proofInput = new TextInputBuilder()
            .setCustomId('proof')
            .setLabel('Proof / Notes')
            .setStyle(TextInputStyle.Paragraph)
            .setRequired(false);

        modal.addComponents(
            new ActionRowBuilder().addComponents(reasonInput),
            new ActionRowBuilder().addComponents(proofInput)
        );

        await interaction.showModal(modal);
    }
};
