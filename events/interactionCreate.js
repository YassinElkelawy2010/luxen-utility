const { InteractionType, EmbedBuilder } = require("discord.js");

module.exports = {
  name: "interactionCreate",
  async execute(interaction, client) {
    try {
      if (interaction.isCommand()) {
        const { commands } = client;
        const command = commands.get(interaction.commandName);

        if (command) {
          await command.execute(interaction, client);
        } else {
          console.warn(`Command '${interaction.commandName}' not found in the client.commands collection.`);
        }
      }
    } catch (error) {
      console.error("Error during interaction processing:", error.stack);

      const logChannel = await client.channels.fetch("1416349993480097853").catch(() => null);
      if (logChannel) {
        const errorEmbed = new EmbedBuilder()
          .setTitle("Interaction Error")
          .setColor("#232429")
          .addFields(
            { name: "Command", value: interaction.commandName || "N/A", inline: true },
            { name: "User", value: `${interaction.user.tag} (${interaction.user.id})`, inline: true },
            { name: "Guild", value: interaction.guild ? `${interaction.guild.name} (${interaction.guild.id})` : "DM", inline: true },
            { name: "Channel", value: interaction.channel ? `${interaction.channel.name} (${interaction.channel.id})` : "Unknown", inline: true },
            { name: "Error", value: `\`\`\`${error.message}\`\`\`` }
          )
          .setTimestamp();
        logChannel.send({ embeds: [errorEmbed] }).catch(() => {});
      }
    }
  },
};
