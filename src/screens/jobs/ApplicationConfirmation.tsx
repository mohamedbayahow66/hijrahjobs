/**
 * APPLICATION CONFIRMATION SCREEN - Mobile-First Design
 * Success screen after application submission
 * 
 * Features:
 * - Success message
 * - Application details
 * - Links to dashboard and browse jobs
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getApplicationById } from '../../lib/auth';
import { dummyJobs } from '../../data/dummyJobs';

interface ApplicationData {
  id: string;
  status: string;
  created_at: string;
  jobs?: {
    id: string;
    title: string;
    location: string;
    country: string;
    job_type: string;
    employers?: {
      company_name: string;
    };
  };
  job_seekers?: {
    full_name: string;
  };
}

export default function ApplicationConfirmation() {
  const navigate = useNavigate();
  const { applicationId } = useParams<{ applicationId: string }>();
  const [loading, setLoading] = useState(true);
  const [application, setApplication] = useState<ApplicationData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadApplication = async () => {
      try {
        if (!applicationId) {
          setError('Application ID not found');
          setLoading(false);
          return;
        }

        // Try to fetch from database
        try {
          const appData = await getApplicationById(applicationId);
          setApplication(appData);
        } catch (dbError: any) {
          // If it's a dummy application (starts with "dummy-"), handle differently
          if (applicationId.startsWith('dummy-')) {
            const jobId = applicationId.replace('dummy-', '');
            const job = dummyJobs.find(j => j.id === parseInt(jobId));
            if (job) {
              setApplication({
                id: applicationId,
                status: 'reviewing',
                created_at: new Date().toISOString(),
                jobs: {
                  id: job.id.toString(),
                  title: job.title,
                  location: job.location,
                  country: job.country,
                  job_type: job.jobType,
                  company_name: { company_name: job.company }
                }
              } as ApplicationData);
            } else {
              setError('Application not found');
            }
          } else {
            throw dbError;
          }
        }

        setLoading(false);
      } catch (err: any) {
        console.error('Error loading application:', err);
        setError(err.message || 'Failed to load application details');
        setLoading(false);
      }
    };

    loadApplication();
  }, [applicationId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">⏳</div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Application Not Found</h1>
          <p className="text-gray-600 mb-6">{error || 'Unable to load application details'}</p>
          <Link
            to="/dashboard"
            className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const job = application.jobs;
  const applicationDate = new Date(application.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const getStatusDisplay = (status: string) => {
    const statusMap: { [key: string]: string } = {
      reviewing: 'Under Review',
      shortlisted: 'Shortlisted',
      rejected: 'Rejected',
      hired: 'Hired'
    };
    return statusMap[status] || status;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        
        {/* Success Banner */}
        <div className="bg-white rounded-xl shadow-md p-8 mb-6 text-center">
          <div className="text-6xl mb-4">✅</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Application Submitted Successfully!
          </h1>
          <p className="text-gray-600">
            Your application has been received and is under review.
          </p>
        </div>

        {/* Application Details */}
        {job && (
          <div className="bg-white rounded-xl shadow-md p-6 sm:p-8 mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Application Details</h2>
            
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Job Title</p>
                <p className="text-lg font-semibold text-gray-900">{job.title}</p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 mb-1">Company</p>
                <p className="text-lg font-semibold text-gray-900">
                  {job.employers?.company_name || 'N/A'}
                </p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 mb-1">Location</p>
                <p className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  📍 {job.location}, {job.country}
                </p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 mb-1">Job Type</p>
                <p className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  💼 {job.job_type}
                </p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 mb-1">Application Date</p>
                <p className="text-lg font-semibold text-gray-900">{applicationDate}</p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 mb-1">Status</p>
                <p className="text-lg font-semibold text-primary-600">
                  {getStatusDisplay(application.status)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* What's Next */}
        <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">What's Next?</h3>
          <ul className="space-y-2 text-gray-700">
            <li className="flex items-start gap-2">
              <span className="text-green-600">•</span>
              <span>The employer will review your application and resume</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600">•</span>
              <span>You'll be notified if you're shortlisted for an interview</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600">•</span>
              <span>Check your dashboard to track application status</span>
            </li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            to="/dashboard"
            className="flex-1 bg-primary-600 text-white py-4 rounded-lg font-semibold hover:bg-primary-700 transition text-center"
          >
            View My Applications
          </Link>
          <Link
            to="/jobs"
            className="flex-1 bg-gray-100 text-gray-700 py-4 rounded-lg font-semibold hover:bg-gray-200 transition text-center"
          >
            Browse More Jobs
          </Link>
        </div>

      </div>
    </div>
  );
}

