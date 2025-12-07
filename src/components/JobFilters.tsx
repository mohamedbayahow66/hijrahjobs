/**
 * JOB FILTERS COMPONENT - Mobile-First Design
 * Filter options for job search
 */

interface JobFiltersProps {
  filters: {
    country: string;
    jobType: string;
    category: string;
    visaSponsorship: boolean;
    remote: boolean;
    islamicRating: number;
  };
  setFilters: (filters: any) => void;
}

export default function JobFilters({ filters, setFilters }: JobFiltersProps) {
  const handleChange = (name: string, value: any) => {
    setFilters({ ...filters, [name]: value });
  };

  return (
    <div className="space-y-6">
      
      {/* Country */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Country
        </label>
        <select
          value={filters.country}
          onChange={(e) => handleChange('country', e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
        >
          <option value="">All Countries</option>
          <option value="UAE">🇦🇪 United Arab Emirates</option>
          <option value="Saudi Arabia">🇸🇦 Saudi Arabia</option>
          <option value="Malaysia">🇲🇾 Malaysia</option>
          <option value="Qatar">🇶🇦 Qatar</option>
          <option value="Turkey">🇹🇷 Turkey</option>
          <option value="Indonesia">🇮🇩 Indonesia</option>
        </select>
      </div>

      {/* Job Type */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Job Type
        </label>
        <select
          value={filters.jobType}
          onChange={(e) => handleChange('jobType', e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
        >
          <option value="">All Types</option>
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Contract">Contract</option>
          <option value="Temporary">Temporary</option>
          <option value="Internship">Internship</option>
        </select>
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Category
        </label>
        <select
          value={filters.category}
          onChange={(e) => handleChange('category', e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
        >
          <option value="">All Categories</option>
          <option value="Technology">Technology & IT</option>
          <option value="Healthcare">Healthcare & Medical</option>
          <option value="Education">Education & Training</option>
          <option value="Finance">Finance & Banking</option>
          <option value="Engineering">Engineering</option>
          <option value="Marketing">Marketing & Sales</option>
        </select>
      </div>

      {/* Visa Sponsorship */}
      <div>
        <label className="flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={filters.visaSponsorship}
            onChange={(e) => handleChange('visaSponsorship', e.target.checked)}
            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
          />
          <span className="ml-3 text-gray-900 font-medium text-sm">
            ✈️ Visa Sponsorship Available
          </span>
        </label>
      </div>

      {/* Remote */}
      <div>
        <label className="flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={filters.remote}
            onChange={(e) => handleChange('remote', e.target.checked)}
            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
          />
          <span className="ml-3 text-gray-900 font-medium text-sm">
            🏠 Remote Work Allowed
          </span>
        </label>
      </div>

      {/* Islamic Environment Rating */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Min Islamic Environment Rating
        </label>
        <div className="space-y-2">
          <input
            type="range"
            min="0"
            max="5"
            value={filters.islamicRating}
            onChange={(e) => handleChange('islamicRating', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
          />
          <div className="flex justify-between text-xs text-gray-600">
            <span>Any</span>
            <span className="font-bold text-primary-600">
              {filters.islamicRating === 0 ? 'Any' : `${filters.islamicRating}+`}
            </span>
            <span>5 Stars</span>
          </div>
        </div>
      </div>

    </div>
  );
}

