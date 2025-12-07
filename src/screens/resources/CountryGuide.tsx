/**
 * COUNTRY GUIDE - Mobile-First Design
 * Comprehensive information about living and working in Muslim-majority countries
 */

export default function CountryGuide() {
  const countries = [
    {
      name: 'United Arab Emirates',
      flag: '🇦🇪',
      capital: 'Abu Dhabi',
      currency: 'AED',
      language: 'Arabic & English',
      jobMarket: 'Excellent',
      costOfLiving: 'High',
      highlights: [
        'Tax-free income',
        'Modern infrastructure',
        'High salaries',
        'Multicultural environment'
      ],
      islamicFeatures: [
        'Mosques everywhere',
        'Halal food widely available',
        'Islamic banking',
        'Close to Makkah & Madinah'
      ]
    },
    {
      name: 'Saudi Arabia',
      flag: '🇸🇦',
      capital: 'Riyadh',
      currency: 'SAR',
      language: 'Arabic',
      jobMarket: 'Very Good',
      costOfLiving: 'Moderate',
      highlights: [
        'Home of Makkah & Madinah',
        'Growing economy',
        'Vision 2030 opportunities',
        'Strong Islamic environment'
      ],
      islamicFeatures: [
        'Strongest Islamic environment',
        'Prayer times strictly observed',
        'Islamic values at core',
        'Excellent Islamic education'
      ]
    },
    {
      name: 'Malaysia',
      flag: '🇲🇾',
      capital: 'Kuala Lumpur',
      currency: 'MYR',
      language: 'Malay & English',
      jobMarket: 'Good',
      costOfLiving: 'Low',
      highlights: [
        'Affordable living',
        'Beautiful nature',
        'Friendly locals',
        'Easy to settle'
      ],
      islamicFeatures: [
        'Muslim-majority',
        'Halal certification system',
        'Many mosques',
        'Islamic banking hub'
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Back Button */}
        <div className="mb-6">
          <a 
            href="/resources" 
            className="text-primary-600 hover:text-primary-700 font-semibold"
          >
            ← Back to Resources
          </a>
        </div>

        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            Country Guides
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Comprehensive guides to help you understand life, work, and Islamic environment 
            in Muslim-majority countries.
          </p>
        </div>

        {/* Country Cards */}
        <div className="space-y-8">
          {countries.map(country => (
            <div key={country.name} className="bg-white rounded-xl shadow-md overflow-hidden">
              {/* Country Header */}
              <div className="bg-gradient-to-r from-primary-600 to-primary-700 p-8 text-white">
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-6xl">{country.flag}</div>
                  <div>
                    <h2 className="text-3xl font-bold mb-1">{country.name}</h2>
                    <p className="text-primary-100">Capital: {country.capital}</p>
                  </div>
                </div>
              </div>

              {/* Country Details */}
              <div className="p-8">
                {/* Quick Facts */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Currency</p>
                    <p className="font-bold text-gray-900">{country.currency}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Language</p>
                    <p className="font-bold text-gray-900">{country.language}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Job Market</p>
                    <p className="font-bold text-green-600">{country.jobMarket}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Cost of Living</p>
                    <p className="font-bold text-gray-900">{country.costOfLiving}</p>
                  </div>
                </div>

                {/* Two Column Layout */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Key Highlights */}
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">Key Highlights</h3>
                    <ul className="space-y-3">
                      {country.highlights.map((highlight, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <span className="text-primary-600 text-xl">✓</span>
                          <span className="text-gray-700 leading-relaxed">{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Islamic Features */}
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">🕌 Islamic Environment</h3>
                    <ul className="space-y-3">
                      {country.islamicFeatures.map((feature, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <span className="text-green-600 text-xl">✓</span>
                          <span className="text-gray-700 leading-relaxed">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* View Jobs CTA */}
                <div className="mt-8 pt-8 border-t border-gray-200">
                  <a 
                    href={`/jobs?country=${country.name}`}
                    className="block bg-primary-600 text-white text-center py-4 rounded-lg font-semibold hover:bg-primary-700 transition"
                  >
                    View Jobs in {country.name} →
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* More Countries Coming */}
        <div className="mt-12 bg-blue-50 border-2 border-blue-200 rounded-xl p-8 text-center">
          <div className="text-5xl mb-4">🌍</div>
          <h3 className="text-2xl font-bold text-gray-900 mb-3">More Countries Coming Soon</h3>
          <p className="text-gray-600">
            We're working on guides for Qatar, Turkey, Indonesia, Egypt, and more!
          </p>
        </div>

      </div>
    </div>
  );
}

