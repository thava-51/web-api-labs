import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const PatientSchema = new Schema({
  name: { type: String, required: true },
  dateOfBirth: { type: Date, required: true },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other', 'Prefer not to say'],
    required: true,
  },
  status: {
    type: String,
    enum: ['Admitted', 'Not Admitted'],
    required: true,
    default: 'Not Admitted',
  },
  created_at: Date,
  updated_at: Date,
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
  },
});

// A date of birth must be in the past. This is the mirror image of the
// deadline validator on the Task schema, which requires a future date.
const pastDateValidator = (date) => {
  return date <= new Date();
};
PatientSchema.path('dateOfBirth').validate(
  pastDateValidator,
  'Date of birth must be in the past.'
);

export default mongoose.model('Patient', PatientSchema);
