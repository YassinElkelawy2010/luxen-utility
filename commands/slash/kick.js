const { SlashCommandBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Kick a user')
        .addUserOption(option => 
            option.setName('target')
                .setDescription('User to kick')
                .setRequired(true)
        ),

    async execute(interaction) {
        const member = interaction.options.getMember('target');

        if (!interaction.member.roles.highest.position || 
            interaction.member.roles.highest.position < interaction.guild.roles.cache.get('1416327440112025691').position
        ) return interaction.reply({ content: 'You do not have permission', ephemeral: true });

        const modal = new ModalBuilder()
            .setCustomId(`kickModal_${member.id}`)
            .setTitle('Kick User');

        const reasonInput = new TextInputBuilder()
            .setCustomId('reason')
            .setLabel('Reason')
            .setStyle(TextInputStyle.Paragraph)
            .setRequired(true);

        const proofInput = new TextInputBuilder()
            .setCustomId('proof')
            .setLabel('Proof')
            .setStyle(TextInputStyle.Paragraph)
            .setRequired(true);

        modal.addComponents(
            new ActionRowBuilder().addComponents(reasonInput),
            new ActionRowBuilder().addComponents(proofInput)
        );

        await interaction.showModal(modal);
    }
};
