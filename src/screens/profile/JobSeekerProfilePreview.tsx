/**
 * JOB SEEKER PROFILE PREVIEW - Mobile-First Design
 * UI ONLY - Shows what the profile looks like when complete
 * 
 * Displays all profile information in a clean, professional format
 */

export default function JobSeekerProfilePreview() {
  // Dummy data for preview - will come from backend in Phase 10
  const profile = {
    fullName: 'Ahmed Abdullah',
    email: 'ahmed@example.com',
    phone: '+1 (555) 123-4567',
    currentLocation: 'New York, USA',
    currentTitle: 'Software Engineer',
    yearsOfExperience: '5-10 years',
    industry: 'Technology',
    skills: ['React', 'TypeScript', 'Node.js', 'Python', 'AWS'],
    education: "Bachelor's Degree",
    willingToRelocate: true,
    preferredCountries: ['🇦🇪 United Arab Emirates', '🇸🇦 Saudi Arabia', '🇶🇦 Qatar'],
    visaRequired: true,
    familySize: '3-4 family members',
    islamicEnvironmentPriority: 5,
    resumeUploaded: true,
    photoUploaded: false,
    completeness: 95
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Header Actions */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">
            My Profile
          </h1>
          <a 
            href="/profile/edit" 
            className="bg-primary-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-primary-700 transition"
          >
            Edit Profile
          </a>
        </div>

        {/* Profile Completeness */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-semibold text-gray-900">Profile Completeness</h3>
            <span className="text-primary-600 font-bold text-lg">{profile.completeness}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 mb-3">
            <div 
              className="bg-primary-600 h-3 rounded-full"
              style={{ width: `${profile.completeness}%` }}
            />
          </div>
          {profile.completeness < 100 && (
            <p className="text-sm text-gray-600">
              ✓ Complete your profile to get more job matches
            </p>
          )}
        </div>

        {/* Profile Content */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          
          {/* Header with Photo */}
          <div className="bg-gradient-to-r from-primary-600 to-primary-700 p-8 text-white">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-5xl">
                {profile.photoUploaded ? '👤' : '👤'}
              </div>
              <div className="text-center sm:text-left">
                <h2 className="text-3xl font-bold mb-2">{profile.fullName}</h2>
                <p className="text-primary-100 text-lg">{profile.currentTitle}</p>
                <p className="text-primary-100">{profile.currentLocation}</p>
              </div>
            </div>
          </div>

          {/* Profile Sections */}
          <div className="p-6 sm:p-8 space-y-8">
            
            {/* Contact Information */}
            <section>
              <h3 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b-2 border-primary-500">
                Contact Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-600">Email</label>
                  <p className="text-gray-900">{profile.email}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600">Phone</label>
                  <p className="text-gray-900">{profile.phone}</p>
                </div>
              </div>
            </section>

            {/* Professional Information */}
            <section>
              <h3 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b-2 border-primary-500">
                Professional Information
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-semibold text-gray-600">Experience</label>
                  <p className="text-gray-900">{profile.yearsOfExperience}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600">Industry</label>
                  <p className="text-gray-900 capitalize">{profile.industry}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600">Education</label>
                  <p className="text-gray-900">{profile.education}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600">Skills</label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {profile.skills.map(skill => (
                      <span 
                        key={skill}
                        className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Hijrah Preferences */}
            <section>
              <h3 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b-2 border-primary-500">
                Hijrah Preferences
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-semibold text-gray-600">Willing to Relocate</label>
                  <p className="text-gray-900">
                    {profile.willingToRelocate ? '✅ Yes' : '❌ No'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600">Preferred Countries</label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {profile.preferredCountries.map(country => (
                      <span 
                        key={country}
                        className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium"
                      >
                        {country}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600">Visa Sponsorship</label>
                  <p className="text-gray-900">
                    {profile.visaRequired ? 'Required' : 'Not required'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600">Family Size</label>
                  <p className="text-gray-900">{profile.familySize}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600">Islamic Environment Priority</label>
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map(star => (
                        <span 
                          key={star} 
                          className={star <= profile.islamicEnvironmentPriority ? 'text-gold-500' : 'text-gray-300'}
                        >
                          ⭐
                        </span>
                      ))}
                    </div>
                    <span className="text-gray-900 font-semibold">
                      {profile.islamicEnvironmentPriority}/5
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Resume */}
            <section>
              <h3 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b-2 border-primary-500">
                Resume
              </h3>
              {profile.resumeUploaded ? (
                <div className="flex items-center justify-between bg-primary-50 p-4 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">📄</span>
                    <div>
                      <p className="font-semibold text-gray-900">Resume.pdf</p>
                      <p className="text-sm text-gray-600">Uploaded</p>
                    </div>
                  </div>
                  <a 
                    href="#"
                    className="text-primary-600 hover:text-primary-700 font-semibold text-sm"
                  >
                    Download
                  </a>
                </div>
              ) : (
                <p className="text-gray-600">No resume uploaded yet</p>
              )}
            </section>

          </div>
        </div>

        {/* Back to Dashboard */}
        <div className="text-center mt-8">
          <a 
            href="/dashboard" 
            className="text-gray-600 hover:text-gray-900"
          >
            ← Back to Dashboard
          </a>
        </div>

      </div>
    </div>
  );
}

