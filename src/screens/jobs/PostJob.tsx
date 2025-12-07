/**
 * POST JOB SCREEN - Mobile-First Design
 * Connected to Supabase
 * 
 * One of the MOST IMPORTANT screens in HijrahJobs
 * 
 * Sections:
 * 1. Basic Info (title, type, location, visa sponsorship)
 * 2. Job Description (role, responsibilities, requirements)
 * 3. Compensation (salary range, currency)
 * 4. Hijrah-Friendly Workplace (Islamic environment, prayer, hijab, halal)
 * 5. Application Instructions
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, postJob } from '../../lib/auth';

export default function PostJob() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [jobData, setJobData] = useState({
    // Basic Info
    title: '',
    jobType: 'full-time',
    location: '',
    country: '',
    remote: false,
    visaSponsorship: true,
    category: '',
    
    // Job Description
    roleDescription: '',
    responsibilities: '',
    requirements: '',
    
    // Compensation
    salaryMin: '',
    salaryMax: '',
    currency: 'USD',
    salaryPeriod: 'yearly',
    hidePublish: false,
    
    // Hijrah-Friendly Features
    islamicEnvironmentRating: 3,
    prayerFacilities: false,
    hijabFriendly: false,
    halalFood: false,
    
    // Application
    applicationEmail: '',
    applicationUrl: '',
    applicationInstructions: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      setJobData(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
    } else if (type === 'range') {
      // Handle range input (islamicEnvironmentRating)
      setJobData(prev => ({ ...prev, [name]: parseInt(value) }));
    } else {
      setJobData(prev => ({ ...prev, [name]: value }));
    }
    // Clear error when user starts typing
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Validate required fields
      if (!jobData.title || !jobData.category || !jobData.location || !jobData.country) {
        setError('Please fill in all required fields');
        setLoading(false);
        return;
      }

      // Check if user is authenticated
      const user = await getCurrentUser();
      if (!user) {
        setError('Please log in to continue');
        navigate('/login');
        return;
      }

      // Post job to Supabase
      await postJob(jobData);

      // Success - navigate to dashboard
      navigate('/employer/dashboard');
    } catch (err: any) {
      console.error('Error posting job:', err);
      
      // Handle specific error types
      if (err.message?.includes('not authenticated')) {
        setError('Please log in to continue');
        navigate('/login');
      } else if (err.message?.includes('complete your employer profile')) {
        setError('Please complete your employer profile before posting jobs');
      } else if (err.message?.includes('network') || err.message?.includes('fetch')) {
        setError('Network error. Please check your connection and try again.');
      } else {
        setError(err.message || 'Failed to post job. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Post a New Job
          </h1>
          <p className="text-gray-600">
            Attract talented Muslim professionals to your company
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}
          
          {/* SECTION 1: BASIC INFO */}
          <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b-2 border-gold-500">
              1. Basic Information
            </h2>

            <div className="space-y-5">
              {/* Job Title */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Job Title *
                </label>
                <input
                  type="text"
                  name="title"
                  required
                  value={jobData.title}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                  placeholder="e.g., Senior Software Engineer"
                  disabled={loading}
                />
              </div>

              {/* Job Type */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Job Type *
                </label>
                <select
                  name="jobType"
                  required
                  value={jobData.jobType}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                  disabled={loading}
                >
                  <option value="full-time">Full-time</option>
                  <option value="part-time">Part-time</option>
                  <option value="contract">Contract</option>
                  <option value="temporary">Temporary</option>
                  <option value="internship">Internship</option>
                </select>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Category *
                </label>
                <select
                  name="category"
                  required
                  value={jobData.category}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                  disabled={loading}
                >
                  <option value="">Select category</option>
                  <option value="technology">Technology & IT</option>
                  <option value="healthcare">Healthcare & Medical</option>
                  <option value="education">Education & Training</option>
                  <option value="finance">Finance & Banking</option>
                  <option value="engineering">Engineering</option>
                  <option value="marketing">Marketing & Sales</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  City/Location *
                </label>
                <input
                  type="text"
                  name="location"
                  required
                  value={jobData.location}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                  placeholder="e.g., Dubai"
                  disabled={loading}
                />
              </div>

              {/* Country */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Country *
                </label>
                <select
                  name="country"
                  required
                  value={jobData.country}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                  disabled={loading}
                >
                  <option value="">Select country</option>
                  <option value="UAE">🇦🇪 United Arab Emirates</option>
                  <option value="Saudi Arabia">🇸🇦 Saudi Arabia</option>
                  <option value="Malaysia">🇲🇾 Malaysia</option>
                  <option value="Qatar">🇶🇦 Qatar</option>
                  <option value="Turkey">🇹🇷 Turkey</option>
                  <option value="Indonesia">🇮🇩 Indonesia</option>
                  <option value="Egypt">🇪🇬 Egypt</option>
                  <option value="Morocco">🇲🇦 Morocco</option>
                  <option value="Pakistan">🇵🇰 Pakistan</option>
                  <option value="Bangladesh">🇧🇩 Bangladesh</option>
                </select>
              </div>

              {/* Remote Option */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="remote"
                  name="remote"
                  checked={jobData.remote}
                  onChange={handleChange}
                  className="h-5 w-5 text-gold-600 focus:ring-gold-500 border-gray-300 rounded"
                  disabled={loading}
                />
                <label htmlFor="remote" className="ml-3 text-gray-900 font-medium">
                  Remote work allowed
                </label>
              </div>

              {/* Visa Sponsorship */}
              <div className="bg-primary-50 p-4 rounded-lg">
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    name="visaSponsorship"
                    checked={jobData.visaSponsorship}
                    onChange={handleChange}
                    className="h-5 w-5 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    disabled={loading}
                  />
                  <span className="ml-3 text-gray-900 font-semibold">
                    ✈️ Visa sponsorship available (Highly recommended for HijrahJobs)
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* SECTION 2: JOB DESCRIPTION */}
          <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b-2 border-gold-500">
              2. Job Description
            </h2>

            <div className="space-y-5">
              {/* Role Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Role Description *
                </label>
                <textarea
                  name="roleDescription"
                  required
                  value={jobData.roleDescription}
                  onChange={handleChange}
                  rows={5}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent resize-none"
                  placeholder="Provide a detailed description of the role, the team, and what the candidate will be doing..."
                  disabled={loading}
                />
              </div>

              {/* Responsibilities */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Key Responsibilities *
                </label>
                <textarea
                  name="responsibilities"
                  required
                  value={jobData.responsibilities}
                  onChange={handleChange}
                  rows={6}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent resize-none"
                  placeholder="List the main responsibilities (one per line):&#10;• Develop and maintain web applications&#10;• Collaborate with cross-functional teams&#10;• Write clean, maintainable code"
                  disabled={loading}
                />
              </div>

              {/* Requirements */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Requirements & Qualifications *
                </label>
                <textarea
                  name="requirements"
                  required
                  value={jobData.requirements}
                  onChange={handleChange}
                  rows={6}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent resize-none"
                  placeholder="List required skills and qualifications (one per line):&#10;• Bachelor's degree in Computer Science or related field&#10;• 5+ years of experience in software development&#10;• Strong knowledge of React and TypeScript"
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* SECTION 3: COMPENSATION */}
          <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b-2 border-gold-500">
              3. Compensation
            </h2>

            <div className="space-y-5">
              {/* Salary Range */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Minimum Salary *
                  </label>
                  <input
                    type="number"
                    name="salaryMin"
                    required
                    value={jobData.salaryMin}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                    placeholder="50000"
                    disabled={loading}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Maximum Salary *
                  </label>
                  <input
                    type="number"
                    name="salaryMax"
                    required
                    value={jobData.salaryMax}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                    placeholder="80000"
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Currency & Period */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Currency *
                  </label>
                  <select
                    name="currency"
                    required
                    value={jobData.currency}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                    disabled={loading}
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="AED">AED (د.إ)</option>
                    <option value="SAR">SAR (﷼)</option>
                    <option value="MYR">MYR (RM)</option>
                    <option value="QAR">QAR (ر.ق)</option>
                    <option value="TRY">TRY (₺)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Period *
                  </label>
                  <select
                    name="salaryPeriod"
                    required
                    value={jobData.salaryPeriod}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                    disabled={loading}
                  >
                    <option value="yearly">Per year</option>
                    <option value="monthly">Per month</option>
                    <option value="hourly">Per hour</option>
                  </select>
                </div>
              </div>

              {/* Hide Salary */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="hideSalary"
                  name="hideSalary"
                  checked={jobData.hidePublish}
                  onChange={handleChange}
                  className="h-5 w-5 text-gold-600 focus:ring-gold-500 border-gray-300 rounded"
                  disabled={loading}
                />
                <label htmlFor="hideSalary" className="ml-3 text-gray-700 text-sm">
                  Don't show salary publicly (candidates will see "Salary: Competitive")
                </label>
              </div>
            </div>
          </div>

          {/* SECTION 4: HIJRAH-FRIENDLY WORKPLACE */}
          <div className="bg-white rounded-xl shadow-md p-6 sm:p-8 border-2 border-primary-300">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              4. 🕌 Hijrah-Friendly Workplace Features
            </h2>
            <p className="text-gray-600 mb-6">
              Help candidates understand your Islamic workplace environment
            </p>

            <div className="space-y-6">
              {/* Islamic Environment Rating */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Islamic Environment Rating * (1-5)
                </label>
                <input
                  type="range"
                  name="islamicEnvironmentRating"
                  min="1"
                  max="5"
                  value={jobData.islamicEnvironmentRating}
                  onChange={handleChange}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
                  disabled={loading}
                />
                <div className="flex justify-between text-sm mt-2">
                  <span className="text-gray-600">Minimal</span>
                  <span className="font-bold text-primary-600 text-xl">
                    {jobData.islamicEnvironmentRating}/5
                  </span>
                  <span className="text-gray-600">Very Strong</span>
                </div>
              </div>

              {/* Islamic Features Checkboxes */}
              <div className="space-y-3">
                <label className="flex items-center cursor-pointer bg-primary-50 p-4 rounded-lg">
                  <input
                    type="checkbox"
                    name="prayerFacilities"
                    checked={jobData.prayerFacilities}
                    onChange={handleChange}
                    className="h-5 w-5 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    disabled={loading}
                  />
                  <span className="ml-3 text-gray-900 font-medium">
                    🕌 Prayer facilities available (dedicated prayer room)
                  </span>
                </label>

                <label className="flex items-center cursor-pointer bg-primary-50 p-4 rounded-lg">
                  <input
                    type="checkbox"
                    name="hijabFriendly"
                    checked={jobData.hijabFriendly}
                    onChange={handleChange}
                    className="h-5 w-5 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    disabled={loading}
                  />
                  <span className="ml-3 text-gray-900 font-medium">
                    🧕 Hijab-friendly workplace (no restrictions on Islamic dress)
                  </span>
                </label>

                <label className="flex items-center cursor-pointer bg-primary-50 p-4 rounded-lg">
                  <input
                    type="checkbox"
                    name="halalFood"
                    checked={jobData.halalFood}
                    onChange={handleChange}
                    className="h-5 w-5 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    disabled={loading}
                  />
                  <span className="ml-3 text-gray-900 font-medium">
                    🍽️ Halal food options available (cafeteria or nearby)
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* SECTION 5: APPLICATION INSTRUCTIONS */}
          <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b-2 border-gold-500">
              5. Application Instructions
            </h2>

            <div className="space-y-5">
              {/* Application Email */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Application Email *
                </label>
                <input
                  type="email"
                  name="applicationEmail"
                  required
                  value={jobData.applicationEmail}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                  placeholder="careers@yourcompany.com"
                  disabled={loading}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Applications will be sent to this email
                </p>
              </div>

              {/* Application URL (Optional) */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Application URL (Optional)
                </label>
                <input
                  type="url"
                  name="applicationUrl"
                  value={jobData.applicationUrl}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                  placeholder="https://yourcompany.com/careers/apply"
                  disabled={loading}
                />
                <p className="text-xs text-gray-500 mt-1">
                  External application page (if applicable)
                </p>
              </div>

              {/* Additional Instructions */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Additional Instructions (Optional)
                </label>
                <textarea
                  name="applicationInstructions"
                  value={jobData.applicationInstructions}
                  onChange={handleChange}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent resize-none"
                  placeholder="Any special instructions for candidates applying (e.g., documents to include, deadlines, etc.)"
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              type="button"
              onClick={() => window.history.back()}
              disabled={loading}
              className="flex-1 bg-gray-200 text-gray-700 py-4 rounded-lg font-semibold hover:bg-gray-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`flex-1 bg-gold-500 text-white py-4 rounded-lg font-semibold transition shadow-md ${
                loading
                  ? 'opacity-50 cursor-not-allowed'
                  : 'hover:bg-gold-600'
              }`}
            >
              {loading ? 'Posting Job...' : 'Post Job'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}

