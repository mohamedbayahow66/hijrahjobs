/**
 * FOOTER COMPONENT - Mobile-First Design
 * Displays: Links to important pages, social media, copyright
 */

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* About Section */}
          <div>
            <h3 className="text-white font-bold text-lg mb-4">
              🕌 HijrahJobs
            </h3>
            <p className="text-sm text-gray-400">
              Connecting Muslim professionals with Islamic-friendly workplaces worldwide.
            </p>
          </div>

          {/* For Job Seekers */}
          <div>
            <h4 className="text-white font-semibold mb-4">For Job Seekers</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="/jobs" className="hover:text-primary-400 transition">
                  Browse Jobs
                </a>
              </li>
              <li>
                <a href="/signup" className="hover:text-primary-400 transition">
                  Create Profile
                </a>
              </li>
              <li>
                <a href="/resources" className="hover:text-primary-400 transition">
                  Hijrah Resources
                </a>
              </li>
              <li>
                <a href="/resources/visa-guide" className="hover:text-primary-400 transition">
                  Visa Guide
                </a>
              </li>
            </ul>
          </div>

          {/* For Employers */}
          <div>
            <h4 className="text-white font-semibold mb-4">For Employers</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="/post-job" className="hover:text-primary-400 transition">
                  Post a Job
                </a>
              </li>
              <li>
                <a href="/signup?type=employer" className="hover:text-primary-400 transition">
                  Employer Signup
                </a>
              </li>
              <li>
                <a href="/pricing" className="hover:text-primary-400 transition">
                  Pricing
                </a>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-white font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="/about" className="hover:text-primary-400 transition">
                  About Us
                </a>
              </li>
              <li>
                <a href="/contact" className="hover:text-primary-400 transition">
                  Contact
                </a>
              </li>
              <li>
                <a href="/privacy" className="hover:text-primary-400 transition">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/terms" className="hover:text-primary-400 transition">
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
          <p>© 2024 HijrahJobs. All rights reserved. Built with ❤️ for the Ummah.</p>
        </div>
      </div>
    </footer>
  );
}

