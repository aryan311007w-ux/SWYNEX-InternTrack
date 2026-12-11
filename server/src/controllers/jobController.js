import mongoose from 'mongoose';
import Application from '../models/Application.js';
import Job, { JOB_STATUSES, JOB_TYPES } from '../models/Job.js';
import { AppError } from '../middleware/errorHandler.js';

const ALLOWED_JOB_FIELDS = [
  'title',
  'company',
  'location',
  'description',
  'salary',
  'jobType',
  'requirements',
  'status',
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function validateJobIdOrThrow(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(400, 'INVALID_ID', `Invalid job ID format: ${id}`);
  }
}

function ensureJobOwnership(job, userId) {
  if (!job.createdBy || !job.createdBy.equals(userId)) {
    throw new AppError(
      403,
      'FORBIDDEN',
      'You do not have permission to modify or manage this job listing'
    );
  }
}

/**
 * Pick and validate allowed Job fields from request body.
 */
function extractJobPayload(body, { isUpdate = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Request body must be a JSON object');
  }

  const payload = {};
  for (const field of ALLOWED_JOB_FIELDS) {
    if (body[field] !== undefined) {
      payload[field] = body[field];
    }
  }

  if (isUpdate && Object.keys(payload).length === 0) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'Provide at least one valid job field to update'
    );
  }

  const details = [];

  if (payload.salary !== undefined) {
    if (
      typeof payload.salary !== 'number' ||
      !Number.isFinite(payload.salary) ||
      payload.salary < 0
    ) {
      details.push({
        field: 'salary',
        message: 'Salary must be a finite number greater than or equal to 0',
      });
    }
  }

  if (payload.requirements !== undefined) {
    if (
      !Array.isArray(payload.requirements) ||
      payload.requirements.some((item) => typeof item !== 'string')
    ) {
      details.push({
        field: 'requirements',
        message: 'Requirements must be an array of strings',
      });
    }
  }

  if (details.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Request validation failed', details);
  }

  return payload;
}

/**
 * POST /api/jobs
 * Create and persist a new job listing owned by the authenticated recruiter.
 */
export async function createJob(req, res, next) {
  try {
    const payload = extractJobPayload(req.body, { isUpdate: false });
    payload.createdBy = req.user._id;

    const job = await Job.create(payload);

    return res.status(201).json({
      success: true,
      data: job,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/jobs
 * Retrieve public job listings with filtering and pagination.
 */
export async function getAllJobs(req, res, next) {
  try {
    const { status, jobType, location, search, page, limit } = req.query;
    const filter = {};

    if (status !== undefined && status !== '') {
      if (!JOB_STATUSES.includes(status)) {
        return next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            `Invalid status filter. Allowed values: ${JOB_STATUSES.join(', ')}`
          )
        );
      }
      filter.status = status;
    }

    if (jobType !== undefined && jobType !== '') {
      if (!JOB_TYPES.includes(jobType)) {
        return next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            `Invalid jobType filter. Allowed values: ${JOB_TYPES.join(', ')}`
          )
        );
      }
      filter.jobType = jobType;
    }

    if (typeof location === 'string' && location.trim()) {
      filter.location = new RegExp(escapeRegex(location.trim()), 'i');
    }

    if (typeof search === 'string' && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { title: regex },
        { company: regex },
        { description: regex },
        { requirements: regex },
      ];
    }

    const parsedPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 20));
    const skip = (parsedPage - 1) * parsedLimit;

    const [jobs, totalItems] = await Promise.all([
      Job.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parsedLimit),
      Job.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: jobs.length,
      data: jobs,
      pagination: {
        page: parsedPage,
        limit: parsedLimit,
        totalItems,
        totalPages: Math.max(1, Math.ceil(totalItems / parsedLimit)),
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/jobs/my
 * Retrieve jobs created by the authenticated recruiter along with application counts.
 */
export async function getMyJobs(req, res, next) {
  try {
    const jobs = await Job.find({ createdBy: req.user._id }).sort({ createdAt: -1 }).lean();
    const jobIds = jobs.map((job) => job._id);

    const counts = jobIds.length
      ? await Application.aggregate([
          { $match: { jobId: { $in: jobIds } } },
          { $group: { _id: '$jobId', count: { $sum: 1 } } },
        ])
      : [];

    const countMap = new Map(counts.map((item) => [item._id.toString(), item.count]));
    const enrichedJobs = jobs.map((job) => ({
      ...job,
      applicationCount: countMap.get(job._id.toString()) || 0,
    }));

    const totalApplications = enrichedJobs.reduce(
      (sum, item) => sum + item.applicationCount,
      0
    );

    return res.status(200).json({
      success: true,
      data: enrichedJobs,
      stats: {
        totalJobs: enrichedJobs.length,
        openJobs: enrichedJobs.filter((j) => j.status === 'Open').length,
        closedJobs: enrichedJobs.filter((j) => j.status === 'Closed').length,
        totalApplications,
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/jobs/:id
 * Retrieve a single job by MongoDB ObjectId.
 */
export async function getJobById(req, res, next) {
  try {
    const { id } = req.params;
    validateJobIdOrThrow(id);

    const job = await Job.findById(id);
    if (!job) {
      return next(new AppError(404, 'JOB_NOT_FOUND', `Job not found for id: ${id}`));
    }

    return res.status(200).json({
      success: true,
      data: job,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT /api/jobs/:id (and PATCH /api/jobs/:id)
 * Update an existing job owned by the authenticated recruiter.
 */
export async function updateJob(req, res, next) {
  try {
    const { id } = req.params;
    validateJobIdOrThrow(id);

    const existingJob = await Job.findById(id);
    if (!existingJob) {
      return next(new AppError(404, 'JOB_NOT_FOUND', `Job not found for id: ${id}`));
    }

    ensureJobOwnership(existingJob, req.user._id);

    const updates = extractJobPayload(req.body, { isUpdate: true });

    const updatedJob = await Job.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
      context: 'query',
    });

    return res.status(200).json({
      success: true,
      data: updatedJob,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/jobs/:id
 * Delete an existing job owned by the authenticated recruiter and its applications.
 */
export async function deleteJob(req, res, next) {
  try {
    const { id } = req.params;
    validateJobIdOrThrow(id);

    const existingJob = await Job.findById(id);
    if (!existingJob) {
      return next(new AppError(404, 'JOB_NOT_FOUND', `Job not found for id: ${id}`));
    }

    ensureJobOwnership(existingJob, req.user._id);

    await Promise.all([
      Job.findByIdAndDelete(id),
      Application.deleteMany({ jobId: id }),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Job deleted successfully',
      data: {
        deletedId: existingJob._id,
      },
    });
  } catch (err) {
    return next(err);
  }
}
