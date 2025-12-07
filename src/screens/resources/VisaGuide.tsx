/**
 * VISA SPONSORSHIP GUIDE - Mobile-First Design
 * Comprehensive guide to understanding visa sponsorship
 * 
 * Excellent typography and readability
 */

export default function VisaGuide() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        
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
        <div className="bg-white rounded-xl shadow-md p-8 sm:p-12 mb-8">
          <div className="text-6xl text-center mb-6">✈️</div>
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4 text-center">
            Visa Sponsorship Guide
          </h1>
          <p className="text-xl text-gray-600 text-center leading-relaxed">
            Everything you need to know about visa sponsorship for working abroad
          </p>
        </div>

        {/* Content */}
        <div className="bg-white rounded-xl shadow-md p-8 sm:p-12 prose prose-lg max-w-none">
          
          {/* Section 1 */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              What is Visa Sponsorship?
            </h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Visa sponsorship is when an employer in a foreign country takes legal responsibility 
              for you and provides the necessary documentation for you to obtain a work visa. The 
              sponsoring company essentially "vouches" for you to the government, allowing you to 
              work legally in that country.
            </p>
            <p className="text-gray-700 leading-relaxed">
              For Muslim professionals making Hijrah, visa sponsorship is often the key to relocating 
              to Muslim-majority countries where better Islamic environments exist.
            </p>
          </section>

          {/* Section 2 */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Types of Work Visas
            </h2>
            
            <div className="space-y-6">
              <div className="bg-primary-50 p-6 rounded-lg border-l-4 border-primary-600">
                <h3 className="text-xl font-bold text-gray-900 mb-2">Employment Visa</h3>
                <p className="text-gray-700 leading-relaxed">
                  The most common type. Tied to a specific employer and usually valid for 2-3 years, 
                  renewable as long as employment continues.
                </p>
              </div>

              <div className="bg-blue-50 p-6 rounded-lg border-l-4 border-blue-600">
                <h3 className="text-xl font-bold text-gray-900 mb-2">Skilled Worker Visa</h3>
                <p className="text-gray-700 leading-relaxed">
                  For professionals with specialized skills. Often comes with easier pathways to 
                  permanent residency.
                </p>
              </div>

              <div className="bg-green-50 p-6 rounded-lg border-l-4 border-green-600">
                <h3 className="text-xl font-bold text-gray-900 mb-2">Intra-Company Transfer</h3>
                <p className="text-gray-700 leading-relaxed">
                  For employees transferring to a branch of their current company in another country.
                </p>
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              What Employers Provide
            </h2>
            
            <div className="bg-gold-50 p-6 rounded-lg mb-6">
              <p className="text-gray-700 leading-relaxed font-semibold mb-4">
                A complete visa sponsorship package typically includes:
              </p>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <span className="text-primary-600 text-xl font-bold">1.</span>
                  <span className="text-gray-700 leading-relaxed">
                    <strong>Work Permit Application</strong> - Filing all necessary paperwork with immigration authorities
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-primary-600 text-xl font-bold">2.</span>
                  <span className="text-gray-700 leading-relaxed">
                    <strong>Visa Fees</strong> - Covering government processing and application fees
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-primary-600 text-xl font-bold">3.</span>
                  <span className="text-gray-700 leading-relaxed">
                    <strong>Legal Documentation</strong> - Providing employment contracts and letters of sponsorship
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-primary-600 text-xl font-bold">4.</span>
                  <span className="text-gray-700 leading-relaxed">
                    <strong>Medical Examinations</strong> - Arranging required health checks
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-primary-600 text-xl font-bold">5.</span>
                  <span className="text-gray-700 leading-relaxed">
                    <strong>Residence Permit</strong> - Processing your right to live in the country
                  </span>
                </li>
              </ul>
            </div>
          </section>

          {/* Section 4 */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Your Responsibilities
            </h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              While the employer handles most of the process, you'll need to:
            </p>
            <ul className="space-y-3 ml-6">
              <li className="text-gray-700 leading-relaxed list-disc">
                Provide all required personal documents (passport, certificates, etc.)
              </li>
              <li className="text-gray-700 leading-relaxed list-disc">
                Complete medical examinations and background checks
              </li>
              <li className="text-gray-700 leading-relaxed list-disc">
                Attend embassy interviews if required
              </li>
              <li className="text-gray-700 leading-relaxed list-disc">
                Comply with all immigration laws of the host country
              </li>
              <li className="text-gray-700 leading-relaxed list-disc">
                Maintain valid employment with your sponsor
              </li>
            </ul>
          </section>

          {/* Section 5 */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Timeline
            </h2>
            <div className="bg-gray-50 p-6 rounded-lg">
              <p className="text-gray-700 leading-relaxed mb-4">
                The visa sponsorship process typically takes:
              </p>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="bg-primary-600 text-white w-24 h-24 rounded-lg flex items-center justify-center flex-shrink-0">
                    <div className="text-center">
                      <div className="text-2xl font-bold">2-4</div>
                      <div className="text-xs">weeks</div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">UAE & GCC Countries</h4>
                    <p className="text-sm text-gray-600">Fast processing for sponsored positions</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="bg-blue-600 text-white w-24 h-24 rounded-lg flex items-center justify-center flex-shrink-0">
                    <div className="text-center">
                      <div className="text-2xl font-bold">4-8</div>
                      <div className="text-xs">weeks</div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">Southeast Asia</h4>
                    <p className="text-sm text-gray-600">Malaysia, Indonesia - moderate processing</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Tips */}
          <section className="mb-12">
            <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white p-8 rounded-xl">
              <h2 className="text-3xl font-bold mb-4">💡 Pro Tips</h2>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <span className="text-2xl">✓</span>
                  <span className="leading-relaxed">
                    Always verify the legitimacy of visa sponsorship offers
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-2xl">✓</span>
                  <span className="leading-relaxed">
                    Understand what happens if employment ends before visa expires
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-2xl">✓</span>
                  <span className="leading-relaxed">
                    Ask about family/dependent visa options upfront
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-2xl">✓</span>
                  <span className="leading-relaxed">
                    Research the path to permanent residency in your destination
                  </span>
                </li>
              </ul>
            </div>
          </section>

        </div>

        {/* CTA */}
        <div className="bg-white rounded-xl shadow-md p-8 text-center mt-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">
            Ready to Find Jobs with Visa Sponsorship?
          </h3>
          <p className="text-gray-600 mb-6">
            Browse hundreds of jobs offering full visa sponsorship
          </p>
          <a 
            href="/jobs?visaSponsorship=true"
            className="inline-block bg-primary-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-primary-700 transition text-lg"
          >
            View Jobs with Visa Sponsorship
          </a>
        </div>

      </div>
    </div>
  );
}

