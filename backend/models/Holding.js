import mongoose from 'mongoose';

const holdingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    coinId: {
      // CoinGecko id, e.g. "bitcoin"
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
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0, 'Quantity cannot be negative'],
    },
    avgBuyPrice: {
      type: Number,
      required: [true, 'Average buy price is required'],
      min: 0,
    },
  },
  { timestamps: true }
);

holdingSchema.index({ user: 1, coinId: 1 }, { unique: true });

export default mongoose.model('Holding', holdingSchema);
