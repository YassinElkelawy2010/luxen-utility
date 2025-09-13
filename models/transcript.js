const mongoose = require('mongoose')

const transcriptSchema = new mongoose.Schema({
  ticketNumber: { type: Number, required: true, unique: true },
  channelId: { type: String, required: true },
  transcriptHTML: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
})

module.exports = mongoose.model('Transcript', transcriptSchema)