/**
 * Task 1 Mock Dataset.
 * Live API integration with Express + MongoDB is scheduled for Task 3.
 */

export const MOCK_JOBS = [
  {
    id: 'job-101',
    title: 'Frontend Developer Intern',
    company: 'Swynex Labs',
    location: 'Remote',
    description:
      'Build responsive React interfaces with Tailwind CSS, integrate REST endpoints, and maintain clean component architecture.',
    skills: ['React', 'JavaScript', 'Tailwind CSS'],
    isActive: true,
    createdAt: '2026-12-01',
    applicantCount: 18,
  },
  {
    id: 'job-102',
    title: 'Backend Node.js Intern',
    company: 'CloudPulse Technologies',
    location: 'Bengaluru',
    description:
      'Develop RESTful Express.js APIs, design MongoDB schemas with Mongoose, and implement JWT role-based authentication.',
    skills: ['Node.js', 'Express.js', 'MongoDB'],
    isActive: true,
    createdAt: '2026-12-02',
    applicantCount: 14,
  },
  {
    id: 'job-103',
    title: 'Full Stack MERN Trainee',
    company: 'NexaStack Systems',
    location: 'Hybrid – Hyderabad',
    description:
      'Collaborate across React frontend views and Express microservices while writing structured validation and tests.',
    skills: ['MongoDB', 'Express.js', 'React', 'Node.js'],
    isActive: true,
    createdAt: '2026-12-03',
    applicantCount: 25,
  },
  {
    id: 'job-104',
    title: 'UI Engineering Intern',
    company: 'Veloce Digital',
    location: 'Remote',
    description:
      'Craft accessible SaaS dashboards, design reusable UI primitives, and optimize Vite frontend bundle performance.',
    skills: ['React', 'Vite', 'Tailwind CSS'],
    isActive: true,
    createdAt: '2026-12-04',
    applicantCount: 9,
  },
];

export const MOCK_CANDIDATE_APPLICATIONS = [
  {
    id: 'app-201',
    jobId: 'job-101',
    jobTitle: 'Frontend Developer Intern',
    company: 'Swynex Labs',
    location: 'Remote',
    status: 'Shortlisted',
    appliedAt: '2026-12-02',
    resumeUrl: 'https://example.com/resumes/aarav-sharma.pdf',
  },
  {
    id: 'app-202',
    jobId: 'job-102',
    jobTitle: 'Backend Node.js Intern',
    company: 'CloudPulse Technologies',
    location: 'Bengaluru',
    status: 'Under Review',
    appliedAt: '2026-12-03',
    resumeUrl: 'https://example.com/resumes/aarav-sharma.pdf',
  },
  {
    id: 'app-203',
    jobId: 'job-103',
    jobTitle: 'Full Stack MERN Trainee',
    company: 'NexaStack Systems',
    location: 'Hybrid – Hyderabad',
    status: 'Applied',
    appliedAt: '2026-12-04',
    resumeUrl: 'https://example.com/resumes/aarav-sharma.pdf',
  },
];

export const MOCK_RECRUITER_APPLICANTS = [
  {
    id: 'app-301',
    candidateName: 'Aarav Sharma',
    candidateEmail: 'aarav.sharma@example.com',
    jobTitle: 'Frontend Developer Intern',
    status: 'Shortlisted',
    appliedAt: '2026-12-02',
    resumeUrl: 'https://example.com/resumes/aarav-sharma.pdf',
  },
  {
    id: 'app-302',
    candidateName: 'Meera Nair',
    candidateEmail: 'meera.nair@example.com',
    jobTitle: 'Frontend Developer Intern',
    status: 'Under Review',
    appliedAt: '2026-12-03',
    resumeUrl: 'https://example.com/resumes/meera-nair.pdf',
  },
  {
    id: 'app-303',
    candidateName: 'Rohan Verma',
    candidateEmail: 'rohan.verma@example.com',
    jobTitle: 'Backend Node.js Intern',
    status: 'Applied',
    appliedAt: '2026-12-04',
    resumeUrl: 'https://example.com/resumes/rohan-verma.pdf',
  },
  {
    id: 'app-304',
    candidateName: 'Sneha Kulkarni',
    candidateEmail: 'sneha.k@example.com',
    jobTitle: 'Backend Node.js Intern',
    status: 'Rejected',
    appliedAt: '2026-12-01',
    resumeUrl: 'https://example.com/resumes/sneha-kulkarni.pdf',
  },
];
