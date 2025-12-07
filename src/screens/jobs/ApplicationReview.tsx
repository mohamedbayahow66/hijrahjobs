/**
 * APPLICATION REVIEW SCREEN - Mobile-First Design
 * Pre-application review and confirmation screen
 * 
 * Features:
 * - Shows prefilled profile data
 * - Allows editing of all fields
 * - Resume upload/replace
 * - Auto-saves profile changes
 * - Confirms application submission
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  checkAuthentication, 
  getJobSeekerProfileForApplication,
  saveJobSeekerProfileForApplication,
  uploadResume,
  getCurrentUser,
  quickApply,
  getJobById
} from '../../lib/auth';
import { supabase } from '../../lib/supabase';
import { dummyJobs } from '../../data/dummyJobs';
import type { Job } from '../../data/dummyJobs';

export default function ApplicationReview() {
  const navigate = useNavigate();
  const { jobId } = useParams<{ jobId: string }>();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [realJobId, setRealJobId] = useState<string | null>(null);
  
  // Profile form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [experience, setExperience] = useState('');
  const [resumeUrl, setResumeUrl] = useState<string | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [resumeError, setResumeError] = useState<string | null>(null);

  // Load job and profile data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        // Check authentication
        const isAuthenticated = await checkAuthentication();
        if (!isAuthenticated) {
          sessionStorage.setItem('pendingApplicationJobId', jobId || '');
          navigate(`/login?redirect=/apply/${jobId}/review&action=apply`);
          return;
        }

        // Check if jobId is a valid UUID
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
        const isUUID = uuidRegex.test(jobId || '');

        if (isUUID) {
          // Fetch job from database
          try {
            const dbJob = await getJobById(jobId || '');
            setRealJobId(dbJob.id);
            
            // Convert database job to Job format for display
            const displayJob: Job = {
              id: parseInt(dbJob.id.substring(0, 8), 16) || 0, // Use a numeric ID for display
              title: dbJob.title,
              company: 'Company', // Will need to fetch employer name
              companyLogo: '🏢',
              location: dbJob.location,
              country: dbJob.country,
              jobType: dbJob.job_type,
              category: dbJob.category,
              salaryMin: dbJob.salary_min || 0,
              salaryMax: dbJob.salary_max || 0,
              currency: dbJob.currency || 'USD',
              salaryPeriod: dbJob.salary_period || 'yearly',
              visaSponsorship: dbJob.visa_sponsorship,
              remote: dbJob.remote,
              postedDate: new Date(dbJob.created_at).toLocaleDateString(),
              islamicEnvironmentRating: dbJob.islamic_environment_rating,
              prayerFacilities: dbJob.prayer_facilities,
              hijabFriendly: dbJob.hijab_friendly,
              halalFood: dbJob.halal_food,
              roleDescription: dbJob.role_description,
              responsibilities: dbJob.responsibilities,
              requirements: dbJob.requirements,
              applicationEmail: dbJob.application_email
            };
            setJob(displayJob);
          } catch (dbError: any) {
            setError(dbError.message || 'Failed to load job from database');
            setLoading(false);
            return;
          }
        } else {
          // Dummy job - try to find a real job in database to use for application
          const { data: availableJobs, error: jobsError } = await supabase
            .from('jobs')
            .select('id')
            .eq('status', 'active')
            .limit(1);
          
          if (jobsError) {
            console.error('Error fetching jobs:', jobsError);
            setError('Unable to load jobs. Please try again later.');
            setLoading(false);
            return;
          }
          
          if (availableJobs && availableJobs.length > 0) {
            // Use the first available job's UUID for application
            setRealJobId(availableJobs[0].id);
          } else {
            setError('No active jobs available. Please select a job from the job listings.');
            setLoading(false);
            return;
          }
          
          // Still show dummy job for display
          const foundJob = dummyJobs.find(j => j.id === parseInt(jobId || '0'));
          if (!foundJob) {
            setError('Job not found');
            setLoading(false);
            return;
          }
          setJob(foundJob);
        }

        // Load profile data
        try {
          const profile = await getJobSeekerProfileForApplication();
          setFullName(profile.full_name);
          setEmail(profile.email);
          setPhone(profile.phone);
          setSkills(profile.skills);
          setExperience(profile.years_of_experience);
          setResumeUrl(profile.resume_url);
        } catch (profileErr: any) {
          // Profile doesn't exist yet - that's okay, user can fill it in
          console.log('No profile found, user can create one');
        }

        setLoading(false);
      } catch (err: any) {
        console.error('Error loading data:', err);
        setError(err.message || 'Failed to load data');
        setLoading(false);
      }
    };

    loadData();
  }, [jobId, navigate]);

  // Auto-save profile on field changes (debounced)
  useEffect(() => {
    if (!loading && (fullName || phone || skills.length > 0 || experience)) {
      const timeoutId = setTimeout(async () => {
        try {
          await saveJobSeekerProfileForApplication({
            full_name: fullName || undefined,
            phone: phone || undefined,
            skills: skills.length > 0 ? skills : undefined,
            years_of_experience: experience || undefined
          });
        } catch (err) {
          // Silent fail for auto-save
          console.error('Auto-save failed:', err);
        }
      }, 1000); // 1 second debounce

      return () => clearTimeout(timeoutId);
    }
  }, [fullName, phone, skills, experience, loading]);

  const handleAddSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      setResumeError('Only PDF and DOCX files are allowed');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setResumeError('File size must be less than 5MB');
      return;
    }

    setResumeError(null);
    setUploadingResume(true);

    try {
      const user = await getCurrentUser();
      if (!user) throw new Error('User not authenticated');

      // Upload resume
      const uploadedPath = await uploadResume(file, user.id);
      
      // Update profile with new resume URL
      await saveJobSeekerProfileForApplication({
        resume_url: uploadedPath
      });

      setResumeUrl(uploadedPath);
      setResumeFile(file);
    } catch (err: any) {
      console.error('Resume upload error:', err);
      setResumeError(err.message || 'Failed to upload resume');
    } finally {
      setUploadingResume(false);
    }
  };

  const handleConfirmApplication = async () => {
    // Validate required fields
    if (!fullName.trim()) {
      setError('Please enter your full name');
      return;
    }
    if (!email.trim()) {
      setError('Please enter your email');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      // Explicitly save profile with latest data including resume_url BEFORE creating application
      // This ensures the resume is available when employer views the application
      console.log('Saving job seeker profile with resume_url:', resumeUrl || 'none');
      await saveJobSeekerProfileForApplication({
        full_name: fullName.trim(),
        phone: phone.trim() || undefined,
        skills: skills.length > 0 ? skills : undefined,
        years_of_experience: experience.trim() || undefined,
        resume_url: resumeUrl || undefined
      });
      console.log('Profile saved successfully, resume_url should now be in job_seekers table');

      // Validate we have a real job ID
      if (!realJobId) {
        throw new Error('No valid job ID available. Please select a job from the job listings.');
      }

      // Submit application using the real job UUID
      // The resume_url is already saved in job_seekers, so it will be available via the join
      console.log('Creating application for job:', realJobId);
      const application = await quickApply(realJobId);
      console.log('Application created successfully:', application.id);
      
      // Navigate to confirmation screen
      navigate(`/application-confirmation/${application.id}`);
    } catch (err: any) {
      console.error('Application error:', err);
      if (err.message?.includes('already applied')) {
        setError('You have already applied to this job');
      } else {
        setError(err.message || 'Failed to submit application. Please try again.');
      }
      setSubmitting(false);
    }
  };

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

  if (!job) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Job Not Found</h1>
          <button
            onClick={() => navigate('/jobs')}
            className="text-primary-600 hover:text-primary-700 font-semibold"
          >
            ← Back to Jobs
          </button>
        </div>
      </div>
    );
  }

  // Get resume filename from URL
  const getResumeFilename = () => {
    if (resumeFile) return resumeFile.name;
    if (resumeUrl) {
      const parts = resumeUrl.split('/');
      return parts[parts.length - 1] || 'resume.pdf';
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        
        {/* Back Button */}
        <div className="mb-6">
          <button
            onClick={() => navigate(`/jobs/${jobId}`)}
            className="text-primary-600 hover:text-primary-700 font-semibold"
          >
            ← Back to Job
          </button>
        </div>

        {/* Job Summary Card */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Review Your Application</h2>
          <div className="flex items-start gap-4">
            <div className="text-5xl">{job.companyLogo}</div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900 mb-1">{job.title}</h3>
              <p className="text-gray-700 font-semibold mb-2">{job.company}</p>
              <p className="text-sm text-gray-600">
                📍 {job.location}, {job.country} • 💼 {job.jobType}
              </p>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Application Form */}
        <div className="bg-white rounded-xl shadow-md p-6 sm:p-8 mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Application Details</h3>
          
          <form 
            onSubmit={(e) => e.preventDefault()} 
            className="space-y-6"
          >
            {/* Full Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Full Name *
              </label>
              <input
                type="text"
                name="fullName"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Enter your full name"
                required
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email Address *
              </label>
              <input
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="your.email@example.com"
                required
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="+1 234 567 8900"
              />
            </div>

            {/* Skills */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Skills
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  name="skillInput"
                  autoComplete="off"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill();
                    }
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Add a skill and press Enter"
                />
                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-primary-700 transition"
                >
                  Add
                </button>
              </div>
              {skills.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-2"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        className="hover:text-primary-900"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Experience */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Years of Experience
              </label>
              <input
                type="text"
                name="experience"
                autoComplete="off"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="e.g., 5 years"
              />
            </div>

            {/* Resume */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Resume
              </label>
              {getResumeFilename() ? (
                <div className="border-2 border-primary-500 rounded-lg p-4 bg-primary-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-3xl">📄</div>
                      <div>
                        <p className="font-semibold text-gray-900">{getResumeFilename()}</p>
                        <p className="text-sm text-gray-600">
                          {resumeFile ? `${(resumeFile.size / 1024 / 1024).toFixed(2)} MB` : 'Uploaded'}
                        </p>
                      </div>
                    </div>
                    <label className="bg-primary-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-primary-700 transition cursor-pointer">
                      {uploadingResume ? 'Uploading...' : 'Replace'}
                      <input
                        type="file"
                        accept=".pdf,.docx"
                        onChange={handleResumeUpload}
                        className="hidden"
                        disabled={uploadingResume}
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                  <div className="text-4xl mb-2">📄</div>
                  <p className="text-gray-600 mb-4">No resume uploaded</p>
                  <label className="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition cursor-pointer">
                    {uploadingResume ? 'Uploading...' : 'Upload Resume'}
                    <input
                      type="file"
                      accept=".pdf,.docx"
                      onChange={handleResumeUpload}
                      className="hidden"
                      disabled={uploadingResume}
                    />
                  </label>
                  <p className="text-xs text-gray-500 mt-3">
                    PDF or DOCX, max 5MB
                  </p>
                </div>
              )}
              {resumeError && (
                <p className="text-red-600 text-sm mt-2">{resumeError}</p>
              )}
            </div>
          </form>
        </div>

        {/* Confirm Button */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <button
            onClick={handleConfirmApplication}
            disabled={submitting || !fullName.trim() || !email.trim()}
            className={`w-full py-4 rounded-lg font-semibold text-lg transition shadow-md ${
              submitting || !fullName.trim() || !email.trim()
                ? 'bg-gray-400 text-white cursor-not-allowed'
                : 'bg-primary-600 text-white hover:bg-primary-700'
            }`}
          >
            {submitting ? 'Submitting Application...' : 'Confirm Application'}
          </button>
          <p className="text-sm text-gray-600 text-center mt-4">
            By confirming, you agree to submit your application for this position.
          </p>
        </div>

      </div>
    </div>
  );
}

