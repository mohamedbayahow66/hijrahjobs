/**
 * CONTACT INFO STEP - Employer Profile Setup Step 4 (Final)
 * Contact person information for hiring
 */

interface ContactInfoProps {
  data: any;
  updateData: (data: any) => void;
}

export default function ContactInfo({ data, updateData }: ContactInfoProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateData({ [e.target.name]: e.target.value });
  };

  return (
    <div>
      <h3 className="text-2xl font-bold text-gray-900 mb-2">
        Contact Person Information
      </h3>
      <p className="text-gray-600 mb-6">
        Who should candidates contact about job opportunities?
      </p>

      <div className="space-y-5">
        
        {/* Contact Name */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Contact Person Name *
          </label>
          <input
            type="text"
            name="contactName"
            required
            value={data.contactName}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
            placeholder="Ahmed Abdullah"
          />
        </div>

        {/* Contact Email */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Contact Email *
          </label>
          <input
            type="email"
            name="contactEmail"
            required
            value={data.contactEmail}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
            placeholder="ahmed@company.com"
          />
          <p className="text-xs text-gray-500 mt-1">
            Application notifications will be sent here
          </p>
        </div>

        {/* Contact Phone */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Contact Phone *
          </label>
          <input
            type="tel"
            name="contactPhone"
            required
            value={data.contactPhone}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
            placeholder="+971 50 123 4567"
          />
        </div>

        {/* Contact Position */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Position/Title *
          </label>
          <input
            type="text"
            name="contactPosition"
            required
            value={data.contactPosition}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
            placeholder="e.g., HR Manager, Recruiter, CEO"
          />
        </div>

      </div>

      {/* Privacy Note */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h5 className="font-semibold text-blue-900 mb-2">
          🔒 Privacy & Security
        </h5>
        <p className="text-sm text-blue-800">
          Your contact information will only be visible to candidates who apply to your jobs. 
          We never share your information with third parties.
        </p>
      </div>

      {/* Completion Message */}
      <div className="mt-6 bg-gold-50 border border-gold-200 rounded-lg p-6 text-center">
        <div className="text-4xl mb-3">🎉</div>
        <h4 className="text-lg font-bold text-gray-900 mb-2">
          Ready to Start Hiring!
        </h4>
        <p className="text-gray-600">
          Click "Complete Profile" to finish setup and start posting jobs to attract top Muslim talent.
        </p>
      </div>

    </div>
  );
}

