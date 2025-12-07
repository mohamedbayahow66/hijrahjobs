/**
 * HOME SCREEN - Mobile-First Design
 * Main landing page for HijrahJobs
 * 
 * Sections:
 * 1. Hero with branding & mission statement
 * 2. Two main CTAs: Find Jobs | Post a Job
 * 3. Featured Muslim-Majority Countries
 * 4. Visa Sponsorship Highlights
 * 5. How HijrahJobs Helps You
 */

import { featuredCountries, visaSponsorshipHighlights, howWeHelp } from '../data/dummyData';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      
      {/* HERO SECTION - Mobile-First Layout */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="text-center">
            {/* Main Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
              Make Hijrah for Your Career
            </h1>
            
            {/* Mission Statement */}
            <p className="text-lg sm:text-xl text-primary-50 mb-8 max-w-2xl mx-auto">
              Find Islamic-friendly jobs in Muslim-majority countries with visa sponsorship.
              Work in environments that respect your faith and values.
            </p>

            {/* Two Main CTA Buttons - Stacked on Mobile, Side-by-side on Desktop */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <a 
                href="/jobs" 
                className="w-full sm:w-auto bg-white text-primary-700 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-primary-50 transition shadow-lg"
              >
                🔍 Find Jobs
              </a>
              <a 
                href="/post-job" 
                className="w-full sm:w-auto bg-gold-500 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gold-600 transition shadow-lg"
              >
                📝 Post a Job
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED MUSLIM-MAJORITY COUNTRIES */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 text-center mb-4">
            Featured Muslim-Majority Countries
          </h2>
          <p className="text-gray-600 text-center mb-12 max-w-2xl mx-auto">
            Explore job opportunities in countries where you can practice your faith freely
          </p>

          {/* Country Cards Grid - 1 col mobile, 2 col tablet, 3 col desktop */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredCountries.map((country) => (
              <div 
                key={country.id}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition p-6 border border-gray-100"
              >
                <div className="text-5xl mb-3">{country.flag}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {country.name}
                </h3>
                <p className="text-gray-600 text-sm mb-3">
                  {country.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-primary-600 font-semibold">
                    {country.jobCount} jobs
                  </span>
                  <a 
                    href={`/jobs?country=${country.name}`} 
                    className="text-primary-600 hover:text-primary-700 font-medium text-sm"
                  >
                    View Jobs →
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VISA SPONSORSHIP HIGHLIGHTS */}
      <section className="bg-primary-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 text-center mb-4">
            Visa Sponsorship Made Easy
          </h2>
          <p className="text-gray-600 text-center mb-12 max-w-2xl mx-auto">
            We connect you with employers ready to sponsor your visa and help you relocate
          </p>

          {/* Highlights Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {visaSponsorshipHighlights.map((highlight) => (
              <div 
                key={highlight.id}
                className="bg-white rounded-xl p-8 text-center shadow-md hover:shadow-lg transition"
              >
                <div className="text-5xl mb-4">{highlight.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {highlight.title}
                </h3>
                <p className="text-gray-600">
                  {highlight.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW HIJRAHJOBS HELPS YOU */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 text-center mb-4">
            How HijrahJobs Helps You Relocate
          </h2>
          <p className="text-gray-600 text-center mb-12 max-w-2xl mx-auto">
            More than just a job board - we support your entire Hijrah journey
          </p>

          {/* Help Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {howWeHelp.map((item) => (
              <div 
                key={item.id}
                className="bg-white rounded-xl p-8 border-2 border-gray-100 hover:border-primary-300 transition"
              >
                <div className="text-5xl mb-4">{item.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          {/* Final CTA */}
          <div className="text-center mt-12">
            <a 
              href="/signup" 
              className="inline-block bg-primary-600 text-white px-10 py-4 rounded-lg font-semibold text-lg hover:bg-primary-700 transition shadow-lg"
            >
              Start Your Hijrah Journey Today
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}

