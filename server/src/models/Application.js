import mongoose from 'mongoose';

export const APPLICATION_STATUSES = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Rejected',
];

const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: [true, 'Job reference (jobId) is required'],
    },
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Candidate reference (candidateId) is required'],
    },
    resumeUrl: {
      type: String,
      required: [true, 'Resume URL is required'],
      trim: true,
      validate: {
        validator: (value) => /^https?:\/\/.+/i.test(value),
        message: 'Resume URL must start with http:// or https://',
      },
    },
    coverNote: {
      type: String,
      trim: true,
      maxlength: [1500, 'Cover note must be at most 1500 characters'],
      default: '',
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: APPLICATION_STATUSES,
        message: 'Status must be Applied, Under Review, Shortlisted, or Rejected',
      },
      default: 'Applied',
    },
  },
  {
    timestamps: {
      createdAt: 'appliedAt',
      updatedAt: 'updatedAt',
    },
  }
);

// Prevent the same candidate from applying to the same job more than once.
applicationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });
applicationSchema.index({ candidateId: 1, appliedAt: -1 });
applicationSchema.index({ jobId: 1, status: 1, appliedAt: -1 });

const Application = mongoose.model('Application', applicationSchema);

export default Application;
