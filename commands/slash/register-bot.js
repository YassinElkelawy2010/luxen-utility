const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const Bot = require('../../models/bot');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('register-bot')
        .setDescription('Register a bot in the system')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addUserOption(option =>
            option.setName('owner')
                .setDescription('Select the bot owner')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('serverid')
                .setDescription('ID of the server')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('name')
                .setDescription('Name of the bot')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('botid')
                .setDescription('ID of the bot')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('invite')
                .setDescription('Server invite link')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('expire')
                .setDescription('Expiration date (YYYY-MM-DD)')
                .setRequired(true)),

    async execute(interaction) {
        if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return interaction.reply({ content: 'You do not have permission to use this command.', ephemeral: true });
        }

        const staffMemberId = interaction.user.id;
        const ownerId = interaction.options.getUser('owner').id;
        const serverId = interaction.options.getString('serverid');
        const botName = interaction.options.getString('name');
        const botId = interaction.options.getString('botid');
        const serverInviteLink = interaction.options.getString('invite');
        const expireDateInput = interaction.options.getString('expire');

        const expireDate = new Date(expireDateInput);
        if (isNaN(expireDate)) {
            return interaction.reply({ content: 'Invalid date format. Use YYYY-MM-DD.', ephemeral: true });
        }

        try {
            const botEntry = new Bot({
                staffMemberId,
                ownerId,
                serverId,
                botId,
                serverInviteLink,
                expireDate,
                name: botName
            });
            await botEntry.save();
            await interaction.reply({ content: `Bot ${botName} (${botId}) registered successfully.` });
        } catch (err) {
            console.error(err);
            await interaction.reply({ content: 'Error registering bot. It may already exist.', ephemeral: true });
        }
    }
};
