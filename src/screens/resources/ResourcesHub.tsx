/**
 * RESOURCES HUB - Mobile-First Design
 * Main landing page for all Hijrah resources
 * 
 * Links to:
 * - Country guides
 * - Cost of living
 * - Visa sponsorship explained
 * - Islamic schools
 * - Expat communities
 */

export default function ResourcesHub() {
  const resources = [
    {
      id: 'country-guides',
      title: 'Country Guides',
      icon: '🌍',
      description: 'Comprehensive guides to living and working in Muslim-majority countries',
      link: '/resources/countries',
      color: 'from-blue-500 to-blue-600'
    },
    {
      id: 'cost-of-living',
      title: 'Cost of Living',
      icon: '💰',
      description: 'Compare living costs, salaries, and expenses across different countries',
      link: '/resources/cost-of-living',
      color: 'from-green-500 to-green-600'
    },
    {
      id: 'visa-guide',
      title: 'Visa Sponsorship Guide',
      icon: '✈️',
      description: 'Everything you need to know about visa sponsorship and work permits',
      link: '/resources/visa-guide',
      color: 'from-purple-500 to-purple-600'
    },
    {
      id: 'islamic-schools',
      title: 'Islamic Schools',
      icon: '🎓',
      description: 'Find the best Islamic schools for your children in your destination',
      link: '/resources/schools',
      color: 'from-gold-500 to-gold-600'
    },
    {
      id: 'expat-communities',
      title: 'Expat Communities',
      icon: '👥',
      description: 'Connect with Muslim expat communities and support networks',
      link: '/resources/communities',
      color: 'from-primary-500 to-primary-600'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            Hijrah Resources
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Everything you need to know about making Hijrah for your career. 
            From visa guides to finding the best Islamic schools.
          </p>
        </div>

        {/* Resource Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {resources.map(resource => (
            <a
              key={resource.id}
              href={resource.link}
              className="bg-white rounded-xl shadow-md hover:shadow-xl transition overflow-hidden group"
            >
              <div className={`bg-gradient-to-r ${resource.color} p-8 text-center`}>
                <div className="text-6xl mb-3">{resource.icon}</div>
                <h3 className="text-2xl font-bold text-white">{resource.title}</h3>
              </div>
              <div className="p-6">
                <p className="text-gray-600 leading-relaxed">
                  {resource.description}
                </p>
                <div className="mt-4 text-primary-600 font-semibold group-hover:text-primary-700">
                  Learn More →
                </div>
              </div>
            </a>
          ))}

          {/* Additional Resource - PDF Downloads */}
          <div className="bg-gradient-to-br from-gray-700 to-gray-900 text-white rounded-xl shadow-md p-8">
            <div className="text-5xl mb-4">📚</div>
            <h3 className="text-2xl font-bold mb-3">Downloadable Guides</h3>
            <p className="text-gray-300 mb-6">
              Download our comprehensive PDF guides for offline reading
            </p>
            <button className="bg-white text-gray-900 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition">
              Coming Soon
            </button>
          </div>
        </div>

        {/* Featured Articles */}
        <div className="bg-white rounded-xl shadow-md p-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Featured Articles</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <article className="border-l-4 border-primary-600 pl-4">
              <h4 className="text-lg font-bold text-gray-900 mb-2">
                Top 5 Countries for Muslim Professionals
              </h4>
              <p className="text-gray-600 text-sm">
                Discover the best destinations for career growth while maintaining your Islamic values.
              </p>
            </article>
            <article className="border-l-4 border-primary-600 pl-4">
              <h4 className="text-lg font-bold text-gray-900 mb-2">
                How to Negotiate Visa Sponsorship
              </h4>
              <p className="text-gray-600 text-sm">
                Learn the art of negotiating visa sponsorship packages with potential employers.
              </p>
            </article>
            <article className="border-l-4 border-primary-600 pl-4">
              <h4 className="text-lg font-bold text-gray-900 mb-2">
                Finding Islamic Schools Abroad
              </h4>
              <p className="text-gray-600 text-sm">
                A comprehensive guide to researching and choosing Islamic schools for your children.
              </p>
            </article>
            <article className="border-l-4 border-primary-600 pl-4">
              <h4 className="text-lg font-bold text-gray-900 mb-2">
                Building Your Expat Network
              </h4>
              <p className="text-gray-600 text-sm">
                Connect with Muslim expat communities before you even arrive.
              </p>
            </article>
          </div>
        </div>

      </div>
    </div>
  );
}

