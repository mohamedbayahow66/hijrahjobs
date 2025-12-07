/**
 * JOB DETAIL PAGE - Mobile-First Design
 * Connected to Supabase
 * 
 * Features:
 * - Full job description
 * - Employer info
 * - Apply Now button
 * - Save Job button
 * - Share Job
 * - Similar Jobs section
 */

import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { checkAuthentication } from '../../lib/auth';
import { dummyJobs } from '../../data/dummyJobs';

export default function JobDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const job = dummyJobs.find(j => j.id === parseInt(id || '1'));

  if (!job) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Job Not Found</h1>
          <a href="/jobs" className="text-primary-600 hover:text-primary-700 font-semibold">
            ← Back to Jobs
          </a>
        </div>
      </div>
    );
  }

  const handleApply = async () => {
    setLoading(true);
    
    try {
      // Check if user is authenticated
      const isAuthenticated = await checkAuthentication();
      
      if (!isAuthenticated) {
        // Save job ID to sessionStorage for after login
        sessionStorage.setItem('pendingApplicationJobId', job.id.toString());
        // Redirect to login with return path to review screen
        navigate(`/login?redirect=/apply/${job.id}/review&action=apply`);
        return;
      }
      
      // User is authenticated, navigate to review screen
      navigate(`/apply/${job.id}/review`);
    } catch (err: any) {
      console.error('Apply error:', err);
      sessionStorage.setItem('pendingApplicationJobId', job.id.toString());
      navigate(`/login?redirect=/apply/${job.id}/review&action=apply`);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    alert(`Job saved! (UI only)`);
  };

  const handleShare = () => {
    alert('Share job link copied! (UI only)');
  };

  // Similar jobs (simple filter for UI)
  const similarJobs = dummyJobs.filter(j => 
    j.id !== job.id && 
    (j.category === job.category || j.country === job.country)
  ).slice(0, 3);

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Back Button */}
        <div className="mb-6">
          <a 
            href="/jobs" 
            className="text-primary-600 hover:text-primary-700 font-semibold"
          >
            ← Back to Jobs
          </a>
        </div>

        {/* Job Header Card */}
        <div className="bg-white rounded-xl shadow-md p-6 sm:p-8 mb-6">
          <div className="flex items-start gap-4 mb-6">
            <div className="text-6xl">{job.companyLogo}</div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {job.title}
              </h1>
              <p className="text-xl text-gray-700 font-semibold mb-3">
                {job.company}
              </p>
              <div className="flex flex-wrap items-center gap-3 text-gray-600">
                <span>📍 {job.location}, {job.country}</span>
                <span>•</span>
                <span>💼 {job.jobType}</span>
                <span>•</span>
                <span>📅 Posted {job.postedDate}</span>
              </div>
            </div>
          </div>

          {/* Salary */}
          <div className="mb-6 p-4 bg-primary-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Salary Range</p>
            <p className="text-2xl font-bold text-primary-600">
              {job.currency} {job.salaryMin.toLocaleString()} - {job.salaryMax.toLocaleString()}
              <span className="text-base text-gray-600 font-normal"> / {job.salaryPeriod}</span>
            </p>
          </div>

          {/* Badges */}
          <div className="flex flex-wrap gap-2 mb-6">
            {job.visaSponsorship && (
              <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold">
                ✈️ Visa Sponsorship
              </span>
            )}
            {job.remote && (
              <span className="bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-semibold">
                🏠 Remote
              </span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleApply}
              disabled={loading}
              className={`flex-1 py-4 rounded-lg font-semibold text-lg transition shadow-md ${
                loading
                  ? 'bg-primary-400 text-white cursor-not-allowed'
                  : 'bg-primary-600 text-white hover:bg-primary-700'
              }`}
            >
              {loading ? 'Loading...' : 'Apply Now'}
            </button>
            <button
              onClick={handleSave}
              className="sm:w-auto bg-gray-100 text-gray-700 px-6 py-4 rounded-lg font-semibold hover:bg-gray-200 transition"
            >
              🔖 Save
            </button>
            <button
              onClick={handleShare}
              className="sm:w-auto bg-gray-100 text-gray-700 px-6 py-4 rounded-lg font-semibold hover:bg-gray-200 transition"
            >
              📤 Share
            </button>
          </div>
        </div>

        {/* Islamic Workplace Features */}
        <div className="bg-white rounded-xl shadow-md p-6 sm:p-8 mb-6 border-2 border-primary-300">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            🕌 Islamic Workplace Environment
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div className={`p-4 rounded-lg ${job.prayerFacilities ? 'bg-green-50' : 'bg-gray-50'}`}>
              <p className="font-semibold text-gray-900">
                {job.prayerFacilities ? '✅' : '❌'} Prayer Facilities
              </p>
            </div>
            <div className={`p-4 rounded-lg ${job.hijabFriendly ? 'bg-green-50' : 'bg-gray-50'}`}>
              <p className="font-semibold text-gray-900">
                {job.hijabFriendly ? '✅' : '❌'} Hijab-Friendly
              </p>
            </div>
            <div className={`p-4 rounded-lg ${job.halalFood ? 'bg-green-50' : 'bg-gray-50'}`}>
              <p className="font-semibold text-gray-900">
                {job.halalFood ? '✅' : '❌'} Halal Food Available
              </p>
            </div>
            <div className="p-4 rounded-lg bg-primary-50">
              <p className="font-semibold text-gray-900 mb-1">Islamic Environment Rating</p>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(star => (
                  <span 
                    key={star} 
                    className={`text-xl ${star <= job.islamicEnvironmentRating ? 'text-gold-500' : 'text-gray-300'}`}
                  >
                    ⭐
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Job Description */}
        <div className="bg-white rounded-xl shadow-md p-6 sm:p-8 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Job Description</h2>
          <p className="text-gray-700 leading-relaxed whitespace-pre-line">
            {job.roleDescription}
          </p>
        </div>

        {/* Responsibilities */}
        <div className="bg-white rounded-xl shadow-md p-6 sm:p-8 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Key Responsibilities</h2>
          <div className="text-gray-700 leading-relaxed whitespace-pre-line">
            {job.responsibilities}
          </div>
        </div>

        {/* Requirements */}
        <div className="bg-white rounded-xl shadow-md p-6 sm:p-8 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Requirements & Qualifications</h2>
          <div className="text-gray-700 leading-relaxed whitespace-pre-line">
            {job.requirements}
          </div>
        </div>

        {/* About Company */}
        <div className="bg-white rounded-xl shadow-md p-6 sm:p-8 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">About {job.company}</h2>
          <div className="flex items-center gap-4 mb-4">
            <div className="text-5xl">{job.companyLogo}</div>
            <div>
              <p className="text-xl font-bold text-gray-900">{job.company}</p>
              <p className="text-gray-600">{job.location}, {job.country}</p>
            </div>
          </div>
          <p className="text-gray-700">
            We are a leading company committed to providing an Islamic-friendly workplace environment 
            for our diverse team. Join us and be part of a mission-driven organization.
          </p>
        </div>

        {/* Similar Jobs */}
        {similarJobs.length > 0 && (
          <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Similar Jobs</h2>
            <div className="space-y-4">
              {similarJobs.map(simJob => (
                <a 
                  key={simJob.id}
                  href={`/jobs/${simJob.id}`}
                  className="block p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{simJob.companyLogo}</span>
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900">{simJob.title}</h4>
                      <p className="text-sm text-gray-600">
                        {simJob.company} • {simJob.location}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-primary-600 text-sm">
                        {simJob.currency} {simJob.salaryMin.toLocaleString()}+
                      </p>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Bottom Apply Button */}
        <div className="mt-8 sticky bottom-4 bg-white rounded-xl shadow-lg p-4 border-2 border-primary-500">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="flex-1 text-center sm:text-left">
              <p className="font-bold text-gray-900">Ready to apply?</p>
              <p className="text-sm text-gray-600">Join {job.company} today</p>
            </div>
            <button
              onClick={handleApply}
              disabled={loading}
              className={`w-full sm:w-auto px-8 py-3 rounded-lg font-semibold transition shadow-md ${
                loading
                  ? 'bg-primary-400 text-white cursor-not-allowed'
                  : 'bg-primary-600 text-white hover:bg-primary-700'
              }`}
            >
              {loading ? 'Loading...' : 'Apply Now'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

