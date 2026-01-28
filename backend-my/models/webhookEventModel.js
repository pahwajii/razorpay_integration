// /backend/models/webhookEventModel.js
import mongoose from 'mongoose';

const webhookEventSchema = new mongoose.Schema({
  eventId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  event: {
    type: String,
  },
  processedAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

const WebhookEvent = mongoose.model('WebhookEvent', webhookEventSchema);
export default WebhookEvent;
