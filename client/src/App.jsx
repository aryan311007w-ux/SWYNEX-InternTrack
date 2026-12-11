import { Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import MainLayout from './layouts/MainLayout.jsx';
import CandidateDashboardPage from './pages/CandidateDashboardPage.jsx';
import CreateJobPage from './pages/CreateJobPage.jsx';
import EditJobPage from './pages/EditJobPage.jsx';
import HomePage from './pages/HomePage.jsx';
import JobApplicationsPage from './pages/JobApplicationsPage.jsx';
import JobDetailsPage from './pages/JobDetailsPage.jsx';
import JobsPage from './pages/JobsPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import MyApplicationsPage from './pages/MyApplicationsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import RecruiterDashboardPage from './pages/RecruiterDashboardPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/jobs" element={<JobsPage />} />
        <Route path="/jobs/:id" element={<JobDetailsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/candidate/dashboard"
          element={
            <ProtectedRoute allowedRoles={['candidate']}>
              <CandidateDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/candidate/applications"
          element={
            <ProtectedRoute allowedRoles={['candidate']}>
              <MyApplicationsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/recruiter/dashboard"
          element={
            <ProtectedRoute allowedRoles={['recruiter']}>
              <RecruiterDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/recruiter/jobs/new"
          element={
            <ProtectedRoute allowedRoles={['recruiter']}>
              <CreateJobPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/recruiter/jobs/:id/edit"
          element={
            <ProtectedRoute allowedRoles={['recruiter']}>
              <EditJobPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/recruiter/jobs/:id/applications"
          element={
            <ProtectedRoute allowedRoles={['recruiter']}>
              <JobApplicationsPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
