const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const Bot = require('../../models/bot');
const ManageBot = require('../../models/managebot');


module.exports = {
data: new SlashCommandBuilder()
.setName('panel')
.setDescription('View your registered bots'),


async execute(interaction) {
const userId = interaction.user.id;


const bots = await Bot.find({ ownerId: userId });
if (!bots || bots.length === 0) {
return interaction.reply({ content: 'You do not own any bots.', ephemeral: true });
}


const activeBots = bots.filter(bot => bot.expireDate > new Date());
if (activeBots.length === 0) {
return interaction.reply({ content: 'You have no active bots.', ephemeral: true });
}


let botToConfigure;
if (activeBots.length === 1) {
botToConfigure = activeBots[0];
} else {
const botOptions = activeBots.map(bot => ({ label: bot.name, value: bot.botId }));
const selectMenu = new ActionRowBuilder().addComponents(
new StringSelectMenuBuilder()
.setCustomId('select_bot_to_configure')
.setPlaceholder('Select a bot to configure')
.addOptions(botOptions)
);
return interaction.reply({ content: 'You own multiple active bots. Please select which one to configure.', components: [selectMenu], ephemeral: true });
}


const embed = new EmbedBuilder()
.setTitle(`${interaction.user.username}'s Bot Panel`)
.setColor('#232429')
.setDescription(`Hello, you can manage your bot **${botToConfigure.name}**. Renew subscriptions, change name, profile picture, and more.\n**Subscription**:`);


const registerTimestamp = `<t:${Math.floor(botToConfigure.registerDate.getTime() / 1000)}:F>`;
const expireTimestamp = `<t:${Math.floor(botToConfigure.expireDate.getTime() / 1000)}:F>`;
const remainingDays = Math.max(0, Math.ceil((botToConfigure.expireDate - new Date()) / (1000 * 60 * 60 * 24)));


embed.addFields({
name: botToConfigure.name,
value: `**Register Date:** ${registerTimestamp}\n**Expire Date:** ${expireTimestamp}\n**Remaining Days:** ${remainingDays}`,
inline: false
});


const row = new ActionRowBuilder().addComponents(
new StringSelectMenuBuilder()
.setCustomId('bot_options')
.setPlaceholder('Select an action')
.addOptions([
{ label: 'Change Name', value: 'change_name', description: 'Update the name of your bot' },
{ label: 'Change Status', value: 'change_status', description: "Change the bot's status message" },
{ label: 'Change Profile Picture', value: 'change_profile_picture', description: "Update the bot's avatar" },
{ label: 'Contact Support', value: 'contact_support', description: 'Get help from support staff' },
{ label: 'Renew Subscription', value: 'renew_subscription', description: "Extend your bot's subscription period" },
{ label: 'Notification Settings', value: 'notifications_settings', description: 'Manage notifications for your bot' }
])
);


await interaction.reply({ embeds: [embed], components: [row], ephemeral: false });
}
};