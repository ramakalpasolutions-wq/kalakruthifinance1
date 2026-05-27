import mongoose from 'mongoose';

const PaymentSchema = new mongoose.Schema({
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
  },
  customerName: {
    type: String,
    required: true,
  },
  phoneNumber: {
    type: String,
    default: '',
  },
  occasion: {
    type: String,
    required: true,
  },
  totalAmount: {
    type: Number,
    default: 0,
  },
  advancePaid: {
    type: Number,
    default: 0,
  },
  remainingAmount: {
    type: Number,
    default: 0,
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Completed'],
    default: 'Pending',
  },
}, {
  timestamps: true,
});

export default mongoose.models.Payment || mongoose.model('Payment', PaymentSchema);