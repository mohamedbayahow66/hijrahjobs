/**
 * JOB CARD COMPONENT - Mobile-First Design
 * Displays job information in a card format
 * 
 * Features:
 * - Logo, title, company, location
 * - Salary range
 * - Visa sponsorship badge
 * - Islamic environment rating
 * - Save Job button
 * - Green Quick Apply button inside card
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { checkAuthentication } from '../lib/auth';
import type { Job } from '../data/dummyJobs';

interface JobCardProps {
  job: Job;
}

export default function JobCard({ job }: JobCardProps) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // UI only - will handle save in Phase 10
  const handleSave = () => {
    alert(`Job "${job.title}" saved! (UI only)`);
  };

  const handleQuickApply = async () => {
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
      console.error('Quick apply error:', err);
      sessionStorage.setItem('pendingApplicationJobId', job.id.toString());
      navigate(`/login?redirect=/apply/${job.id}/review&action=apply`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition p-6 border border-gray-100">
      
      {/* Header */}
      <div className="flex items-start gap-4 mb-4">
        {/* Company Logo */}
        <div className="text-5xl flex-shrink-0">
          {job.companyLogo}
        </div>

        {/* Job Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="text-xl font-bold text-gray-900 hover:text-primary-600 cursor-pointer">
              <a href={`/jobs/${job.id}`}>{job.title}</a>
            </h3>
            <button
              onClick={handleSave}
              className="text-2xl hover:scale-110 transition flex-shrink-0"
              title="Save job"
            >
              🔖
            </button>
          </div>
          
          <p className="text-gray-700 font-semibold mb-1">{job.company}</p>
          
          <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
            <span>📍 {job.location}, {job.country}</span>
            <span>•</span>
            <span>💼 {job.jobType}</span>
            <span>•</span>
            <span>📅 {job.postedDate}</span>
          </div>
        </div>
      </div>

      {/* Salary */}
      <div className="mb-4">
        <p className="text-lg font-bold text-primary-600">
          {job.currency} {job.salaryMin.toLocaleString()} - {job.salaryMax.toLocaleString()}
          <span className="text-sm text-gray-600 font-normal"> / {job.salaryPeriod}</span>
        </p>
      </div>

      {/* Badges & Features */}
      <div className="flex flex-wrap gap-2 mb-4">
        {job.visaSponsorship && (
          <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
            ✈️ Visa Sponsorship
          </span>
        )}
        {job.remote && (
          <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-semibold">
            🏠 Remote
          </span>
        )}
        {job.prayerFacilities && (
          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
            🕌 Prayer Facilities
          </span>
        )}
        {job.hijabFriendly && (
          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
            🧕 Hijab-Friendly
          </span>
        )}
        {job.halalFood && (
          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
            🍽️ Halal Food
          </span>
        )}
      </div>

      {/* Islamic Environment Rating */}
      <div className="mb-4 pb-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-700">Islamic Environment:</span>
          <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map(star => (
              <span 
                key={star} 
                className={star <= job.islamicEnvironmentRating ? 'text-gold-500' : 'text-gray-300'}
              >
                ⭐
              </span>
            ))}
          </div>
          <span className="text-sm text-gray-600">
            ({job.islamicEnvironmentRating}/5)
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <a
          href={`/jobs/${job.id}`}
          className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-200 transition text-center"
        >
          View Details
        </a>
        <button
          onClick={handleQuickApply}
          disabled={loading}
          className={`flex-1 py-3 rounded-lg font-semibold transition ${
            loading
              ? 'bg-primary-400 text-white cursor-not-allowed'
              : 'bg-primary-600 text-white hover:bg-primary-700'
          }`}
        >
          {loading ? 'Loading...' : 'Quick Apply'}
        </button>
      </div>

    </div>
  );
}

