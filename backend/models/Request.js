const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: {
    type: String,
    enum: ['Web Development', 'Design', 'Career', 'Academics', 'Content', 'Community'],
    required: true
  },
  urgency: { type: String, enum: ['Critical', 'High', 'Medium', 'Low'], default: 'Medium' },
  tags: [{ type: String }],
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  helpers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  status: { type: String, enum: ['open', 'in_progress', 'solved'], default: 'open' },
  aiSuggestions: {
    category: String,
    urgency: String,
    tags: [String],
    rewrite: String,
  }
}, { timestamps: true });

module.exports = mongoose.model('Request', requestSchema);