const mongoose = require('mongoose');

const moderationSchema = new mongoose.Schema({
    moderatorId: {
        type: String,
        required: true
    },
    userId: {
        type: String,
        required: true
    },
    type: {
        type: String,
        required: true,
    },
    reason: {
        type: String,
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Moderation', moderationSchema);
