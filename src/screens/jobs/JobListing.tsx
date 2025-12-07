/**
 * JOB LISTING PAGE - Mobile-First Design
 * UI ONLY - No backend integration yet (Phase 10)
 * 
 * Features:
 * - Search bar
 * - Filters (mobile drawer, desktop sidebar)
 * - Job cards with all key info
 * - Save job button
 * - Quick apply button (green)
 */

import { useState } from 'react';
import { dummyJobs, type Job } from '../../data/dummyJobs';
import JobCard from '../../components/JobCard';
import JobFilters from '../../components/JobFilters';

export default function JobListing() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    country: '',
    jobType: '',
    category: '',
    visaSponsorship: false,
    remote: false,
    islamicRating: 0
  });

  // UI only filtering - will use backend in Phase 10
  const filteredJobs = dummyJobs.filter((job: Job) => {
    // Search filter
    if (searchQuery && !job.title.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !job.company.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    
    // Country filter
    if (filters.country && job.country !== filters.country) {
      return false;
    }
    
    // Job type filter
    if (filters.jobType && job.jobType !== filters.jobType) {
      return false;
    }
    
    // Category filter
    if (filters.category && job.category !== filters.category) {
      return false;
    }
    
    // Visa sponsorship filter
    if (filters.visaSponsorship && !job.visaSponsorship) {
      return false;
    }
    
    // Remote filter
    if (filters.remote && !job.remote) {
      return false;
    }
    
    // Islamic rating filter
    if (filters.islamicRating > 0 && job.islamicEnvironmentRating < filters.islamicRating) {
      return false;
    }
    
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Browse Jobs
          </h1>
          <p className="text-gray-600">
            Find your next Islamic-friendly career opportunity
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by job title or company..."
              className="w-full px-4 py-4 pl-12 pr-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-base shadow-sm"
            />
            <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-2xl">
              🔍
            </span>
          </div>
        </div>

        {/* Filter Button (Mobile) */}
        <div className="mb-6 lg:hidden">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="w-full bg-white border-2 border-primary-600 text-primary-600 px-6 py-3 rounded-lg font-semibold hover:bg-primary-50 transition flex items-center justify-center gap-2"
          >
            <span>🔧</span>
            Filters
            <span className="bg-primary-600 text-white text-xs px-2 py-1 rounded-full">
              {Object.values(filters).filter(v => v).length}
            </span>
          </button>
        </div>

        {/* Main Content */}
        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
          
          {/* Filters Sidebar (Desktop) / Drawer (Mobile) */}
          <div className={`lg:col-span-3 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-24">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-900">Filters</h3>
                <button
                  onClick={() => setFilters({
                    country: '',
                    jobType: '',
                    category: '',
                    visaSponsorship: false,
                    remote: false,
                    islamicRating: 0
                  })}
                  className="text-sm text-primary-600 hover:text-primary-700 font-semibold"
                >
                  Clear All
                </button>
              </div>
              <JobFilters filters={filters} setFilters={setFilters} />
            </div>
          </div>

          {/* Job Cards */}
          <div className="lg:col-span-9">
            <div className="mb-4 flex justify-between items-center">
              <p className="text-gray-600">
                <span className="font-semibold text-gray-900">{filteredJobs.length}</span> jobs found
              </p>
              <select className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                <option>Most Recent</option>
                <option>Salary: High to Low</option>
                <option>Salary: Low to High</option>
              </select>
            </div>

            {/* Job Cards Grid */}
            <div className="space-y-4">
              {filteredJobs.map((job: Job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>

            {/* No Results */}
            {filteredJobs.length === 0 && (
              <div className="bg-white rounded-xl shadow-md p-12 text-center">
                <div className="text-6xl mb-4">😔</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  No jobs found
                </h3>
                <p className="text-gray-600 mb-6">
                  Try adjusting your filters or search terms
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setFilters({
                      country: '',
                      jobType: '',
                      category: '',
                      visaSponsorship: false,
                      remote: false,
                      islamicRating: 0
                    });
                  }}
                  className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}

