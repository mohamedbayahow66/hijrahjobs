/**
 * SIGNUP SCREEN - Mobile-First Design
 * UI ONLY - No backend integration yet (Phase 10)
 * 
 * Flow:
 * 1. User chooses role FIRST (Job Seeker or Employer)
 * 2. Then redirects to role-specific signup form
 * 
 * This is the initial role selection screen
 */

export default function Signup() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-lg w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
            Join HijrahJobs
          </h1>
          <p className="text-gray-600 text-lg">
            First, let us know who you are
          </p>
        </div>

        {/* Role Selection Cards */}
        <div className="space-y-4">
          
          {/* Job Seeker Card */}
          <a 
            href="/signup/job-seeker"
            className="block bg-white rounded-xl shadow-lg hover:shadow-xl transition p-8 border-2 border-transparent hover:border-primary-500"
          >
            <div className="flex items-start space-x-4">
              <div className="text-5xl">🔍</div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  I'm a Job Seeker
                </h2>
                <p className="text-gray-600 mb-4">
                  Looking for Islamic-friendly jobs in Muslim-majority countries
                </p>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex items-center">
                    <span className="text-primary-600 mr-2">✓</span>
                    Browse jobs with visa sponsorship
                  </li>
                  <li className="flex items-center">
                    <span className="text-primary-600 mr-2">✓</span>
                    Apply to Islamic-friendly workplaces
                  </li>
                  <li className="flex items-center">
                    <span className="text-primary-600 mr-2">✓</span>
                    Access Hijrah resources
                  </li>
                </ul>
                <div className="mt-4">
                  <span className="inline-block bg-primary-600 text-white px-6 py-2 rounded-lg font-semibold">
                    Continue as Job Seeker →
                  </span>
                </div>
              </div>
            </div>
          </a>

          {/* Employer Card */}
          <a 
            href="/signup/employer"
            className="block bg-white rounded-xl shadow-lg hover:shadow-xl transition p-8 border-2 border-transparent hover:border-gold-500"
          >
            <div className="flex items-start space-x-4">
              <div className="text-5xl">💼</div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  I'm an Employer
                </h2>
                <p className="text-gray-600 mb-4">
                  Looking to hire talented Muslim professionals
                </p>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex items-center">
                    <span className="text-gold-600 mr-2">✓</span>
                    Post jobs with visa sponsorship
                  </li>
                  <li className="flex items-center">
                    <span className="text-gold-600 mr-2">✓</span>
                    Access qualified Muslim talent
                  </li>
                  <li className="flex items-center">
                    <span className="text-gold-600 mr-2">✓</span>
                    Manage applications easily
                  </li>
                </ul>
                <div className="mt-4">
                  <span className="inline-block bg-gold-500 text-white px-6 py-2 rounded-lg font-semibold">
                    Continue as Employer →
                  </span>
                </div>
              </div>
            </div>
          </a>

        </div>

        {/* Login Link */}
        <div className="mt-8 text-center">
          <p className="text-gray-600">
            Already have an account?{' '}
            <a 
              href="/login" 
              className="text-primary-600 hover:text-primary-700 font-semibold"
            >
              Log in
            </a>
          </p>
        </div>

        {/* Back to Home */}
        <div className="text-center mt-6">
          <a 
            href="/" 
            className="text-gray-600 hover:text-gray-900 text-sm"
          >
            ← Back to Home
          </a>
        </div>
      </div>
    </div>
  );
}

