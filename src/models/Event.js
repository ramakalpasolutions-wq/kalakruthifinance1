import mongoose from 'mongoose';

const EventSchema = new mongoose.Schema({
  clientName: {
    type: String,
    required: true,
  },
  mobileNumber: {
    type: String,
    required: true,
  },
  eventDate: {
    type: Date,
    required: true,
  },
  occasionType: {
    type: String,
    required: true,
    enum: ['Wedding', 'Haldi', 'Engagement', 'Reception', 'Birthday', 'Pre-Wedding', 'Other Functions'],
  },
  eventLocation: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['Active', 'Pending', 'Processing', 'Completed'],
    default: 'Pending',
  },
  isUrgent: {
    type: Boolean,
    default: false,
  },
  albumSheets: { type: Number, default: 0 },
albumType:   { type: String, enum: ['Photo Sheet', 'Video Sheet', 'Both'], default: 'Photo Sheet' },
note:        { type: String, default: '' },
  albums: {
    type: Number,
    default: 0,
  },
  videoCoverageHours: {
    type: Number,
    default: 0,
  },
  droneShoot: {
    type: Boolean,
    default: false,
  },
  ledWall: {
    type: Boolean,
    default: false,
  },
  additionalNotes: {
    type: String,
    default: '',
  },
}, {
  timestamps: true,
});

export default mongoose.models.Event || mongoose.model('Event', EventSchema);