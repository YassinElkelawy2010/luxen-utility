const mongoose = require('mongoose');
const { Schema } = mongoose;

const BotSchema = new Schema(
  {
    staffMemberId: {
      type: String,
      required: true,
    },
    ownerId: {
      type: String,
      required: true,
    },
    serverId: {
      type: String,
      required: true,
    },
    botId: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
    },
    serverInviteLink: {
      type: String,
      required: true,
    },
    expireDate: {
      type: Date,
      required: true,
    },
    registerDate: {
      type: Date,
      required: true,
      default: () => new Date(),
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Bot', BotSchema);