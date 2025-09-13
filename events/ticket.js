const { Events, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionsBitField, ChannelType, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const discordTranscripts = require('discord-html-transcripts');
const Ticket = require('../models/ticket');
const Transcript = require('../models/transcript');

const SUPPORT_TEAM_ROLE = '1416327613147910254';
const SECOND_SUPPORT_ROLE = '1416327590603391058';
const WHITE_COLOR = '#232429';

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction) {
    const logChannelId = '1416349993480097853';
    const supportCategory = '1416334445551685652';

    if (interaction.isStringSelectMenu() && interaction.customId === 'supportOptions') {
      const selectedValue = interaction.values[0];
      if (!['cs', 'st', 'pp'].includes(selectedValue)) return;

      let modalId = selectedValue === 'cs' ? 'priorityReasonModal' : selectedValue === 'st' ? 'ticketReasonModal' : 'ppModal';
      let modalTitle = selectedValue === 'cs' ? 'Priority Ticket Reason' : selectedValue === 'st' ? 'Ticket Reason' : 'Member Report';

      const modal = new ModalBuilder().setCustomId(modalId).setTitle(modalTitle);

      if (selectedValue === 'pp') {
        const typeInput = new TextInputBuilder().setCustomId('type').setLabel('What type?').setStyle(TextInputStyle.Paragraph).setPlaceholder('Type the type of bot here...').setRequired(true);
        modal.addComponents(new ActionRowBuilder().addComponents(typeInput));
      } else {
        const reasonInput = new TextInputBuilder().setCustomId('reasonInput').setLabel('Reason for the ticket').setStyle(TextInputStyle.Paragraph).setPlaceholder('Type your reason here...').setRequired(true);
        modal.addComponents(new ActionRowBuilder().addComponents(reasonInput));
      }

      try {
        await interaction.showModal(modal);
      } catch (error) {
        console.error('Error showing modal:', error);
        if (!interaction.replied && !interaction.deferred) {
          await interaction.reply({ content: 'Failed to open modal. Please try again.', ephemeral: true });
        } else {
          await interaction.followUp({ content: 'Failed to open modal. Please try again.', ephemeral: true });
        }
      }
      return;
    }

    if (interaction.isModalSubmit() && ['priorityReasonModal', 'ticketReasonModal', 'ppModal'].includes(interaction.customId)) {
      if (!interaction.deferred && !interaction.replied) {
        await interaction.deferReply({ ephemeral: true });
      }

      const openTickets = interaction.guild.channels.cache.filter(ch => ch.parentId === supportCategory && ch.topic === `Ticket Owner: <@${interaction.user.id}>`);
      if (openTickets.size >= 2) {
        return interaction.editReply({ content: `You already have 2 open tickets.`, ephemeral: true });
      }

      let reason, ticketType;
      if (interaction.customId === 'ppModal') {
        reason = interaction.fields.getTextInputValue('type');
        ticketType = 'pp';
      } else {
        reason = interaction.fields.getTextInputValue('reasonInput');
        ticketType = interaction.customId === 'priorityReasonModal' ? 'cs' : 'st';
      }

      const lastTicket = await Ticket.findOne().sort({ ticketNumber: -1 }).lean();
      const ticketNumber = lastTicket && !isNaN(Number(lastTicket.ticketNumber)) ? Number(lastTicket.ticketNumber) + 1 : 1;
      const channelNamePrefix = ticketType === 'pp' ? 'premium' : ticketType === 'cs' ? 'priority' : 'support';

      const supportChannel = await interaction.guild.channels.create({
        name: `${channelNamePrefix}-${interaction.user.username.toLowerCase().replace(/[^a-z0-9\-]/g, '')}`,
        type: ChannelType.GuildText,
        parent: supportCategory,
        topic: `Ticket Owner: <@${interaction.user.id}>`,
        permissionOverwrites: [
          { id: interaction.guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
          { id: interaction.user.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages] },
          { id: interaction.client.user.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages] },
        ],
      });

      const newTicket = new Ticket({ ticketNumber, openerId: interaction.user.id, ticketType, channelId: supportChannel.id, reason, status: 'pending' });
      await newTicket.save();

      const ticketEmbed = new EmbedBuilder().setTitle(`Terms And Conditions`).setDescription(`Hello <@${interaction.user.id}>, before we open your ticket to our support and developer team we request you read our [Terms And Conditions](https://discord.com/channels/1345410004043436043/1345504143191572551/1362021028250910854) and select a button below.`).setColor(WHITE_COLOR).setFooter({ text: 'Luxen', iconURL: interaction.guild.iconURL({ dynamic: true }) });

      const acceptButton = new ButtonBuilder().setCustomId('acceptTerms').setLabel('Accept').setStyle(ButtonStyle.Success);
      const declineButton = new ButtonBuilder().setCustomId('declineTerms').setLabel('Decline').setStyle(ButtonStyle.Danger);

      await supportChannel.send({ content: `<@${interaction.user.id}>`, embeds: [ticketEmbed], components: [new ActionRowBuilder().addComponents(acceptButton, declineButton)] });

      const logChannel = interaction.guild.channels.cache.get(logChannelId);
      if (logChannel) {
        const logEmbed = new EmbedBuilder().setTitle('Ticket Opened').setDescription(`A new ${ticketType === 'pp' ? 'Premium Purchase' : 'Support'} ticket (#${ticketNumber}) has been opened in <#${supportChannel.id}> by <@${interaction.user.id}>.`).addFields({ name: 'Username', value: `${interaction.user.tag}` }, ticketType === 'pp' ? { name: 'Type', value: reason } : { name: 'Reason', value: reason }).setColor(WHITE_COLOR).setFooter({ text: 'Luxen', iconURL: interaction.guild.iconURL({ dynamic: true }) });
        await logChannel.send({ embeds: [logEmbed] });
      }

      return interaction.editReply({ content: `Your ticket (#${ticketNumber}) has been opened at <#${supportChannel.id}>. Please read and accept the terms to proceed.`, ephemeral: true });
    }

    if (interaction.isButton()) {
      const logChannel = interaction.guild.channels.cache.get(logChannelId);
      const ticketChannel = interaction.channel;

      if (interaction.customId === 'acceptTerms') {
        const ticket = await Ticket.findOne({ channelId: ticketChannel.id });
        if (!ticket || ticket.status !== 'pending') {
          if (!interaction.replied && !interaction.deferred) {
            return interaction.reply({ content: 'Ticket not found or already opened.', ephemeral: true });
          } else {
            return interaction.followUp({ content: 'Ticket not found or already opened.', ephemeral: true });
          }
        }

        ticket.status = 'open';
        ticket.assignedTo = null;
        await ticket.save();

        await ticketChannel.permissionOverwrites.edit(SUPPORT_TEAM_ROLE, { ViewChannel: true, SendMessages: true });
        const userMention = `<@${ticket.openerId}>`;

        const originalEmbed = ticketChannel.messages.cache.find(m => m.embeds.length > 0)?.embeds[0];
        if (!originalEmbed) {
          if (!interaction.replied && !interaction.deferred) {
            return interaction.reply({ content: 'Original embed not found.', ephemeral: true });
          } else {
            return interaction.followUp({ content: 'Original embed not found.', ephemeral: true });
          }
        }

        const newEmbed = EmbedBuilder.from(originalEmbed).setDescription(`Hello ${userMention}, your ticket is now open and the support team has been notified.\n**Reason:** ${ticket.reason}`).setColor(WHITE_COLOR).setFooter({ text: 'Luxen', iconURL: interaction.guild.iconURL({ dynamic: true }) });

        const claimButton = new ButtonBuilder().setCustomId('claimTicket').setLabel('Claim').setStyle(ButtonStyle.Primary);
        const closeButton = new ButtonBuilder().setCustomId('closeTicket').setLabel('Close').setStyle(ButtonStyle.Danger);

        await interaction.update({ content: `${userMention}, <@&${SUPPORT_TEAM_ROLE}>`, embeds: [newEmbed], components: [new ActionRowBuilder().addComponents(claimButton, closeButton)] });
        return;
      }

      if (interaction.customId === 'declineTerms') {
        await Ticket.findOneAndUpdate({ channelId: ticketChannel.id }, { status: 'declined', closedAt: new Date() });
        await interaction.update({ content: 'You declined the terms. Ticket will be deleted.', components: [], embeds: [] });
        setTimeout(() => ticketChannel.delete().catch(() => {}), 2000);
        return;
      }

      if (interaction.customId === 'claimTicket') {
        if (![SUPPORT_TEAM_ROLE, SECOND_SUPPORT_ROLE].some(r => interaction.member.roles.cache.has(r))) {
          if (!interaction.replied && !interaction.deferred) {
            return interaction.reply({ content: 'You do not have permission to claim this ticket.', ephemeral: true });
          } else {
            return interaction.followUp({ content: 'You do not have permission to claim this ticket.', ephemeral: true });
          }
        }

        const ticket = await Ticket.findOne({ channelId: ticketChannel.id });
        if (!ticket) {
          if (!interaction.replied && !interaction.deferred) {
            return interaction.reply({ content: 'Ticket not found in database.', ephemeral: true });
          } else {
            return interaction.followUp({ content: 'Ticket not found in database.', ephemeral: true });
          }
        }
        if (ticket.assignedTo && ticket.assignedTo !== interaction.user.id) {
          if (!interaction.replied && !interaction.deferred) {
            return interaction.reply({ content: `This ticket is already claimed by <@${ticket.assignedTo}>.`, ephemeral: true });
          } else {
            return interaction.followUp({ content: `This ticket is already claimed by <@${ticket.assignedTo}>.`, ephemeral: true });
          }
        }

        ticket.assignedTo = interaction.user.id;
        await ticket.save();

        await ticketChannel.permissionOverwrites.edit(SUPPORT_TEAM_ROLE, { ViewChannel: false, SendMessages: false });
        await ticketChannel.permissionOverwrites.edit(SECOND_SUPPORT_ROLE, { ViewChannel: false, SendMessages: false });
        await ticketChannel.permissionOverwrites.edit(interaction.user.id, { ViewChannel: true, SendMessages: true });

        const userMention = `<@${ticket.openerId}>`;
        const originalEmbed = ticketChannel.messages.cache.find(m => m.embeds.length > 0)?.embeds[0];
        if (!originalEmbed) {
          if (!interaction.replied && !interaction.deferred) {
            return interaction.reply({ content: 'Original ticket embed not found.', ephemeral: true });
          } else {
            return interaction.followUp({ content: 'Original ticket embed not found.', ephemeral: true });
          }
        }

        const newEmbed = EmbedBuilder.from(originalEmbed).setDescription(`Hello ${userMention}, this ticket has been claimed by <@${interaction.user.id}>.`).setColor(WHITE_COLOR).setFooter({ text: 'Luxen', iconURL: interaction.guild.iconURL({ dynamic: true }) });

        const unclaimButton = new ButtonBuilder().setCustomId('unclaimTicket').setLabel('Unclaim').setStyle(ButtonStyle.Secondary);

        await interaction.update({ content: `<@${interaction.user.id}> claimed this ticket.`, embeds: [newEmbed], components: [new ActionRowBuilder().addComponents(unclaimButton, new ButtonBuilder().setCustomId('closeTicket').setLabel('Close').setStyle(ButtonStyle.Danger))] });

        await ticketChannel.send({ embeds: [new EmbedBuilder().setDescription(`<@${interaction.user.id}> claimed this ticket.`).setColor(WHITE_COLOR) ] });
        return;
      }

      if (interaction.customId === 'unclaimTicket') {
        if (![SUPPORT_TEAM_ROLE, SECOND_SUPPORT_ROLE].some(r => interaction.member.roles.cache.has(r))) {
          if (!interaction.replied && !interaction.deferred) {
            return interaction.reply({ content: 'You do not have permission to unclaim this ticket.', ephemeral: true });
          } else {
            return interaction.followUp({ content: 'You do not have permission to unclaim this ticket.', ephemeral: true });
          }
        }

        const ticket = await Ticket.findOne({ channelId: ticketChannel.id });
        if (!ticket) {
          if (!interaction.replied && !interaction.deferred) {
            return interaction.reply({ content: 'Ticket not found in database.', ephemeral: true });
          } else {
            return interaction.followUp({ content: 'Ticket not found in database.', ephemeral: true });
          }
        }

        ticket.assignedTo = null;
        await ticket.save();

        await ticketChannel.permissionOverwrites.edit(SUPPORT_TEAM_ROLE, { ViewChannel: true, SendMessages: true });
        await ticketChannel.permissionOverwrites.edit(SECOND_SUPPORT_ROLE, { ViewChannel: true, SendMessages: true });

        const userMention = `<@${ticket.openerId}>`;
        const originalEmbed = ticketChannel.messages.cache.find(m => m.embeds.length > 0)?.embeds[0];
        if (!originalEmbed) {
          if (!interaction.replied && !interaction.deferred) {
            return interaction.reply({ content: 'Original ticket embed not found.', ephemeral: true });
          } else {
            return interaction.followUp({ content: 'Original ticket embed not found.', ephemeral: true });
          }
        }

        const newEmbed = EmbedBuilder.from(originalEmbed).setDescription(`Hello ${userMention}, this ticket is now unclaimed and open for support team members.`).setColor(WHITE_COLOR).setFooter({ text: 'Luxen', iconURL: interaction.guild.iconURL({ dynamic: true }) });

        const claimButton = new ButtonBuilder().setCustomId('claimTicket').setLabel('Claim').setStyle(ButtonStyle.Primary);
        const closeButton = new ButtonBuilder().setCustomId('closeTicket').setLabel('Close').setStyle(ButtonStyle.Danger);

        await interaction.update({ content: `Ticket is now unclaimed. Support team can claim it.`, embeds: [newEmbed], components: [new ActionRowBuilder().addComponents(claimButton, closeButton)] });

        await ticketChannel.send({ embeds: [new EmbedBuilder().setDescription(`<@${interaction.user.id}> unclaimed this ticket.`).setColor(WHITE_COLOR) ] });
        return;
      }

      if (interaction.customId === 'closeTicket' || interaction.customId === 'closePurchaseTicket') {
        const confirmationEmbed = new EmbedBuilder().setTitle('Close Ticket').setDescription('Are you sure you want to close this ticket?').setColor(WHITE_COLOR).setFooter({ text: 'Luxen', iconURL: interaction.guild.iconURL({ dynamic: true }) });
        const finalCloseButton = new ButtonBuilder().setCustomId('confirmClose').setLabel('Confirm Close').setStyle(ButtonStyle.Secondary);
        
        if (!interaction.replied && !interaction.deferred) {
          return interaction.reply({ embeds: [confirmationEmbed], components: [new ActionRowBuilder().addComponents(finalCloseButton)], ephemeral: true });
        } else {
          return interaction.followUp({ embeds: [confirmationEmbed], components: [new ActionRowBuilder().addComponents(finalCloseButton)], ephemeral: true });
        }
      }

      if (interaction.customId === 'confirmClose') {
        if (!logChannel) {
          if (!interaction.replied && !interaction.deferred) {
            return interaction.reply({ content: 'Log channel not found.', ephemeral: true });
          } else {
            return interaction.followUp({ content: 'Log channel not found.', ephemeral: true });
          }
        }
        
        if (!interaction.replied && !interaction.deferred) {
          await interaction.reply({ embeds: [new EmbedBuilder().setDescription('Closing in 3 seconds...').setColor(WHITE_COLOR)], ephemeral: true });
        } else {
          await interaction.followUp({ embeds: [new EmbedBuilder().setDescription('Closing in 3 seconds...').setColor(WHITE_COLOR)], ephemeral: true });
        }
        
        await new Promise(resolve => setTimeout(resolve, 3000));

        const ticketOwnerId = ticketChannel.topic?.match(/Ticket Owner: <@(\d+)>/)?.[1];
        const ticketOwner = ticketOwnerId ? interaction.guild.members.cache.get(ticketOwnerId) : null;

        const transcriptHTML = await discordTranscripts.createTranscript(ticketChannel, { limit: 200000, returnType: 'string', saveImages: true, poweredBy: false, hydrate: true });
        const updatedTicket = await Ticket.findOneAndUpdate({ channelId: ticketChannel.id }, { status: 'closed', closedAt: new Date(), closedBy: interaction.user.id }, { new: true });

        const newTranscript = new Transcript({ ticketNumber: updatedTicket?.ticketNumber || 0, channelId: ticketChannel.id, transcriptHTML });
        await newTranscript.save();

        const closeEmbed = new EmbedBuilder().setTitle('Ticket Closed').setDescription(`Hello <@${ticketOwnerId}>, your ticket #${updatedTicket?.ticketNumber || 'N/A'} has been closed by <@${interaction.user.id}>.`).addFields({ name: 'Closed by', value: `<@${interaction.user.id}>` }, { name: 'Ticket Number', value: `#${updatedTicket?.ticketNumber || 'N/A'}` }, { name: 'Open Date', value: `<t:${Math.floor(ticketChannel.createdTimestamp / 1000)}:F>` }, { name: 'Close Date', value: `<t:${Math.floor(interaction.createdTimestamp / 1000)}:F>` }).setColor(WHITE_COLOR).setFooter({ text: 'Luxen', iconURL: interaction.guild.iconURL({ dynamic: true }) });

        const closelogembed = new EmbedBuilder().setTitle('Ticket Closed').setDescription(`<@${ticketOwnerId}>'s ticket #${updatedTicket?.ticketNumber || 'N/A'} has been closed by <@${interaction.user.id}>.`).setColor(WHITE_COLOR).setFooter({ text: 'Luxen', iconURL: interaction.guild.iconURL({ dynamic: true }) });

        await logChannel.send({ embeds: [closelogembed] });
        if (ticketOwner) await ticketOwner.send({ embeds: [closeEmbed] }).catch(() => {});
        await ticketChannel.delete();
      }
    }
  },
};