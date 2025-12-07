/**
 * EMPLOYER VIEW APPLICANT PROFILE
 * Read-only profile viewer for employers to view complete applicant information
 * Route: /employer/applicant/:applicantId
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCurrentUser, getCurrentEmployer } from '../../lib/auth';
import { downloadResume } from '../../lib/resumes';
import { supabase } from '../../lib/supabase';

interface ApplicantProfile {
  id: string;
  full_name: string;
  phone: string | null;
  current_location: string | null;
  date_of_birth: string | null;
  current_title: string | null;
  years_of_experience: string | null;
  industry: string | null;
  skills: string[] | null;
  education: string | null;
  resume_url: string | null;
  photo_url: string | null;
  email: string | null;
}

export default function EmployerApplicantProfile() {
  const { applicantId } = useParams<{ applicantId: string }>();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<ApplicantProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloadingResume, setDownloadingResume] = useState(false);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setError(null);

        // Get current user
        const user = await getCurrentUser();
        if (!user) {
          navigate('/login');
          return;
        }

        // Get current employer
        const employer = await getCurrentEmployer();
        if (!employer) {
          setError('You must be an employer to view applicant profiles.');
          setLoading(false);
          return;
        }

        if (!applicantId) {
          setError('Invalid applicant ID.');
          setLoading(false);
          return;
        }

        // Security check: Verify employer can view this applicant
        // Check if applicant has applied to any job posted by this employer
        // First get employer's jobs
        const { data: employerData, error: employerError } = await supabase
          .from('employers')
          .select('id')
          .eq('user_id', user.id)
          .single();

        if (employerError || !employerData) {
          setError('Employer profile not found.');
          setLoading(false);
          return;
        }

        // Get all jobs for this employer
        const { data: jobs, error: jobsError } = await supabase
          .from('jobs')
          .select('id')
          .eq('employer_id', employerData.id);

        if (jobsError) {
          console.error('Error fetching employer jobs:', jobsError);
          setError('Failed to verify access.');
          setLoading(false);
          return;
        }

        if (!jobs || jobs.length === 0) {
          setError('Access denied — you can only view applicants for your job postings.');
          setLoading(false);
          return;
        }

        const jobIds = jobs.map(job => job.id);

        // Check if applicant has applied to any of these jobs
        const { data: applications, error: authError } = await supabase
          .from('applications')
          .select('id')
          .eq('job_seeker_id', applicantId)
          .in('job_id', jobIds)
          .limit(1);

        if (authError) {
          console.error('Security check error:', authError);
          setError('Access denied — you can only view applicants for your job postings.');
          setLoading(false);
          return;
        }

        if (!applications || applications.length === 0) {
          setError('Access denied — you can only view applicants for your job postings.');
          setLoading(false);
          return;
        }

        setAuthorized(true);

        // Fetch job seeker profile
        const { data: jobSeeker, error: seekerError } = await supabase
          .from('job_seekers')
          .select('*')
          .eq('id', applicantId)
          .single();

        if (seekerError) {
          console.error('Error fetching job seeker:', seekerError);
          setError('Failed to load applicant profile.');
          setLoading(false);
          return;
        }

        if (!jobSeeker) {
          setError('Applicant profile not found.');
          setLoading(false);
          return;
        }

        // Fetch email from profiles table
        let email: string | null = null;
        if (jobSeeker.user_id) {
          const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('email')
            .eq('id', jobSeeker.user_id)
            .single();

          if (!profileError && profile) {
            email = profile.email;
          }
        }

        // Combine data
        const profileData: ApplicantProfile = {
          id: jobSeeker.id,
          full_name: jobSeeker.full_name || 'Not provided',
          phone: jobSeeker.phone || null,
          current_location: jobSeeker.current_location || null,
          date_of_birth: jobSeeker.date_of_birth || null,
          current_title: jobSeeker.current_title || null,
          years_of_experience: jobSeeker.years_of_experience || null,
          industry: jobSeeker.industry || null,
          skills: jobSeeker.skills || null,
          education: jobSeeker.education || null,
          resume_url: jobSeeker.resume_url || null,
          photo_url: jobSeeker.photo_url || null,
          email: email
        };

        setProfile(profileData);
        setLoading(false);
      } catch (err: any) {
        console.error('Error loading profile:', err);
        setError(err.message || 'Failed to load applicant profile.');
        setLoading(false);
      }
    };

    loadProfile();
  }, [applicantId, navigate]);

  const handleDownloadResume = async () => {
    if (!profile || !profile.id) {
      alert('No resume available for this applicant.');
      return;
    }

    setDownloadingResume(true);
    try {
      const resumeUrl = await downloadResume(profile.id);
      
      if (!resumeUrl) {
        alert(`${profile.full_name} has not uploaded a resume yet.`);
        setDownloadingResume(false);
        return;
      }

      // Open the resume in a new tab
      const newWindow = window.open(resumeUrl, '_blank', 'noopener,noreferrer');
      
      if (!newWindow) {
        // Popup blocked - try to download instead
        const link = document.createElement('a');
        link.href = resumeUrl;
        link.target = '_blank';
        link.download = `${profile.full_name.replace(/\s+/g, '_')}_resume.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error: any) {
      console.error('Error downloading resume:', error);
      
      // Provide more specific error messages
      if (error?.message && error.message.includes('Unable to generate download link')) {
        alert(`Unable to access ${profile.full_name}'s resume. The file may not exist or there may be a permission issue.`);
      } else if (error?.message) {
        alert(`Error: ${error.message}`);
      } else {
        alert('Failed to download resume. Please try again later.');
      }
    } finally {
      setDownloadingResume(false);
    }
  };

  const handleBack = () => {
    navigate('/employer/dashboard?tab=applicants');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12">
            <div className="text-4xl mb-4">⏳</div>
            <p className="text-gray-600">Loading applicant profile...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={handleBack}
            className="mb-6 text-primary-600 hover:text-primary-700 font-semibold flex items-center gap-2"
          >
            ← Back to Applicants Dashboard
          </button>
          <div className="bg-white rounded-xl shadow-md p-8 text-center">
            <div className="text-5xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Error</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={handleBack}
              className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition"
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <button
          onClick={handleBack}
          className="mb-6 text-primary-600 hover:text-primary-700 font-semibold flex items-center gap-2"
        >
          ← Back to Applicants Dashboard
        </button>

        {/* Profile Header */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex items-start gap-6">
            <div className="text-6xl">
              {profile.photo_url ? (
                <img 
                  src={profile.photo_url} 
                  alt={profile.full_name}
                  className="w-24 h-24 rounded-full object-cover"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-primary-100 flex items-center justify-center text-3xl">
                  {profile.full_name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{profile.full_name}</h1>
              {profile.current_title && (
                <p className="text-lg text-gray-600 mb-4">{profile.current_title}</p>
              )}
              <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                {profile.current_location && (
                  <span className="flex items-center gap-1">
                    📍 {profile.current_location}
                  </span>
                )}
                {profile.years_of_experience && (
                  <span className="flex items-center gap-1">
                    💼 {profile.years_of_experience} years
                  </span>
                )}
                {profile.industry && (
                  <span className="flex items-center gap-1">
                    🏢 {profile.industry}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Contact Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-gray-600">Email</label>
              <p className="text-gray-900 font-medium">{profile.email || 'Not provided'}</p>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600">Phone</label>
              <p className="text-gray-900 font-medium">{profile.phone || 'Not provided'}</p>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600">Location</label>
              <p className="text-gray-900 font-medium">{profile.current_location || 'Not provided'}</p>
            </div>
            {profile.date_of_birth && (
              <div>
                <label className="text-sm font-semibold text-gray-600">Date of Birth</label>
                <p className="text-gray-900 font-medium">
                  {new Date(profile.date_of_birth).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Professional Information */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Professional Information</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-gray-600">Current Title</label>
              <p className="text-gray-900">{profile.current_title || 'Not provided'}</p>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600">Years of Experience</label>
              <p className="text-gray-900">{profile.years_of_experience || 'Not provided'}</p>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600">Industry</label>
              <p className="text-gray-900">{profile.industry || 'Not provided'}</p>
            </div>
          </div>
        </div>

        {/* Skills */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Skills</h2>
          {profile.skills && profile.skills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill, index) => (
                <span
                  key={index}
                  className="bg-primary-100 text-primary-700 px-4 py-2 rounded-full text-sm font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-gray-600">Not provided</p>
          )}
        </div>

        {/* Education */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Education</h2>
          <p className="text-gray-900 whitespace-pre-wrap">{profile.education || 'Not provided'}</p>
        </div>

        {/* Resume */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Resume</h2>
          {profile.resume_url ? (
            <div>
              <button
                onClick={handleDownloadResume}
                disabled={downloadingResume}
                className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {downloadingResume ? (
                  <>⏳ Downloading...</>
                ) : (
                  <>📄 Download Resume</>
                )}
              </button>
            </div>
          ) : (
            <p className="text-gray-600">No resume uploaded</p>
          )}
        </div>
      </div>
    </div>
  );
}

