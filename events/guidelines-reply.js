const { Events, EmbedBuilder } = require('discord.js');

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction) {
        if (!interaction.isStringSelectMenu()) return;
        if (interaction.customId !== 'server_information') return;

        if (interaction.values[0] === 'dr') {
            const embed = new EmbedBuilder()
                .setTitle('Discord Regulations')
                .setDescription('Here are the Discord Regulations...')
                .setColor('#232429');
            return interaction.reply({ embeds: [embed], ephemeral: true });
        }

        if (interaction.values[0] === 'cr') {
            const embed = new EmbedBuilder()
                .setTitle('Company Regulations')
                .setDescription(`1.Respect Everyone – Treat all members with respect. Hate speech, discrimination, and harassment are strictly prohibited.

2.Follow Discord’s Terms – Ensure you comply with Discord's Terms of Service and Community Guidelines.

3.No NSFW Content – Any form of explicit content, including text, images, or links, is not allowed.

4.No Spamming or Advertising – Do not flood chats with messages, mentions, or unsolicited advertisements.

5.Use Channels Properly – Post messages in the appropriate channels to keep the server organized.

6.Listen to Staff – Moderators and administrators have the final say. Failure to comply may result in disciplinary action.

8.No Impersonation – Do not impersonate staff, community members, or public figures.

9.Report Issues Properly – If you witness a rule violation, use the proper reporting channels instead of causing drama.`)
                .setColor('#232429');
            return interaction.reply({ embeds: [embed], ephemeral: true });
        }

        if (interaction.values[0] === 'terms') {
            const embed = new EmbedBuilder()
                .setTitle('Terms and Conditions')
                .setDescription(`- Reselling Our Bots – You’re not allowed to resell, share, or redistribute our bots. Doing so will get you blacklisted.

- Avoiding Payment – No chargebacks, refunds, or trying to get out of paying after using our services. Breaking this rule means you lose access permanently.

- Disrespecting Developers – Treat the developers with respect. Harassment or rudeness won’t be tolerated, and we can refuse service if needed.`)
                .setColor('#232429');
            return interaction.reply({ embeds: [embed], ephemeral: true });
        }

        if (interaction.values[0] === 'al') {
            const embed = new EmbedBuilder()
                .setTitle('Affiliated Links')
                .setDescription(`Discord Server: https://discord.gg/8kNnaCKa
Youtube Channel: Coming Soon
Website: Coming Soon                  `)
                .setColor('#232429');
            return interaction.reply({ embeds: [embed], ephemeral: true });
        }
    },
};
