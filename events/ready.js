const { ActivityType, EmbedBuilder } = require("discord.js");
const ManageBot = require('../models/managebot');
const Notification = require('../models/notification');

module.exports = {
    name: 'ready',
    once: true,
    async execute(client) {
        console.log(`${client.user.tag} online`);

        const updateActivity = () => {
            const activityMessage = Math.random() > 0.5 ? `Code` : `Luxen`;
            client.user.setActivity(activityMessage, { type: ActivityType.Watching });
        };
        updateActivity();
        setInterval(updateActivity, 30000);
        client.user.setStatus("online");

        const checkBotExpirations = async () => {
            const bots = await ManageBot.find({});
            const now = new Date();

            for (const bot of bots) {
                if (!bot.expireDate || !bot.ownerId) continue;

                const diffDays = Math.ceil((bot.expireDate - now) / (1000 * 60 * 60 * 24));
                let message = null;

                if (diffDays === 7) message = `Your bot **${bot.name}** will expire in 1 week. Please renew it.`;
                else if (diffDays <= 3 && diffDays > 1) message = `Your bot **${bot.name}** will expire in ${diffDays} day(s).`;
                else if (diffDays === 1) message = `Your bot **${bot.name}** will expire tomorrow. Please renew it immediately.`;
                else if (diffDays <= 0) message = `Your bot **${bot.name}** has expired! Please take action.`;

                if (message) {
                    try {
                        const user = await client.users.fetch(bot.ownerId);
                        if (!user) continue;

                        let notificationEntry = await Notification.findOne({ userId: bot.ownerId, botId: bot._id });
                        const today = new Date().toDateString();

                        if (!notificationEntry) {
                            notificationEntry = new Notification({
                                userId: bot.ownerId,
                                botId: bot._id,
                                notification: 'enabled',
                                when: now,
                                date: now
                            });
                        }

                        if (notificationEntry.notification === 'enabled' && notificationEntry.date.toDateString() !== today) {
                            const embed = new EmbedBuilder()
                                .setTitle('Bot Expiration Notice')
                                .setDescription(message)
                                .setColor('#232429')
                                .setTimestamp();

                            await user.send({ embeds: [embed] });
                            notificationEntry.date = now;
                            await notificationEntry.save();
                        }

                    } catch (err) {
                        console.log(`Failed to DM owner ${bot.ownerId}:`, err);
                    }
                }
            }
        };

        checkBotExpirations();
        setInterval(checkBotExpirations, 3000);
    },
};
