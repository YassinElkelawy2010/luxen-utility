const mongoose = require('mongoose');
const { Schema } = mongoose;

const NotificationSchema = new Schema({
userId: { type: String, required: true },
notification: { type: String, required: true },
date: { type: Date, required: true, default: () => new Date() },
when: { type: Date, required: true }
}, { timestamps: true });


module.exports = mongoose.model('Notification', NotificationSchema);