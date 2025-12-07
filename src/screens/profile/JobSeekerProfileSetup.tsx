/**
 * JOB SEEKER PROFILE SETUP - Mobile-First Design
 * UI ONLY - No backend integration yet (Phase 10)
 * 
 * Multi-step profile completion:
 * 1. Personal Info
 * 2. Professional Info
 * 3. Hijrah-Specific Info
 * 4. Resume Upload
 * 5. Profile Photo Upload
 * 
 * Shows progress bar based on completed sections
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, getCurrentJobSeeker, updateJobSeekerProfile, uploadResume } from '../../lib/auth';
import PersonalInfo from './steps/PersonalInfo';
import ProfessionalInfo from './steps/ProfessionalInfo';
import HijrahInfo from './steps/HijrahInfo';
import ResumeUpload from './steps/ResumeUpload';
import PhotoUpload from './steps/PhotoUpload';

export default function JobSeekerProfileSetup() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profileData, setProfileData] = useState({
    // Personal Info
    fullName: '',
    email: '',
    phone: '',
    currentLocation: '',
    dateOfBirth: '',
    
    // Professional Info
    currentTitle: '',
    yearsOfExperience: '',
    industry: '',
    skills: [] as string[],
    education: '',
    
    // Hijrah-Specific Info
    willingToRelocate: true,
    preferredCountries: [] as string[],
    visaRequired: true,
    familySize: '',
    islamicEnvironmentPriority: 5,
    
    // Files
    resumeFile: null as File | null,
    photoFile: null as File | null
  });

  const totalSteps = 5;
  const progress = (currentStep / totalSteps) * 100;

  // Load existing profile on mount
  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        const user = await getCurrentUser();
        if (!user) {
          // Not logged in, redirect to login
          navigate('/login');
          return;
        }

        const jobSeeker = await getCurrentJobSeeker();
        if (jobSeeker) {
          // Map database fields to form state (snake_case to camelCase)
          setProfileData({
            fullName: jobSeeker.full_name || '',
            email: '', // Email comes from auth, not job_seekers table
            phone: jobSeeker.phone || '',
            currentLocation: jobSeeker.current_location || '',
            dateOfBirth: jobSeeker.date_of_birth || '',
            currentTitle: jobSeeker.current_title || '',
            yearsOfExperience: jobSeeker.years_of_experience || '',
            industry: jobSeeker.industry || '',
            skills: jobSeeker.skills || [],
            education: jobSeeker.education || '',
            willingToRelocate: jobSeeker.willing_to_relocate ?? true,
            preferredCountries: jobSeeker.preferred_countries || [],
            visaRequired: jobSeeker.visa_required ?? true,
            familySize: jobSeeker.family_size || '',
            islamicEnvironmentPriority: jobSeeker.islamic_environment_priority || 5,
            resumeFile: null, // File object not stored, only URL
            photoFile: null // File object not stored, only URL
          });
        }
      } catch (error) {
        console.error('Error loading profile:', error);
        // Profile might not exist yet, that's okay
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [navigate]);

  const handleNext = async () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
      return;
    }

    // Final submission - save to Supabase
    setSaving(true);
    setError(null);

    try {
      const user = await getCurrentUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      // Upload resume if provided
      let resumeUrl: string | undefined;
      if (profileData.resumeFile) {
        try {
          const uploadedPath = await uploadResume(profileData.resumeFile, user.id);
          resumeUrl = uploadedPath;
        } catch (uploadError: any) {
          throw new Error(`Resume upload failed: ${uploadError.message}`);
        }
      }

      // Calculate profile completeness
      let completeness = 20; // Base signup = 20%
      if (profileData.fullName) completeness += 10;
      if (profileData.phone) completeness += 5;
      if (profileData.currentLocation) completeness += 5;
      if (profileData.currentTitle) completeness += 10;
      if (profileData.yearsOfExperience) completeness += 5;
      if (profileData.industry) completeness += 5;
      if (profileData.skills && profileData.skills.length > 0) completeness += 10;
      if (profileData.education) completeness += 5;
      if (profileData.preferredCountries && profileData.preferredCountries.length > 0) completeness += 5;
      if (resumeUrl) completeness += 20;
      completeness = Math.min(completeness, 100);

      // Map form state to database field names (camelCase to snake_case)
      const updateData: any = {
        full_name: profileData.fullName,
        phone: profileData.phone || null,
        current_location: profileData.currentLocation || null,
        date_of_birth: profileData.dateOfBirth || null,
        current_title: profileData.currentTitle || null,
        years_of_experience: profileData.yearsOfExperience || null,
        industry: profileData.industry || null,
        skills: profileData.skills.length > 0 ? profileData.skills : null,
        education: profileData.education || null,
        willing_to_relocate: profileData.willingToRelocate,
        preferred_countries: profileData.preferredCountries.length > 0 ? profileData.preferredCountries : null,
        visa_required: profileData.visaRequired,
        family_size: profileData.familySize || null,
        islamic_environment_priority: profileData.islamicEnvironmentPriority,
        profile_completeness: completeness
      };

      // Add resume URL if uploaded
      if (resumeUrl) {
        updateData.resume_url = resumeUrl;
      }

      // Save to database
      await updateJobSeekerProfile(updateData);

      // Success - redirect to dashboard
      navigate('/dashboard');
    } catch (err: any) {
      console.error('Error saving profile:', err);
      setError(err.message || 'Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const updateProfileData = (data: Partial<typeof profileData>) => {
    setProfileData(prev => ({ ...prev, ...data }));
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-2xl font-bold text-gray-900">
              Complete Your Profile
            </h2>
            <span className="text-sm font-semibold text-primary-600">
              Step {currentStep} of {totalSteps}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-primary-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-sm text-gray-600 mt-2">
            {Math.round(progress)}% complete
          </p>
        </div>

        {/* Step Content */}
        <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8">
          
          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">⏳</div>
              <p className="text-gray-600">Loading profile...</p>
            </div>
          ) : (
            <>
              {/* Step 1: Personal Info */}
          {currentStep === 1 && (
            <PersonalInfo 
              data={profileData} 
              updateData={updateProfileData} 
            />
          )}

          {/* Step 2: Professional Info */}
          {currentStep === 2 && (
            <ProfessionalInfo 
              data={profileData} 
              updateData={updateProfileData} 
            />
          )}

          {/* Step 3: Hijrah-Specific Info */}
          {currentStep === 3 && (
            <HijrahInfo 
              data={profileData} 
              updateData={updateProfileData} 
            />
          )}

          {/* Step 4: Resume Upload */}
          {currentStep === 4 && (
            <ResumeUpload 
              data={profileData} 
              updateData={updateProfileData} 
            />
          )}

          {/* Step 5: Photo Upload */}
          {currentStep === 5 && (
            <PhotoUpload 
              data={profileData} 
              updateData={updateProfileData} 
            />
          )}

              {/* Navigation Buttons */}
              <div className="flex gap-4 mt-8 pt-6 border-t border-gray-200">
                {currentStep > 1 && (
                  <button
                    onClick={handleBack}
                    disabled={saving}
                    className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    ← Back
                  </button>
                )}
                <button
                  onClick={handleNext}
                  disabled={saving}
                  className="flex-1 bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving 
                    ? 'Saving...' 
                    : currentStep === totalSteps 
                      ? 'Complete Profile' 
                      : 'Next →'
                  }
                </button>
              </div>
            </>
          )}
        </div>

        {/* Skip for Now */}
        <div className="text-center mt-6">
          <a 
            href="/dashboard" 
            className="text-gray-600 hover:text-gray-900 text-sm"
          >
            Skip for now (you can complete later)
          </a>
        </div>

      </div>
    </div>
  );
}

