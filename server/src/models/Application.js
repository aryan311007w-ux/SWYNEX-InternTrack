import mongoose from 'mongoose';

export const APPLICATION_STATUSES = [
  'Pending',
  'Reviewed',
  'Shortlisted',
  'Rejected',
  'Accepted',
  'Withdrawn',
];

export const RECRUITER_UPDATABLE_STATUSES = [
  'Pending',
  'Reviewed',
  'Shortlisted',
  'Rejected',
  'Accepted',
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
      maxlength: [500, 'Resume URL must be at most 500 characters'],
      validate: {
        validator: (value) => /^https?:\/\/.+/i.test(value),
        message: 'Resume URL must start with http:// or https://',
      },
    },
    coverLetter: {
      type: String,
      trim: true,
      maxlength: [2000, 'Cover letter must be at most 2000 characters'],
      default: '',
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: APPLICATION_STATUSES,
        message: `Status must be one of: ${APPLICATION_STATUSES.join(', ')}`,
      },
      default: 'Pending',
    },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
    },
  }
);

// Prevent the same candidate from applying to the same job more than once.
applicationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });
applicationSchema.index({ candidateId: 1, createdAt: -1 });
applicationSchema.index({ jobId: 1, status: 1, createdAt: -1 });

const Application = mongoose.model('Application', applicationSchema);

export default Application;
