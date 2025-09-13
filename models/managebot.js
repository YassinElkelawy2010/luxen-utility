const mongoose = require('mongoose');
const { Schema } = mongoose;

const ManageBotSchema = new Schema({
botId: { type: String, required: true, unique: true },
name: { type: String, required: true },
status: { type: String, default: 'Online' },
statusText1: { type: String, default: '' },
statusText2: { type: String, default: '' },
ownerId: { type: String, required: true },
expireDate: { type: Date, required: true },
registerDate: { type: Date, required: true, default: () => new Date() },
notificationsEnabled: { type: Boolean, default: true }
}, { timestamps: true });


module.exports = mongoose.model('ManageBot', ManageBotSchema);