/**
 * HIJRAHJOBS APP - MAIN ENTRY POINT
 * 
 * Routing Setup:
 * Phase 1-2: Home + Authentication screens
 * Phase 3-9: Additional screens will be added
 * Phase 10: Backend integration
 */

import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';

// Screens
import Home from './screens/Home';
import Login from './screens/Login';
import Signup from './screens/Signup';
import SignupJobSeeker from './screens/SignupJobSeeker';
import SignupEmployer from './screens/SignupEmployer';
import ForgotPassword from './screens/ForgotPassword';

// Profile Screens (Phase 3)
import JobSeekerProfileSetup from './screens/profile/JobSeekerProfileSetup';
import JobSeekerProfilePreview from './screens/profile/JobSeekerProfilePreview';

// Employer Screens (Phase 4 & 8)
import EmployerProfileSetup from './screens/employer/EmployerProfileSetup';
import EmployerDashboard from './screens/employer/EmployerDashboard';
import EmployerApplicantProfile from './screens/employer/EmployerApplicantProfile';

// Job Screens (Phase 5-6)
import PostJob from './screens/jobs/PostJob';
import JobListing from './screens/jobs/JobListing';
import JobDetail from './screens/jobs/JobDetail';
import ApplicationReview from './screens/jobs/ApplicationReview';
import ApplicationConfirmation from './screens/jobs/ApplicationConfirmation';

// Dashboard Screens (Phase 7-8)
import JobSeekerDashboard from './screens/dashboard/JobSeekerDashboard';

// Resource Screens (Phase 9)
import ResourcesHub from './screens/resources/ResourcesHub';
import CountryGuide from './screens/resources/CountryGuide';
import VisaGuide from './screens/resources/VisaGuide';

// 404 Not Found Component
function NotFoundPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const isEmployerRoute = location.pathname.startsWith('/employer');

  const handleBack = () => {
    if (isEmployerRoute) {
      navigate('/employer/dashboard?tab=applicants');
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
        <p className="text-gray-600 mb-6">Page not found</p>
        <button
          onClick={handleBack}
          className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition"
        >
          {isEmployerRoute ? '← Go Back to Dashboard' : 'Go Home'}
        </button>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Home */}
        <Route 
          path="/" 
          element={
            <MainLayout>
              <Home />
            </MainLayout>
          } 
        />

        {/* Authentication Routes - No Layout (they have their own styling) */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/signup/job-seeker" element={<SignupJobSeeker />} />
        <Route path="/signup/employer" element={<SignupEmployer />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Profile Routes (Phase 3) */}
        <Route 
          path="/profile/setup" 
          element={
            <MainLayout>
              <JobSeekerProfileSetup />
            </MainLayout>
          } 
        />
        <Route 
          path="/profile/preview" 
          element={
            <MainLayout>
              <JobSeekerProfilePreview />
            </MainLayout>
          } 
        />
        <Route 
          path="/profile/edit" 
          element={
            <MainLayout>
              <JobSeekerProfileSetup />
            </MainLayout>
          } 
        />

        {/* Employer Routes (Phase 4 & 8) */}
        <Route path="/employer/profile/setup" element={<EmployerProfileSetup />} />
        <Route path="/employer/profile/edit" element={<EmployerProfileSetup />} />
        <Route 
          path="/employer/dashboard" 
          element={
            <MainLayout>
              <EmployerDashboard />
            </MainLayout>
          } 
        />
        <Route 
          path="/employer/applicant/:applicantId" 
          element={
            <MainLayout>
              <EmployerApplicantProfile />
            </MainLayout>
          } 
        />

        {/* Job Listing & Detail Routes (Phase 6) */}
        <Route 
          path="/jobs" 
          element={
            <MainLayout>
              <JobListing />
            </MainLayout>
          } 
        />
        <Route path="/jobs/:id" element={<JobDetail />} />
        
        {/* Application Routes */}
        <Route 
          path="/apply/:jobId/review" 
          element={
            <MainLayout>
              <ApplicationReview />
            </MainLayout>
          } 
        />
        <Route 
          path="/application-confirmation/:applicationId" 
          element={
            <MainLayout>
              <ApplicationConfirmation />
            </MainLayout>
          } 
        />

        {/* Dashboard Routes (Phase 7) */}
        <Route 
          path="/dashboard" 
          element={
            <MainLayout>
              <JobSeekerDashboard />
            </MainLayout>
          } 
        />
        {/* Resource Routes (Phase 9) */}
        <Route 
          path="/resources" 
          element={
            <MainLayout>
              <ResourcesHub />
            </MainLayout>
          } 
        />
        <Route 
          path="/resources/countries" 
          element={
            <MainLayout>
              <CountryGuide />
            </MainLayout>
          } 
        />
        <Route 
          path="/resources/visa-guide" 
          element={
            <MainLayout>
              <VisaGuide />
            </MainLayout>
          } 
        />
        <Route path="/post-job" element={<PostJob />} />

        {/* 404 - Not Found */}
        <Route 
          path="*" 
          element={
            <MainLayout>
              <NotFoundPage />
            </MainLayout>
          } 
        />
      </Routes>
    </Router>
  );
}

export default App;
