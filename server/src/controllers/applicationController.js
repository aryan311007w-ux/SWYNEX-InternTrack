import mongoose from 'mongoose';
import Application, { RECRUITER_UPDATABLE_STATUSES } from '../models/Application.js';
import Job from '../models/Job.js';
import { AppError } from '../middleware/errorHandler.js';

function validateObjectIdOrThrow(id, label = 'ID') {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(400, 'INVALID_ID', `Invalid ${label} format: ${id}`);
  }
}

/**
 * POST /api/applications
 * Candidate submits an application for an Open job. Prevents duplicate applications.
 */
export async function createApplication(req, res, next) {
  try {
    const jobId = req.body?.jobId || req.params?.jobId;
    const resumeUrl = req.body?.resumeUrl;
    const coverLetter =
      req.body?.coverLetter !== undefined ? req.body.coverLetter : req.body?.coverNote || '';

    if (!jobId) {
      return next(new AppError(400, 'VALIDATION_ERROR', 'jobId is required'));
    }
    validateObjectIdOrThrow(jobId, 'job ID');

    const job = await Job.findById(jobId);
    if (!job) {
      return next(new AppError(404, 'JOB_NOT_FOUND', `Job not found for id: ${jobId}`));
    }

    if (job.status !== 'Open') {
      return next(
        new AppError(
          400,
          'JOB_CLOSED',
          'This job listing is closed and no longer accepting applications'
        )
      );
    }

    const existing = await Application.findOne({
      jobId: job._id,
      candidateId: req.user._id,
    });
    if (existing) {
      return next(
        new AppError(
          409,
          'DUPLICATE_APPLICATION',
          'You have already applied to this job listing'
        )
      );
    }

    const application = await Application.create({
      jobId: job._id,
      candidateId: req.user._id,
      resumeUrl,
      coverLetter,
      status: 'Pending',
    });

    const populated = await Application.findById(application._id).populate(
      'jobId',
      'title company location jobType salary status'
    );

    return res.status(201).json({
      success: true,
      data: populated,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/applications/my
 * Candidate retrieves their own submitted applications.
 */
export async function getMyApplications(req, res, next) {
  try {
    const applications = await Application.find({ candidateId: req.user._id })
      .populate('jobId', 'title company location jobType salary status')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/applications/:id
 * Retrieve a single application. Accessible only by the owning candidate or the job's owning recruiter.
 */
export async function getApplicationById(req, res, next) {
  try {
    const { id } = req.params;
    validateObjectIdOrThrow(id, 'application ID');

    const application = await Application.findById(id)
      .populate('jobId', 'title company location jobType salary status createdBy')
      .populate('candidateId', 'name email role');

    if (!application) {
      return next(
        new AppError(404, 'APPLICATION_NOT_FOUND', `Application not found for id: ${id}`)
      );
    }

    const isOwnerCandidate =
      application.candidateId && application.candidateId._id.equals(req.user._id);
    const isOwnerRecruiter =
      req.user.role === 'recruiter' &&
      application.jobId?.createdBy &&
      application.jobId.createdBy.equals(req.user._id);

    if (!isOwnerCandidate && !isOwnerRecruiter) {
      return next(
        new AppError(
          403,
          'FORBIDDEN',
          'You do not have permission to view this application'
        )
      );
    }

    return res.status(200).json({
      success: true,
      data: application,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/applications/:id/withdraw
 * Candidate withdraws their own application.
 */
export async function withdrawApplication(req, res, next) {
  try {
    const { id } = req.params;
    validateObjectIdOrThrow(id, 'application ID');

    const application = await Application.findById(id);
    if (!application) {
      return next(
        new AppError(404, 'APPLICATION_NOT_FOUND', `Application not found for id: ${id}`)
      );
    }

    if (!application.candidateId.equals(req.user._id)) {
      return next(
        new AppError(
          403,
          'FORBIDDEN',
          'You can only withdraw your own applications'
        )
      );
    }

    if (application.status === 'Withdrawn') {
      return next(
        new AppError(400, 'ALREADY_WITHDRAWN', 'This application has already been withdrawn')
      );
    }

    if (application.status === 'Accepted') {
      return next(
        new AppError(400, 'CANNOT_WITHDRAW', 'Accepted applications cannot be withdrawn')
      );
    }

    application.status = 'Withdrawn';
    await application.save();

    const populated = await Application.findById(application._id).populate(
      'jobId',
      'title company location jobType salary status'
    );

    return res.status(200).json({
      success: true,
      data: populated,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/jobs/:jobId/applications
 * Recruiter retrieves all applications submitted to one of their own jobs.
 */
export async function getApplicationsForJob(req, res, next) {
  try {
    const { jobId } = req.params;
    validateObjectIdOrThrow(jobId, 'job ID');

    const job = await Job.findById(jobId);
    if (!job) {
      return next(new AppError(404, 'JOB_NOT_FOUND', `Job not found for id: ${jobId}`));
    }

    if (!job.createdBy || !job.createdBy.equals(req.user._id)) {
      return next(
        new AppError(
          403,
          'FORBIDDEN',
          'You can only view applications for your own job listings'
        )
      );
    }

    const applications = await Application.find({ jobId: job._id })
      .populate('candidateId', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      job: {
        _id: job._id,
        title: job.title,
        company: job.company,
        location: job.location,
        status: job.status,
      },
      data: applications,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/applications/:id/status
 * Recruiter updates application status for a job they own.
 */
export async function updateApplicationStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    validateObjectIdOrThrow(id, 'application ID');

    if (!status || !RECRUITER_UPDATABLE_STATUSES.includes(status)) {
      return next(
        new AppError(
          400,
          'VALIDATION_ERROR',
          `Status must be one of: ${RECRUITER_UPDATABLE_STATUSES.join(', ')}`,
          [
            {
              field: 'status',
              message: `Status must be one of: ${RECRUITER_UPDATABLE_STATUSES.join(', ')}`,
            },
          ]
        )
      );
    }

    const application = await Application.findById(id).populate('jobId', 'createdBy title');
    if (!application) {
      return next(
        new AppError(404, 'APPLICATION_NOT_FOUND', `Application not found for id: ${id}`)
      );
    }

    if (
      !application.jobId?.createdBy ||
      !application.jobId.createdBy.equals(req.user._id)
    ) {
      return next(
        new AppError(
          403,
          'FORBIDDEN',
          'You can only update application statuses for your own job listings'
        )
      );
    }

    application.status = status;
    await application.save();

    const updated = await Application.findById(application._id)
      .populate('candidateId', 'name email')
      .populate('jobId', 'title company location status');

    return res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}
