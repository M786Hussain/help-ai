const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['help_offer', 'request_solved', 'new_request', 'badge_earned'], default: 'new_request' },
  read: { type: Boolean, default: false },
  relatedRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'Request' },
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);