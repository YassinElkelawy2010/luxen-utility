const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('guidelines')
        .setDescription('View the Lenux Guidelines')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });
        const targetChannelId = interaction.channel.id;
        const image = "https://cdn.discordapp.com/attachments/1355806853350817862/1416348043107893298/lenux-guidelines.png?ex=68c68467&is=68c532e7&hm=ed71f94a19ce75159770a22c43266a0c2f843efbe8ba81b595db1d46552f1e25&";
        
        const targetChannel = await interaction.client.channels.fetch(targetChannelId).catch(() => null);

        if (!targetChannel) {
            return await interaction.editReply({ content: 'Channel not found!', ephemeral: true });
        }

        const mainembed = new EmbedBuilder()
            .setTitle(`Luxen Guidelines`)
            .setDescription(`> Welcome to the Lenux Guidelines channel. This is where you would get all the information about the server.
> 
> Ensure you have read all the information provided by the dropdowns below.
> 
> Breaking any of these rules would result in a black or a ban.`)
            .setImage(image)
            .setColor(`#232429`);

        const selectMenu = new StringSelectMenuBuilder()
            .setCustomId('server_information')
            .setPlaceholder('Select an option')
            .addOptions([
                {
                    label: 'Company Regulations',
                    description: 'View our Company Regulations',
                    value: 'cr',
                },
                {
                    label: 'Terms and Conditions',
                    description: 'View our terms and conditions',
                    value: 'terms',
                },
                {
                    label: 'Affiliated Links',
                    description: 'See our affiliated links',
                    value: 'al',
                }
            ]);

        const row = new ActionRowBuilder().addComponents(selectMenu);

        await targetChannel.send({
            embeds: [mainembed],
            components: [row]
        });

        await interaction.editReply({ content: 'Dashboard sent.', ephemeral: true });
    },
};