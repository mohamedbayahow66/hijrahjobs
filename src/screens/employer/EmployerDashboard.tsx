/**
 * EMPLOYER DASHBOARD - Mobile-First Design
 * UI ONLY - No backend integration yet (Phase 10)
 * 
 * Features:
 * - Active jobs count
 * - Total applications
 * - New applications
 * - Manage jobs (edit, delete, mark filled)
 * - Applicants list per job
 * - View profile, download resume
 * - Update status: Reviewing, Shortlisted, Rejected, Hired
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, getCurrentEmployer } from '../../lib/auth';
import { getEmployerApplications, downloadResume } from '../../lib/resumes';
import { supabase } from '../../lib/supabase';

export default function EmployerDashboard() {
  const navigate = useNavigate();
  const [selectedTab, setSelectedTab] = useState<'jobs' | 'applicants'>('jobs');
  const [downloadingResume, setDownloadingResume] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState<any[]>([]);
  const [myJobs, setMyJobs] = useState<any[]>([]);
  const [resumeUrlCache, setResumeUrlCache] = useState<Record<string, string | null>>({});
  const [stats, setStats] = useState({
    activeJobs: 0,
    totalApplications: 0,
    newApplications: 0,
    shortlisted: 0
  });
  const [company, setCompany] = useState({
    name: '',
    logo: '🏢'
  });

  // Fetch real data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const user = await getCurrentUser();
        if (!user) {
          // Not logged in, redirect handled by auth check
          return;
        }

        // Get employer info
        const employer = await getCurrentEmployer();
        if (employer) {
          setCompany({
            name: employer.company_name || 'Your Company',
            logo: '🏢'
          });
        }

        // Get employer's jobs
        const { data: employerData } = await supabase
          .from('employers')
          .select('id')
          .eq('user_id', user.id)
          .single();

        let jobsWithCount: any[] = [];
        if (employerData) {
          const { data: jobs } = await supabase
            .from('jobs')
            .select('*')
            .eq('employer_id', employerData.id)
            .eq('status', 'active')
            .order('created_at', { ascending: false });

          if (jobs) {
            // Get all applications for all jobs at once (more efficient and works with RLS)
            const allJobIds = jobs.map(j => j.id);
            const { data: allApplications, error: appsError } = await supabase
              .from('applications')
              .select('job_id')
              .in('job_id', allJobIds);
            
            if (appsError) {
              console.error('Error fetching application counts:', appsError);
            }
            
            // Count applications per job
            const appCountsByJob: { [key: string]: number } = {};
            if (allApplications) {
              allApplications.forEach((app: any) => {
                const jobId = app.job_id;
                appCountsByJob[jobId] = (appCountsByJob[jobId] || 0) + 1;
              });
            }
            
            // Get applicant count for each job
            jobsWithCount = jobs.map((job) => {
              return {
                id: job.id,
                title: job.title,
                location: job.location,
                country: job.country,
                jobType: job.job_type,
                postedDate: new Date(job.created_at).toLocaleDateString(),
                applicants: appCountsByJob[job.id] || 0,
                status: 'active' as const
              };
            });
            
            setMyJobs(jobsWithCount);
          }
        }

        // Get applications
        const apps = await getEmployerApplications(user.id);
        console.log('Fetched applications:', apps);
        console.log('Applications count:', apps?.length || 0);
        
        if (!apps || apps.length === 0) {
          console.warn('No applications found. This could be due to:');
          console.warn('1. No applications submitted yet');
          console.warn('2. RLS policies blocking access');
          console.warn('3. Applications exist but for different employer');
        }
        
        setApplications(apps || []);

        // Calculate stats from real applications
        const totalApps = apps?.length || 0;
        const newApps = (apps || []).filter((app: any) => {
          const appDate = new Date(app.created_at);
          const daysAgo = (Date.now() - appDate.getTime()) / (1000 * 60 * 60 * 24);
          return daysAgo <= 7; // Applications from last 7 days
        }).length;
        const shortlisted = (apps || []).filter((app: any) => app.status === 'shortlisted').length;

        // Get active jobs count
        const activeJobsCount = jobsWithCount.length;

        setStats({
          activeJobs: activeJobsCount,
          totalApplications: totalApps,
          newApplications: newApps,
          shortlisted: shortlisted
        });
      } catch (error: any) {
        console.error('Error loading dashboard data:', error);
        console.error('Error details:', {
          message: error?.message,
          code: error?.code,
          details: error?.details,
          hint: error?.hint
        });
        // Set empty state on error to prevent UI from showing stale data
        setApplications([]);
        setMyJobs([]);
        setStats({
          activeJobs: 0,
          totalApplications: 0,
          newApplications: 0,
          shortlisted: 0
        });
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Transform applications to match UI format
  const applicants = applications.map((app: any) => {
    const seeker = app.job_seekers;
    const job = app.jobs;
    
    // Email is added to job_seekers object in getEmployerApplications
    const email = seeker?.email || 'N/A';
    
    // Get resume_url from join first, fallback to cache if missing
    let resumeUrl = seeker?.resume_url || null;
    const jobSeekerId = seeker?.id || '';
    
    // If resume_url is missing from join but we have it in cache, use cache
    if (!resumeUrl && jobSeekerId && resumeUrlCache[jobSeekerId] !== undefined) {
      resumeUrl = resumeUrlCache[jobSeekerId];
      console.log(`Using cached resume URL for ${seeker?.full_name || 'Unknown'}:`, resumeUrl);
    }
    
    // Debug: Log resume_url to help troubleshoot
    if (resumeUrl) {
      console.log(`Resume URL found for ${seeker?.full_name || 'Unknown'}:`, resumeUrl);
    } else if (jobSeekerId) {
      console.log(`No resume URL for ${seeker?.full_name || 'Unknown'}, jobSeekerId:`, jobSeekerId, '- will attempt to fetch');
    }
    
    return {
      id: app.id,
      jobSeekerId: jobSeekerId,
      name: seeker?.full_name || 'Unknown',
      jobTitle: job?.title || 'Unknown Job',
      appliedDate: new Date(app.created_at).toLocaleDateString(),
      status: app.status === 'reviewing' ? 'Reviewing' as const : 
              app.status === 'shortlisted' ? 'Shortlisted' as const :
              app.status === 'rejected' ? 'Rejected' as const :
              app.status === 'hired' ? 'Hired' as const : 'Reviewing' as const,
      email: email,
      phone: seeker?.phone || 'N/A',
      location: seeker?.current_location || 'N/A',
      experience: seeker?.years_of_experience || 'N/A',
      skills: Array.isArray(seeker?.skills) ? seeker.skills : [],
      resumeUrl: resumeUrl
    };
  });

  // Fallback: Fetch missing resume_url values directly from job_seekers table
  useEffect(() => {
    const fetchMissingResumeUrls = async () => {
      // Find applicants without resume_url
      const applicantsWithoutResume = applicants.filter(applicant => 
        applicant.jobSeekerId && 
        !applicant.resumeUrl && 
        resumeUrlCache[applicant.jobSeekerId] === undefined
      );

      if (applicantsWithoutResume.length === 0) return;

      console.log(`Fetching resume_url for ${applicantsWithoutResume.length} applicants...`);

      // Fetch resume_url for each missing applicant
      const fetchPromises = applicantsWithoutResume.map(async (applicant) => {
        try {
          const { data, error } = await supabase
            .from('job_seekers')
            .select('resume_url')
            .eq('id', applicant.jobSeekerId)
            .single();

          if (error) {
            console.error(`Error fetching resume_url for ${applicant.name} (${applicant.jobSeekerId}):`, error);
            return { jobSeekerId: applicant.jobSeekerId, resumeUrl: null };
          }

          const resumeUrl = data?.resume_url || null;
          console.log(`Fetched resume_url for ${applicant.name}:`, resumeUrl || 'none');
          return { jobSeekerId: applicant.jobSeekerId, resumeUrl };
        } catch (err) {
          console.error(`Exception fetching resume_url for ${applicant.name}:`, err);
          return { jobSeekerId: applicant.jobSeekerId, resumeUrl: null };
        }
      });

      const results = await Promise.all(fetchPromises);
      
      // Update cache with fetched values
      const newCache: Record<string, string | null> = {};
      results.forEach(result => {
        if (result.jobSeekerId) {
          newCache[result.jobSeekerId] = result.resumeUrl;
        }
      });

      if (Object.keys(newCache).length > 0) {
        console.log('Updating resume_url cache with', Object.keys(newCache).length, 'entries');
        setResumeUrlCache(prev => ({ ...prev, ...newCache }));
      }
    };

    if (applications.length > 0 && !loading) {
      fetchMissingResumeUrls();
    }
  }, [applications, loading]);

  const handleStatusChange = async (applicationId: string | number, newStatus: string) => {
    try {
      // Map UI status to database status
      const dbStatus = newStatus.toLowerCase();
      
      const { error } = await supabase
        .from('applications')
        .update({ status: dbStatus })
        .eq('id', applicationId);
      
      if (error) {
        console.error('Error updating application status:', error);
        alert('Failed to update status. Please try again.');
        return;
      }
      
      // Reload applications to get updated data
      const user = await getCurrentUser();
      if (user) {
        const apps = await getEmployerApplications(user.id);
        setApplications(apps);
        
        // Recalculate stats
        const shortlisted = apps.filter((app: any) => app.status === 'shortlisted').length;
        const newApps = apps.filter((app: any) => {
          const appDate = new Date(app.created_at);
          const daysAgo = (Date.now() - appDate.getTime()) / (1000 * 60 * 60 * 24);
          return daysAgo <= 7;
        }).length;
        setStats(prev => ({
          ...prev,
          totalApplications: apps.length,
          newApplications: newApps,
          shortlisted: shortlisted
        }));
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status. Please try again.');
    }
  };

  const handleDownloadResume = async (jobSeekerId: string, applicantName: string) => {
    if (!jobSeekerId || jobSeekerId.trim() === '') {
      alert(`${applicantName} has not uploaded a resume yet.`);
      return;
    }

    setDownloadingResume(jobSeekerId);
    try {
      const resumeUrl = await downloadResume(jobSeekerId);
      
      if (!resumeUrl) {
        // Check if it's because no resume exists vs an access error
        alert(`${applicantName} has not uploaded a resume yet.`);
        setDownloadingResume(null);
        return;
      }

      // Open the resume in a new tab
      const newWindow = window.open(resumeUrl, '_blank', 'noopener,noreferrer');
      
      if (!newWindow) {
        // Popup blocked - try to download instead
        const link = document.createElement('a');
        link.href = resumeUrl;
        link.target = '_blank';
        link.download = `${applicantName.replace(/\s+/g, '_')}_resume.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      
    } catch (error: any) {
      console.error('Error downloading resume:', error);
      
      // Provide more specific error messages
      if (error?.message && error.message.includes('Unable to generate download link')) {
        alert(`Unable to access ${applicantName}'s resume. The file may not exist or there may be a permission issue.`);
      } else if (error?.message) {
        alert(`Error: ${error.message}`);
      } else {
        alert('Failed to download resume. Please try again later.');
      }
    } finally {
      setDownloadingResume(null);
    }
  };

  const handleDeleteJob = (jobId: number) => {
    if (confirm('Are you sure you want to delete this job?')) {
      alert(`Job #${jobId} deleted (UI only)`);
    }
  };

  const handleMarkFilled = (jobId: number) => {
    alert(`Job #${jobId} marked as filled (UI only)`);
  };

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

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Employer Dashboard
              </h1>
              <p className="text-gray-600">
                Welcome back! Manage your jobs and applicants
              </p>
            </div>
            <a 
              href="/post-job" 
              className="bg-gold-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gold-600 transition text-center"
            >
              + Post New Job
            </a>
          </div>

          {/* Company Info */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="text-5xl">{company.logo}</div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{company.name}</h2>
                  <a 
                    href="/employer/profile/edit" 
                    className="text-gold-600 hover:text-gold-700 font-semibold text-sm"
                  >
                    Edit Profile →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-600 font-semibold">Active Jobs</h3>
              <span className="text-3xl">📢</span>
            </div>
            <p className="text-4xl font-bold text-gray-900">{stats.activeJobs}</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-600 font-semibold">Total Applications</h3>
              <span className="text-3xl">📋</span>
            </div>
            <p className="text-4xl font-bold text-gray-900">{stats.totalApplications}</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-2 border-gold-500">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-600 font-semibold">New Applications</h3>
              <span className="text-3xl">✨</span>
            </div>
            <p className="text-4xl font-bold text-gold-600">{stats.newApplications}</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-600 font-semibold">Shortlisted</h3>
              <span className="text-3xl">⭐</span>
            </div>
            <p className="text-4xl font-bold text-gray-900">{stats.shortlisted}</p>
          </div>

        </div>

        {/* Tabs */}
        <div className="bg-white rounded-t-xl shadow-md border-b-2 border-gray-200">
          <div className="flex">
            <button
              onClick={() => setSelectedTab('jobs')}
              className={`flex-1 py-4 px-6 font-semibold transition ${
                selectedTab === 'jobs'
                  ? 'text-gold-600 border-b-4 border-gold-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              My Jobs
            </button>
            <button
              onClick={() => setSelectedTab('applicants')}
              className={`flex-1 py-4 px-6 font-semibold transition relative ${
                selectedTab === 'applicants'
                  ? 'text-gold-600 border-b-4 border-gold-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Applicants
              {stats.newApplications > 0 && (
                <span className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                  {stats.newApplications}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-b-xl shadow-md p-6">
          
          {/* My Jobs Tab */}
          {selectedTab === 'jobs' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Active Jobs</h2>
              
              {myJobs.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📢</div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">No active jobs</h3>
                  <p className="text-gray-600 mb-6">Post your first job to start receiving applications</p>
                  <a 
                    href="/post-job" 
                    className="inline-block bg-gold-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-gold-600 transition"
                  >
                    Post Your First Job
                  </a>
                </div>
              ) : (
                <div className="space-y-4">
                  {myJobs.map(job => (
                    <div key={job.id} className="border border-gray-200 rounded-lg p-6 hover:border-gold-500 transition">
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-gray-900 mb-2">{job.title}</h3>
                          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600 mb-3">
                            <span>📍 {job.location}, {job.country}</span>
                            <span>•</span>
                            <span>💼 {job.jobType}</span>
                            <span>•</span>
                            <span className="font-semibold text-gold-600">
                              {job.applicants} applicants
                            </span>
                          </div>
                          <p className="text-sm text-gray-700">Posted {job.postedDate}</p>
                        </div>
                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
                          Active
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <a 
                          href={`/jobs/${job.id}`}
                          className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-semibold hover:bg-gray-200 transition text-center text-sm"
                        >
                          View Job
                        </a>
                        <button 
                          onClick={() => alert('Edit job (UI only)')}
                          className="flex-1 bg-gold-100 text-gold-700 py-2 px-4 rounded-lg font-semibold hover:bg-gold-200 transition text-sm"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleMarkFilled(job.id)}
                          className="flex-1 bg-green-100 text-green-700 py-2 px-4 rounded-lg font-semibold hover:bg-green-200 transition text-sm"
                        >
                          Mark Filled
                        </button>
                        <button 
                          onClick={() => handleDeleteJob(job.id)}
                          className="bg-red-100 text-red-700 py-2 px-4 rounded-lg font-semibold hover:bg-red-200 transition text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Applicants Tab */}
          {selectedTab === 'applicants' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Applicants</h2>
              
              {applicants.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">👥</div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">No applicants yet</h3>
                  <p className="text-gray-600">Applicants will appear here when they apply to your jobs</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {applicants.map(applicant => (
                    <div key={applicant.id} className="border border-gray-200 rounded-lg p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 mb-1">{applicant.name}</h3>
                          <p className="text-gray-600 mb-2">Applied for: <span className="font-semibold">{applicant.jobTitle}</span></p>
                          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                            <span>📍 {applicant.location}</span>
                            <span>•</span>
                            <span>💼 {applicant.experience}</span>
                            <span>•</span>
                            <span>📅 {applicant.appliedDate}</span>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          applicant.status === 'Shortlisted' 
                            ? 'bg-green-100 text-green-700'
                            : applicant.status === 'Reviewing'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {applicant.status}
                        </span>
                      </div>

                      {/* Contact Info */}
                      <div className="bg-gray-50 p-4 rounded-lg mb-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                          <div>
                            <span className="text-gray-600">Email:</span>
                            <p className="font-semibold text-gray-900">{applicant.email}</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Phone:</span>
                            <p className="font-semibold text-gray-900">{applicant.phone}</p>
                          </div>
                        </div>
                      </div>

                      {/* Skills */}
                      <div className="mb-4">
                        <label className="text-sm font-semibold text-gray-600 mb-2 block">Skills</label>
                        <div className="flex flex-wrap gap-2">
                          {applicant.skills.map((skill: string) => (
                            <span key={skill} className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm font-medium">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap gap-3">
                        <button 
                          onClick={() => {
                            if (applicant.jobSeekerId) {
                              navigate(`/employer/applicant/${applicant.jobSeekerId}`);
                            } else {
                              alert('Applicant ID not available. Please refresh the page.');
                            }
                          }}
                          className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-semibold hover:bg-gray-200 transition text-sm"
                        >
                          View Profile
                        </button>
                        {applicant.jobSeekerId && applicant.jobSeekerId.trim() !== '' ? (
                          <button 
                            onClick={() => handleDownloadResume(applicant.jobSeekerId, applicant.name)}
                            disabled={downloadingResume === applicant.jobSeekerId}
                            className={`flex-1 py-2 px-4 rounded-lg font-semibold transition text-sm disabled:opacity-50 disabled:cursor-not-allowed ${
                              applicant.resumeUrl && applicant.resumeUrl.trim() !== ''
                                ? 'bg-primary-100 text-primary-700 hover:bg-primary-200'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                            title={applicant.resumeUrl && applicant.resumeUrl.trim() !== '' 
                              ? 'Download resume' 
                              : 'Attempt to download resume (may not be available)'}
                          >
                            {downloadingResume === applicant.jobSeekerId ? (
                              <>⏳ Loading...</>
                            ) : (
                              <>📄 {applicant.resumeUrl && applicant.resumeUrl.trim() !== '' ? 'Download Resume' : 'View Resume'}</>
                            )}
                          </button>
                        ) : (
                          <button 
                            disabled
                            className="flex-1 bg-gray-100 text-gray-400 py-2 px-4 rounded-lg font-semibold cursor-not-allowed text-sm"
                            title="No job seeker ID available"
                          >
                            📄 No Resume
                          </button>
                        )}
                      </div>

                      {/* Status Update */}
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">
                          Update Status:
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <button 
                            onClick={() => handleStatusChange(applicant.id, 'Reviewing')}
                            className="bg-blue-100 text-blue-700 py-2 px-3 rounded-lg font-semibold hover:bg-blue-200 transition text-sm"
                          >
                            Reviewing
                          </button>
                          <button 
                            onClick={() => handleStatusChange(applicant.id, 'Shortlisted')}
                            className="bg-green-100 text-green-700 py-2 px-3 rounded-lg font-semibold hover:bg-green-200 transition text-sm"
                          >
                            Shortlisted
                          </button>
                          <button 
                            onClick={() => handleStatusChange(applicant.id, 'Rejected')}
                            className="bg-red-100 text-red-700 py-2 px-3 rounded-lg font-semibold hover:bg-red-200 transition text-sm"
                          >
                            Rejected
                          </button>
                          <button 
                            onClick={() => handleStatusChange(applicant.id, 'Hired')}
                            className="bg-gold-100 text-gold-700 py-2 px-3 rounded-lg font-semibold hover:bg-gold-200 transition text-sm"
                          >
                            Hired
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
}

