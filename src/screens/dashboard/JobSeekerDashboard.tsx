/**
 * JOB SEEKER DASHBOARD - Mobile-First Design
 * Connected to Supabase - Shows real data only
 * 
 * Features:
 * - Profile completeness widget (calculated from real data)
 * - Saved jobs list (from saved_jobs table)
 * - Applied jobs list with status (from applications table)
 * - Quick-apply option
 * - Update profile/resume links
 */

import { useState, useEffect } from 'react';
import { getCurrentUser, getCurrentJobSeeker, getJobSeekerId } from '../../lib/auth';
import { supabase } from '../../lib/supabase';

interface SavedJob {
  id: string;
  job_id: string;
  created_at: string;
  jobs: {
    id: string;
    title: string;
    location: string;
    country: string;
    job_type: string;
    salary_min: number | null;
    salary_max: number | null;
    currency: string;
    visa_sponsorship: boolean;
    employers?: {
      company_name: string;
    } | {
      company_name: string;
    }[];
  } | null;
}

interface AppliedJob {
  id: string;
  job_id: string;
  status: string;
  created_at: string;
  jobs: {
    id: string;
    title: string;
    location: string;
    country: string;
    employers?: {
      company_name: string;
    } | {
      company_name: string;
    }[];
  } | null;
}

export default function JobSeekerDashboard() {
  // State for loading
  const [loading, setLoading] = useState(true);
  
  // State for user data
  const [userName, setUserName] = useState<string>('');
  const [profileCompleteness, setProfileCompleteness] = useState<number>(0);
  
  // State for counts
  const [savedJobsCount, setSavedJobsCount] = useState<number>(0);
  const [appliedJobsCount, setAppliedJobsCount] = useState<number>(0);
  
  // State for job lists
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [appliedJobs, setAppliedJobs] = useState<AppliedJob[]>([]);

  // Calculate profile completeness based on filled fields
  const calculateProfileCompleteness = (profile: any): number => {
    if (!profile) return 0;
    
    const fields = [
      'full_name',
      'phone',
      'current_location',
      'current_title',
      'years_of_experience',
      'skills',
      'education',
      'resume_url',
      'photo_url',
      'industry',
      'date_of_birth'
    ];
    
    let filledCount = 0;
    fields.forEach(field => {
      const value = profile[field];
      if (value !== null && value !== undefined && value !== '') {
        if (Array.isArray(value) && value.length > 0) {
          filledCount++;
        } else if (!Array.isArray(value)) {
          filledCount++;
        }
      }
    });
    
    return Math.round((filledCount / fields.length) * 100);
  };

  // Fetch all dashboard data
  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        
        // Get current user
        const user = await getCurrentUser();
        if (!user) {
          setLoading(false);
          return;
        }

        // Get job seeker profile
        const jobSeeker = await getCurrentJobSeeker();
        if (jobSeeker) {
          // Set user name
          setUserName(jobSeeker.full_name || '');
          
          // Calculate profile completeness
          const completeness = calculateProfileCompleteness(jobSeeker);
          setProfileCompleteness(completeness);
        } else {
          setUserName('');
          setProfileCompleteness(0);
        }

        // Get job seeker ID for queries
        let jobSeekerId: string | null = null;
        try {
          jobSeekerId = await getJobSeekerId();
        } catch (err) {
          // Job seeker profile doesn't exist yet
          console.log('Job seeker profile not found');
          setSavedJobsCount(0);
          setAppliedJobsCount(0);
          setSavedJobs([]);
          setAppliedJobs([]);
          setLoading(false);
          return;
        }

        // Fetch saved jobs count
        const { count: savedCount, error: savedCountError } = await supabase
          .from('saved_jobs')
          .select('*', { count: 'exact', head: true })
          .eq('job_seeker_id', jobSeekerId);
        
        if (savedCountError) {
          console.error('Error fetching saved jobs count:', savedCountError);
          setSavedJobsCount(0);
        } else {
          setSavedJobsCount(savedCount || 0);
        }

        // Fetch applied jobs count
        const { count: appliedCount, error: appliedCountError } = await supabase
          .from('applications')
          .select('*', { count: 'exact', head: true })
          .eq('job_seeker_id', jobSeekerId);
        
        if (appliedCountError) {
          console.error('Error fetching applied jobs count:', appliedCountError);
          setAppliedJobsCount(0);
        } else {
          setAppliedJobsCount(appliedCount || 0);
        }

        // Fetch saved jobs with job details
        const { data: savedJobsData, error: savedJobsError } = await supabase
          .from('saved_jobs')
          .select(`
            id,
            job_id,
            created_at,
            jobs (
              id,
              title,
              location,
              country,
              job_type,
              salary_min,
              salary_max,
              currency,
              visa_sponsorship,
              employers (
                company_name
              )
            )
          `)
          .eq('job_seeker_id', jobSeekerId)
          .order('created_at', { ascending: false })
          .limit(10);

        if (savedJobsError) {
          console.error('Error fetching saved jobs:', savedJobsError);
          setSavedJobs([]);
        } else {
          // Handle Supabase join response - jobs might be array or single object
          const processedSavedJobs = (savedJobsData || [])
            .map((item: any) => ({
              ...item,
              jobs: Array.isArray(item.jobs) ? item.jobs[0] : item.jobs
            }))
            .filter((item: SavedJob) => item.jobs !== null); // Filter out null jobs
          setSavedJobs(processedSavedJobs as SavedJob[]);
        }

        // Fetch applied jobs with job details and status
        const { data: appliedJobsData, error: appliedJobsError } = await supabase
          .from('applications')
          .select(`
            id,
            job_id,
            status,
            created_at,
            jobs (
              id,
              title,
              location,
              country,
              employers (
                company_name
              )
            )
          `)
          .eq('job_seeker_id', jobSeekerId)
          .order('created_at', { ascending: false })
          .limit(10);

        if (appliedJobsError) {
          console.error('Error fetching applied jobs:', appliedJobsError);
          setAppliedJobs([]);
        } else {
          // Handle Supabase join response - jobs might be array or single object
          const processedAppliedJobs = (appliedJobsData || [])
            .map((item: any) => ({
              ...item,
              jobs: Array.isArray(item.jobs) ? item.jobs[0] : item.jobs
            }))
            .filter((item: AppliedJob) => item.jobs !== null); // Filter out null jobs
          setAppliedJobs(processedAppliedJobs as AppliedJob[]);
        }

      } catch (error) {
        console.error('Error loading dashboard data:', error);
        // Set defaults on error
        setUserName('');
        setProfileCompleteness(0);
        setSavedJobsCount(0);
        setAppliedJobsCount(0);
        setSavedJobs([]);
        setAppliedJobs([]);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <div className="text-4xl mb-4">⏳</div>
            <p className="text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  // Format status for display
  const formatStatus = (status: string): string => {
    const statusMap: Record<string, string> = {
      'reviewing': 'Reviewing',
      'shortlisted': 'Shortlisted',
      'rejected': 'Rejected',
      'hired': 'Hired'
    };
    return statusMap[status] || status;
  };

  // Format date for display
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {userName || 'there'}! 👋
          </h1>
          <p className="text-gray-600">
            Here's your job search overview
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-600 font-semibold">Saved Jobs</h3>
              <span className="text-3xl">🔖</span>
            </div>
            <p className="text-4xl font-bold text-gray-900">{savedJobsCount}</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-600 font-semibold">Applied Jobs</h3>
              <span className="text-3xl">📝</span>
            </div>
            <p className="text-4xl font-bold text-gray-900">{appliedJobsCount}</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-2 border-primary-500">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-600 font-semibold">Profile Complete</h3>
              <span className="text-3xl">✅</span>
            </div>
            <p className="text-4xl font-bold text-primary-600">{profileCompleteness}%</p>
          </div>

        </div>

        {/* Profile Completeness */}
        {profileCompleteness < 100 && (
          <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl shadow-md p-6 mb-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex-1">
                <h3 className="text-xl font-bold mb-2">Complete Your Profile</h3>
                <p className="text-primary-100 mb-3">
                  Get 3x more job matches with a complete profile!
                </p>
                <div className="w-full bg-primary-800 rounded-full h-3 mb-2">
                  <div 
                    className="bg-white h-3 rounded-full transition-all"
                    style={{ width: `${profileCompleteness}%` }}
                  />
                </div>
                <p className="text-sm text-primary-100">{profileCompleteness}% complete</p>
              </div>
              <a 
                href="/profile/edit" 
                className="bg-white text-primary-700 px-6 py-3 rounded-lg font-semibold hover:bg-primary-50 transition"
              >
                Complete Profile
              </a>
            </div>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
          
          {/* Left Column - Saved & Applied Jobs */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Applied Jobs */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Applied Jobs</h2>
                <span className="text-sm text-gray-600">
                  {appliedJobsCount} total
                </span>
              </div>

              {appliedJobs.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-5xl mb-4">📋</div>
                  <p className="text-gray-600 mb-4">You haven't applied to any jobs yet</p>
                  <a 
                    href="/jobs" 
                    className="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition"
                  >
                    Browse Jobs
                  </a>
                </div>
              ) : (
                <div className="space-y-4">
                  {appliedJobs.map(app => {
                    const job = app.jobs;
                    if (!job) return null;
                    
                    const employers = Array.isArray(job.employers) ? job.employers[0] : job.employers;
                    const companyName = employers?.company_name || 'Company';
                    const status = formatStatus(app.status);
                    const isShortlisted = app.status === 'shortlisted';
                    const isHired = app.status === 'hired';
                    const isRejected = app.status === 'rejected';
                    
                    return (
                      <div key={app.id} className="border border-gray-200 rounded-lg p-4 hover:border-primary-500 transition">
                        <div className="flex items-start gap-4">
                          <div className="text-4xl">🏢</div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-gray-900 mb-1">
                              <a href={`/jobs/${job.id}`} className="hover:text-primary-600">
                                {job.title || 'Job Title'}
                              </a>
                            </h4>
                            <p className="text-sm text-gray-600 mb-2">
                              {companyName} • {job.location || ''}, {job.country || ''}
                            </p>
                            <div className="flex flex-wrap items-center gap-3 text-sm">
                              <span className="text-gray-600">Applied {formatDate(app.created_at)}</span>
                              <span className={`px-3 py-1 rounded-full font-semibold ${
                                isShortlisted || isHired
                                  ? 'bg-green-100 text-green-700'
                                  : isRejected
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-blue-100 text-blue-700'
                              }`}>
                                {status}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Saved Jobs */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Saved Jobs</h2>
                <span className="text-sm text-gray-600">
                  {savedJobsCount} saved
                </span>
              </div>

              {savedJobs.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-5xl mb-4">🔖</div>
                  <p className="text-gray-600 mb-4">No saved jobs yet</p>
                  <p className="text-sm text-gray-500">Save jobs to easily apply later!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {savedJobs.map(savedJob => {
                    const job = savedJob.jobs;
                    if (!job) return null;
                    
                    const employers = Array.isArray(job.employers) ? job.employers[0] : job.employers;
                    const companyName = employers?.company_name || 'Company';
                    const salaryMin = job.salary_min;
                    const salaryMax = job.salary_max;
                    const currency = job.currency || 'USD';
                    
                    return (
                      <div key={savedJob.id} className="border border-gray-200 rounded-lg p-4 hover:border-primary-500 transition">
                        <div className="flex items-start gap-4">
                          <div className="text-4xl">🏢</div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-gray-900 mb-1">
                              <a href={`/jobs/${job.id}`} className="hover:text-primary-600">
                                {job.title || 'Job Title'}
                              </a>
                            </h4>
                            <p className="text-sm text-gray-600 mb-2">
                              {companyName} • {job.location || ''}, {job.country || ''}
                            </p>
                            {salaryMin !== null && salaryMax !== null && (
                              <p className="text-sm font-semibold text-primary-600 mb-3">
                                {currency} {salaryMin.toLocaleString()} - {salaryMax.toLocaleString()}
                              </p>
                            )}
                            <div className="flex gap-2">
                              <a
                                href={`/apply/${job.id}/review`}
                                className="flex-1 bg-primary-600 text-white py-2 rounded-lg font-semibold hover:bg-primary-700 transition text-sm text-center"
                              >
                                Quick Apply
                              </a>
                              <button 
                                onClick={async () => {
                                  try {
                                    const jobSeekerId = await getJobSeekerId();
                                    const { error } = await supabase
                                      .from('saved_jobs')
                                      .delete()
                                      .eq('job_seeker_id', jobSeekerId)
                                      .eq('job_id', job.id);
                                    
                                    if (error) throw error;
                                    
                                    // Reload data
                                    window.location.reload();
                                  } catch (err) {
                                    console.error('Error unsaving job:', err);
                                    alert('Failed to unsave job. Please try again.');
                                  }
                                }}
                                className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition text-sm"
                              >
                                🗑️
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>

          {/* Right Column - Quick Actions & Recommendations */}
          <div className="lg:col-span-4 mt-8 lg:mt-0 space-y-6">
            
            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <a 
                  href="/profile/edit" 
                  className="block bg-primary-600 text-white p-4 rounded-lg font-semibold hover:bg-primary-700 transition text-center"
                >
                  Update Profile
                </a>
                <a 
                  href="/profile/setup" 
                  className="block bg-gray-100 text-gray-700 p-4 rounded-lg font-semibold hover:bg-gray-200 transition text-center"
                >
                  Upload Resume
                </a>
                <a 
                  href="/jobs" 
                  className="block bg-gray-100 text-gray-700 p-4 rounded-lg font-semibold hover:bg-gray-200 transition text-center"
                >
                  Browse All Jobs
                </a>
              </div>
            </div>

            {/* Recommended Jobs - Removed dummy data, link to browse jobs instead */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Recommended for You</h3>
              <div className="text-center py-8">
                <div className="text-4xl mb-4">🔍</div>
                <p className="text-gray-600 mb-4">Discover new opportunities</p>
                <a 
                  href="/jobs" 
                  className="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition"
                >
                  Browse All Jobs
                </a>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}

