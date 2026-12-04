import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const BedSchema = new Schema({
  number: { type: Number, required: true, min: 1 },
  // null means the bed is empty.
  patient: {
    type: Schema.Types.ObjectId,
    ref: 'Patient',
    default: null,
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
});

// Each user has their own ward, so a bed number only has to be unique
// per user. The unique index stops the seeding logic from ever creating
// two copies of the same bed.
BedSchema.index({ userId: 1, number: 1 }, { unique: true });

export default mongoose.model('Bed', BedSchema);
