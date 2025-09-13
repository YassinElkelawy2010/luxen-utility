const { Events, EmbedBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, MessageFlags } = require('discord.js');
const ManageBot = require('../models/managebot');
const Notification = require('../models/notification');

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction, client) {
        if (!interaction.isStringSelectMenu()) return;

        switch (interaction.values[0]) {

            case 'change_name': {
                const nameModal = new ModalBuilder()
                    .setCustomId('change_name_modal')
                    .setTitle('Change Bot Name')
                    .addComponents(
                        new ActionRowBuilder().addComponents(
                            new TextInputBuilder()
                                .setCustomId('new_name')
                                .setLabel('Enter new bot name')
                                .setStyle(TextInputStyle.Short)
                                .setRequired(true)
                        )
                    );

                await interaction.showModal(nameModal);
                const successEmbed = new EmbedBuilder()
                    .setTitle('Success')
                    .setDescription('Bot name modal sent successfully!')
                    .setColor('#232429');
                return interaction.followUp({ embeds: [successEmbed], flags: MessageFlags.Ephemeral });
            }

            case 'change_status': {
                const statusModal = new ModalBuilder()
                    .setCustomId('change_status_modal')
                    .setTitle('Change Bot Status')
                    .addComponents(
                        new ActionRowBuilder().addComponents(
                            new TextInputBuilder()
                                .setCustomId('status_type')
                                .setLabel('Status type (online, idle, dnd, invisible)')
                                .setStyle(TextInputStyle.Short)
                                .setRequired(true)
                        ),
                        new ActionRowBuilder().addComponents(
                            new TextInputBuilder()
                                .setCustomId('status_text1')
                                .setLabel('Status text 1 (Playing, Watching)')
                                .setStyle(TextInputStyle.Short)
                                .setRequired(true)
                        ),
                        new ActionRowBuilder().addComponents(
                            new TextInputBuilder()
                                .setCustomId('status_text2')
                                .setLabel('Status text 2 (custom message)')
                                .setStyle(TextInputStyle.Short)
                                .setRequired(true)
                        )
                    );

                await interaction.showModal(statusModal);
                const successEmbed = new EmbedBuilder()
                    .setTitle('Success')
                    .setDescription('Bot status modal sent successfully!')
                    .setColor('#232429');
                return interaction.followUp({ embeds: [successEmbed], flags: MessageFlags.Ephemeral });
            }

            case 'change_profile_picture': {
                const botEntry = await ManageBot.findOne({ botId: interaction.user.id });
                if (!botEntry) {
                    return interaction.reply({ content: 'Bot entry not found.', flags: MessageFlags.Ephemeral });
                }

                const pfpUrl = `https://2831/changepfp$${botEntry.name}6r321$${botEntry.botId}$customrandomurlk`;
                const embed = new EmbedBuilder()
                    .setTitle('Change Bot Profile Picture')
                    .setDescription(`[Click here to change your bot's profile picture](${pfpUrl})`)
                    .setColor('#232429');

                const successEmbed = new EmbedBuilder()
                    .setTitle('Success')
                    .setDescription('Profile picture link sent successfully!')
                    .setColor('#232429');

                await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
                return interaction.followUp({ embeds: [successEmbed], flags: MessageFlags.Ephemeral });
            }

            case 'contact_support': {
                const embed = new EmbedBuilder()
                    .setTitle('Contact Support')
                    .setDescription('Support has been notified. Please wait for a response.')
                    .setColor('#232429');

                const successEmbed = new EmbedBuilder()
                    .setTitle('Success')
                    .setDescription('Support request sent successfully!')
                    .setColor('#232429');

                await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
                return interaction.followUp({ embeds: [successEmbed], flags: MessageFlags.Ephemeral });
            }

            case 'renew_subscription': {
                const embed = new EmbedBuilder()
                    .setTitle('Renew Subscription')
                    .setDescription('Please provide the number of days to renew your subscription.')
                    .setColor('#232429');

                const successEmbed = new EmbedBuilder()
                    .setTitle('Success')
                    .setDescription('Subscription renewal request sent successfully!')
                    .setColor('#232429');

                await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
                return interaction.followUp({ embeds: [successEmbed], flags: MessageFlags.Ephemeral });
            }

            case 'notifications_settings': {
                let notificationEntry = await Notification.findOne({ userId: interaction.user.id });
                
                if (!notificationEntry) {
                    notificationEntry = new Notification({
                        userId: interaction.user.id,
                        notification: 'enabled',
                        when: new Date(),
                        date: new Date()
                    });
                    await notificationEntry.save();
                } else {
                    notificationEntry.notification = notificationEntry.notification === 'enabled' ? 'disabled' : 'enabled';
                    notificationEntry.date = new Date();
                    await notificationEntry.save();
                }

                const embed = new EmbedBuilder()
                    .setTitle('Notification Settings Updated')
                    .setDescription(`Notifications are now **${notificationEntry.notification}**.`)
                    .setColor('#232429');

                const successEmbed = new EmbedBuilder()
                    .setTitle('Success')
                    .setDescription('Notification settings updated successfully!')
                    .setColor('#232429');

                await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
                return interaction.followUp({ embeds: [successEmbed], flags: MessageFlags.Ephemeral });
            }

            default:
                return interaction.reply({ content: 'Invalid option.', flags: MessageFlags.Ephemeral });
        }
    }
};
