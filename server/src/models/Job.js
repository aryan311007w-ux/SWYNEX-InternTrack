import mongoose from 'mongoose';

export const JOB_TYPES = ['Full-time', 'Part-time', 'Internship'];
export const JOB_STATUSES = ['Open', 'Closed'];

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      minlength: [2, 'Job title must be at least 2 characters'],
      maxlength: [120, 'Job title must be at most 120 characters'],
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      minlength: [2, 'Company name must be at least 2 characters'],
      maxlength: [100, 'Company name must be at most 100 characters'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      minlength: [2, 'Location must be at least 2 characters'],
      maxlength: [100, 'Location must be at most 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [5000, 'Description must be at most 5000 characters'],
    },
    salary: {
      type: Number,
      default: 0,
      min: [0, 'Salary must be at least 0'],
      validate: {
        validator: (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0,
        message: 'Salary must be a valid non-negative number',
      },
    },
    jobType: {
      type: String,
      required: [true, 'Job type is required'],
      trim: true,
      enum: {
        values: JOB_TYPES,
        message: `Job type must be one of: ${JOB_TYPES.join(', ')}`,
      },
      default: 'Full-time',
    },
    requirements: {
      type: [String],
      default: [],
      validate: {
        validator: (items) =>
          Array.isArray(items) &&
          items.every((item) => typeof item === 'string' && item.trim().length > 0),
        message: 'Requirements must be an array of non-empty strings',
      },
      set: (items) => {
        if (!Array.isArray(items)) return items;
        return items.map((item) => (typeof item === 'string' ? item.trim() : item)).filter((v) => v !== '');
      },
    },
    status: {
      type: String,
      required: true,
      trim: true,
      enum: {
        values: JOB_STATUSES,
        message: `Status must be one of: ${JOB_STATUSES.join(', ')}`,
      },
      default: 'Open',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
    },
  }
);

jobSchema.index({ status: 1, jobType: 1, createdAt: -1 });
jobSchema.index({ createdBy: 1, createdAt: -1 });
jobSchema.index({ location: 1 });
jobSchema.index({ title: 'text', company: 'text', description: 'text' });

const Job = mongoose.model('Job', jobSchema);

export default Job;
