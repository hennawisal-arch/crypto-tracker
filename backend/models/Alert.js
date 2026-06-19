import mongoose from 'mongoose';

const alertSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    coinId: {
      type: String,
      required: true,
    },
    symbol: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    image: {
      type: String,
    },
    targetPrice: {
      type: Number,
      required: [true, 'Target price is required'],
      min: 0,
    },
    direction: {
      // triggers when price goes "above" or "below" targetPrice
      type: String,
      enum: ['above', 'below'],
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'triggered', 'dismissed'],
      default: 'active',
    },
    triggeredAt: {
      type: Date,
    },
    triggeredPrice: {
      type: Number,
    },
  },
  { timestamps: true }
);

alertSchema.index({ status: 1, coinId: 1 });

export default mongoose.model('Alert', alertSchema);
