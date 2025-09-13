const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
    ticketNumber: {
        type: Number,
        required: true,
        unique: true
    },
    openerId: {
        type: String,
        required: true
    },
    ticketType: {
        type: String,
        required: true,
    },
    channelId: {
        type: String,
        required: true,
        unique: true
    },
    reason: {
        type: String,
        required: false
    },
    status: {
        type: String,
        required: true,
  enum: ['pending', 'open', 'closed'],
  default: 'pending'

    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    closedAt: {
        type: Date
    },
    closedBy: {
        type: String
    }
});

const Ticket = mongoose.model('Ticket', ticketSchema);

module.exports = Ticket;