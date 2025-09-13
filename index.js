require("dotenv").config();
const { Client, Collection, GatewayIntentBits, REST, Routes } = require('discord.js');
const fs = require("fs");
const mongoose = require('mongoose');

const { token, mongodb } = process.env;

mongoose.connect(mongodb)
  .then(() => console.log("Connected to Database successfully!"))
  .catch((err) => console.error("Connection error:", err));

  const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildBans,
        GatewayIntentBits.GuildVoiceStates 
    ]
  });
client.commands = new Collection();
client.commandArray = [];


const handleEvents = async () => {
  try {
    const eventFiles = fs.readdirSync('./events').filter((file) => file.endsWith('.js'));
    for (const file of eventFiles) {
      const event = require(`./events/${file}`);
      if (event.once) client.once(event.name, (...args) => event.execute(...args, client));
      else client.on(event.name, (...args) => event.execute(...args, client));
    }
  } catch (error) {
    console.error('Error while handling events:', error.stack);
  }
};




const handleCommands = async () => {
  try {
    const commandFolders = fs.readdirSync('./commands');
    for (const folder of commandFolders) {
      const commandFiles = fs.readdirSync(`./commands/${folder}`).filter((file) => file.endsWith('.js'));
      for (const file of commandFiles) {
        const command = require(`./commands/${folder}/${file}`);
        if (command.data?.name) {
          client.commands.set(command.data.name, command);
          client.commandArray.push(command.data.toJSON());
        } else {
          console.warn(`Command file missing 'data.name' field: ${file}`);
        }
      }
    }

    const clientId = "1416341342744875058";
    const guildId = "1384406271733792899";
    const rest = new REST({ version: '10' }).setToken(token);

    try {
      await rest.put(Routes.applicationGuildCommands(clientId, guildId), {
        body: client.commandArray,
      });
      console.log("Slash commands uploaded");
    } catch (error) {
      console.error('Error uploading commands:', error.stack);
    }
  } catch (error) {
    console.error('Error while handling commands:', error.stack);
  }
};

client.handleEvents = handleEvents;
client.handleCommands = handleCommands;

(async () => {
  await client.handleEvents();
  await client.handleCommands();
})();

client.login(token);