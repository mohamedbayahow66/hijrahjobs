/**
 * EMPLOYER PROFILE SETUP - Mobile-First Design
 * Connected to Supabase
 * 
 * Multi-step company profile completion:
 * 1. Company Details
 * 2. Company Description & Benefits
 * 3. Logo Upload
 * 4. Contact Person Info
 * 
 * Shows progress bar based on completed sections
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, getCurrentEmployer, updateEmployerProfile, uploadCompanyLogo } from '../../lib/auth';
import CompanyDetails from './steps/CompanyDetails';
import CompanyDescription from './steps/CompanyDescription';
import LogoUpload from './steps/LogoUpload';
import ContactInfo from './steps/ContactInfo';

export default function EmployerProfileSetup() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [companyData, setCompanyData] = useState({
    // Company Details
    companyName: '',
    industry: '',
    companySize: '',
    website: '',
    location: '',
    foundedYear: '',
    
    // Description & Benefits
    description: '',
    benefits: [] as string[],
    
    // Islamic workplace features
    prayerFacilities: false,
    hijabFriendly: false,
    halalFood: false,
    islamicEnvironmentRating: 3,
    
    // Logo
    logoFile: null as File | null,
    
    // Contact Person
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    contactPosition: ''
  });

  const totalSteps = 4;
  const progress = (currentStep / totalSteps) * 100;

  // Load existing employer data on mount
  useEffect(() => {
    const loadEmployerData = async () => {
      try {
        setLoading(true);
        const user = await getCurrentUser();
        if (!user) {
          navigate('/login');
          return;
        }

        const employer = await getCurrentEmployer();
        if (employer) {
          // Map database fields to form fields
          setCompanyData({
            companyName: employer.company_name || '',
            industry: employer.industry || '',
            companySize: employer.company_size || '',
            website: employer.website || '',
            location: employer.location || '',
            foundedYear: employer.founded_year || '',
            description: employer.description || '',
            benefits: employer.benefits || [],
            prayerFacilities: employer.prayer_facilities || false,
            hijabFriendly: employer.hijab_friendly || false,
            halalFood: employer.halal_food || false,
            islamicEnvironmentRating: employer.islamic_environment_rating || 3,
            logoFile: null, // Don't load file, just URL
            contactName: employer.contact_name || '',
            contactEmail: employer.contact_email || '',
            contactPhone: employer.contact_phone || '',
            contactPosition: employer.contact_position || ''
          });
        }
      } catch (err: any) {
        console.error('Error loading employer data:', err);
        // Don't show error if record doesn't exist (new setup)
        if (err.message?.includes('not authenticated')) {
          navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };

    loadEmployerData();
  }, [navigate]);

  const handleNext = async () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      // Final submission - save to Supabase
      await handleSaveProfile();
    }
  };

  const handleSaveProfile = async () => {
    setError(null);
    setSaving(true);

    try {
      const user = await getCurrentUser();
      if (!user) {
        setError('Please log in to continue');
        navigate('/login');
        return;
      }

      // Upload logo first if exists
      let logoUrl = '';
      let logoErrorOccurred = false;
      if (companyData.logoFile) {
        try {
          logoUrl = await uploadCompanyLogo(companyData.logoFile, user.id);
        } catch (logoError: any) {
          console.error('Logo upload error:', logoError);
          logoErrorOccurred = true;
          // Continue without logo - don't block profile save
        }
      }

      // Map form data to database schema
      const profileData: any = {
        company_name: companyData.companyName,
        industry: companyData.industry,
        company_size: companyData.companySize,
        location: companyData.location,
        website: companyData.website,
        founded_year: companyData.foundedYear || null,
        description: companyData.description || null,
        benefits: companyData.benefits.length > 0 ? companyData.benefits : null,
        prayer_facilities: companyData.prayerFacilities,
        hijab_friendly: companyData.hijabFriendly,
        halal_food: companyData.halalFood,
        islamic_environment_rating: companyData.islamicEnvironmentRating,
        contact_name: companyData.contactName,
        contact_email: companyData.contactEmail,
        contact_phone: companyData.contactPhone,
        contact_position: companyData.contactPosition
      };

      // Add logo URL if uploaded
      if (logoUrl) {
        profileData.logo_url = logoUrl;
      }

      // Update employer profile
      await updateEmployerProfile(profileData);

      // Success - show message if logo failed, then navigate
      if (logoErrorOccurred) {
        // Show brief message but don't block navigation
        console.warn('Profile saved successfully, but logo upload failed');
      }

      // Success - navigate to dashboard
      navigate('/employer/dashboard');
    } catch (err: any) {
      console.error('Error saving profile:', err);
      if (err.message?.includes('not authenticated')) {
        setError('Please log in to continue');
        navigate('/login');
      } else if (err.message?.includes('network') || err.message?.includes('fetch')) {
        setError('Network error. Please check your connection and try again.');
      } else {
        setError(err.message || 'Failed to save profile. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const updateCompanyData = (data: Partial<typeof companyData>) => {
    setCompanyData(prev => ({ ...prev, ...data }));
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-2xl font-bold text-gray-900">
              Complete Company Profile
            </h2>
            <span className="text-sm font-semibold text-gold-600">
              Step {currentStep} of {totalSteps}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-gold-500 h-3 rounded-full transition-all duration-300"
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
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="mb-6 text-center py-8">
              <div className="text-4xl mb-2">⏳</div>
              <p className="text-gray-600">Loading profile data...</p>
            </div>
          )}

          {/* Step 1: Company Details */}
          {currentStep === 1 && !loading && (
            <CompanyDetails 
              data={companyData} 
              updateData={updateCompanyData} 
            />
          )}

          {/* Step 2: Description & Benefits */}
          {currentStep === 2 && !loading && (
            <CompanyDescription 
              data={companyData} 
              updateData={updateCompanyData} 
            />
          )}

          {/* Step 3: Logo Upload */}
          {currentStep === 3 && !loading && (
            <LogoUpload 
              data={companyData} 
              updateData={updateCompanyData} 
            />
          )}

          {/* Step 4: Contact Info */}
          {currentStep === 4 && !loading && (
            <ContactInfo 
              data={companyData} 
              updateData={updateCompanyData} 
            />
          )}

          {/* Navigation Buttons */}
          <div className="flex gap-4 mt-8 pt-6 border-t border-gray-200">
            {currentStep > 1 && (
              <button
                onClick={handleBack}
                disabled={saving || loading}
                className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                ← Back
              </button>
            )}
            <button
              onClick={handleNext}
              disabled={saving || loading}
              className={`flex-1 bg-gold-500 text-white py-3 rounded-lg font-semibold transition ${
                saving || loading
                  ? 'opacity-50 cursor-not-allowed'
                  : 'hover:bg-gold-600'
              }`}
            >
              {saving 
                ? 'Saving Profile...' 
                : currentStep === totalSteps 
                  ? 'Complete Profile' 
                  : 'Next →'
              }
            </button>
          </div>
        </div>

        {/* Skip for Now */}
        <div className="text-center mt-6">
          <a 
            href="/employer/dashboard" 
            className="text-gray-600 hover:text-gray-900 text-sm"
          >
            Skip for now (you can complete later)
          </a>
        </div>

      </div>
    </div>
  );
}

