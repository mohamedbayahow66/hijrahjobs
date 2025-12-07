/**
 * EMPLOYER DASHBOARD PREVIEW - Mobile-First Design
 * UI ONLY - Sample dashboard showing what employers will see
 * 
 * This is a preview/placeholder for Phase 4
 * Full dashboard functionality will be built in Phase 8
 */

export default function EmployerDashboardPreview() {
  // Dummy data - will come from backend in Phase 10
  const stats = {
    activeJobs: 5,
    totalApplications: 47,
    newApplications: 12,
    shortlisted: 8
  };

  const companyInfo = {
    name: 'ABC Corporation',
    logo: '🏢',
    industry: 'Technology',
    location: 'Dubai, UAE'
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Employer Dashboard
              </h1>
              <p className="text-gray-600">
                Welcome back! Here's your hiring overview
              </p>
            </div>
            <a 
              href="/post-job" 
              className="bg-gold-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gold-600 transition text-center"
            >
              + Post New Job
            </a>
          </div>
        </div>

        {/* Company Info Card */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex items-center gap-4">
            <div className="text-5xl">{companyInfo.logo}</div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{companyInfo.name}</h2>
              <p className="text-gray-600">{companyInfo.industry} • {companyInfo.location}</p>
            </div>
            <a 
              href="/employer/profile/edit" 
              className="ml-auto text-gold-600 hover:text-gold-700 font-semibold text-sm"
            >
              Edit Profile
            </a>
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

        {/* Preview Message */}
        <div className="bg-blue-50 border-2 border-blue-300 rounded-xl p-8 text-center">
          <div className="text-5xl mb-4">👨‍💼</div>
          <h3 className="text-2xl font-bold text-gray-900 mb-3">
            Full Dashboard Coming in Phase 8
          </h3>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            Your complete employer dashboard will include:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto text-left">
            <div className="bg-white p-4 rounded-lg">
              <p className="font-semibold text-gray-900">📊 Manage all your job postings</p>
            </div>
            <div className="bg-white p-4 rounded-lg">
              <p className="font-semibold text-gray-900">👥 Review applicant profiles</p>
            </div>
            <div className="bg-white p-4 rounded-lg">
              <p className="font-semibold text-gray-900">📥 Download resumes</p>
            </div>
            <div className="bg-white p-4 rounded-lg">
              <p className="font-semibold text-gray-900">✅ Update application status</p>
            </div>
          </div>
          <div className="mt-8">
            <a 
              href="/" 
              className="inline-block bg-gold-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-gold-600 transition"
            >
              Back to Home
            </a>
          </div>
        </div>

      </div>
    </div>
  );
}

