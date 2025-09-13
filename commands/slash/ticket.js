const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionsBitField,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  MessageFlags
} = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ticket')
    .setDescription('Manage ticket system')
    .addSubcommand(sub =>
      sub.setName('add')
        .setDescription('Add a user to this ticket')
        .addUserOption(option =>
          option.setName('user').setDescription('User to add to the ticket').setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub.setName('close')
        .setDescription('Close the current ticket')
    )
    .addSubcommand(sub =>
      sub.setName('rename')
        .setDescription('Rename the ticket channel')
        .addStringOption(option =>
          option.setName('new_name').setDescription('New name for the ticket').setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub.setName('support')
        .setDescription('Send the ticket support dropdown')
    )
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageChannels),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const channel = interaction.channel;
    const globalColor = '#232429';

    const topic = channel.topic;
    if (sub !== 'support' && (!topic || !topic.startsWith('Ticket Owner:'))) {
      return interaction.reply({
        content: 'This channel does not appear to be a valid ticket.',
        flags: MessageFlags.Ephemeral
      });
    }

    if (sub === 'add') {
      const userToAdd = interaction.options.getUser('user');
      await channel.permissionOverwrites.edit(userToAdd.id, {
        ViewChannel: true,
        SendMessages: true,
        ReadMessageHistory: true
      });

      const embed = new EmbedBuilder()
        .setDescription(`${userToAdd} has been added to the ticket.`)
        .setColor(globalColor);

      return interaction.reply({ embeds: [embed], flags: 0 });
    }

    if (sub === 'close') {
      const ticketOwnerId = topic.match(/<@(\d+)>/)?.[1];
      const ticketOwner = ticketOwnerId
        ? await interaction.guild.members.fetch(ticketOwnerId).catch(() => null)
        : null;

      const now = Math.floor(Date.now() / 1000);
      const openTimestamp = Math.floor(channel.createdTimestamp / 1000);

      const dmEmbed = new EmbedBuilder()
        .setTitle('Ticket Closed')
        .setDescription(`Hello <@${ticketOwnerId}>, your ticket has been successfully closed by <@${interaction.user.id}>.`)
        .addFields(
          { name: 'Closed by', value: `<@${interaction.user.id}>` },
          { name: 'Ticket ID', value: channel.id },
          { name: 'Opened At', value: `<t:${openTimestamp}:F>` },
          { name: 'Closed At', value: `<t:${now}:F>` }
        )
        .setColor(globalColor)
        .setFooter({ text: 'Luxen', iconURL: interaction.guild.iconURL({ dynamic: true }) });

      const embed = new EmbedBuilder()
        .setDescription('Ticket will be closed in 3 seconds...')
        .setColor(globalColor);

      await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });

      await new Promise(resolve => setTimeout(resolve, 3000));

      if (ticketOwner) {
        await ticketOwner.send({ embeds: [dmEmbed] }).catch(() => {});
      }

      await channel.delete().catch(console.error);
    }

    if (sub === 'rename') {
      const newName = interaction.options.getString('new_name');
      try {
        await channel.setName(newName);

        const embed = new EmbedBuilder()
          .setDescription(`Channel has been renamed to "${newName}".`)
          .setColor(globalColor);

        return interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
      } catch {
        return interaction.reply({
          content: 'Error renaming the channel. Ensure the name is valid and under 100 characters.',
          flags: MessageFlags.Ephemeral
        });
      }
    }

    if (sub === 'support') {
      await interaction.reply({ content: 'Support ticket options sent.', flags: MessageFlags.Ephemeral });

      const banner = "https://cdn.discordapp.com/attachments/1355806853350817862/1416371454748131348/lenux-TICKETsupport.png?ex=68c69a35&is=68c548b5&hm=cdb8a76e89b05c7e3a0818359537fd3f3af1e04df6473def19d794cfc3392040&";

      const embed = new EmbedBuilder()
        .setTitle('__**Ticket Support**__')
        .setImage(banner)
        .setDescription(`> Please select the correct option for the ticket you wish to open. Opening a ticket just to troll`)
        .setColor(globalColor)
        .setFooter({ text: 'Luxen', iconURL: interaction.guild.iconURL({ dynamic: true }) });

      const row = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('supportOptions')
          .setPlaceholder('Select an option')
          .addOptions(
            { label: 'Support Ticket', description: 'Open a support ticket', value: 'st' },
            { label: 'Premium Purchase', description: 'Purchase a Premium Bot', value: 'pp' }
          )
      );

      await channel.send({ embeds: [embed], components: [row] });
    }
  }
};