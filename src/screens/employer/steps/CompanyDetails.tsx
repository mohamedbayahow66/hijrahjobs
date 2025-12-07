/**
 * COMPANY DETAILS STEP - Employer Profile Setup Step 1
 * Basic company information
 */

interface CompanyDetailsProps {
  data: any;
  updateData: (data: any) => void;
}

export default function CompanyDetails({ data, updateData }: CompanyDetailsProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    updateData({ [e.target.name]: e.target.value });
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => currentYear - i);

  return (
    <div>
      <h3 className="text-2xl font-bold text-gray-900 mb-2">
        Company Details
      </h3>
      <p className="text-gray-600 mb-6">
        Tell us about your company
      </p>

      <div className="space-y-5">
        {/* Company Name */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Company Name *
          </label>
          <input
            type="text"
            name="companyName"
            required
            value={data.companyName}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
            placeholder="ABC Corporation"
          />
        </div>

        {/* Industry */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Industry *
          </label>
          <select
            name="industry"
            required
            value={data.industry}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
          >
            <option value="">Select industry</option>
            <option value="technology">Technology & IT</option>
            <option value="healthcare">Healthcare & Medical</option>
            <option value="education">Education & Training</option>
            <option value="finance">Finance & Banking</option>
            <option value="engineering">Engineering & Construction</option>
            <option value="marketing">Marketing & Advertising</option>
            <option value="retail">Retail & E-commerce</option>
            <option value="hospitality">Hospitality & Tourism</option>
            <option value="manufacturing">Manufacturing</option>
            <option value="consulting">Consulting</option>
            <option value="other">Other</option>
          </select>
        </div>

        {/* Company Size */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Company Size *
          </label>
          <select
            name="companySize"
            required
            value={data.companySize}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
          >
            <option value="">Select size</option>
            <option value="1-10">1-10 employees</option>
            <option value="11-50">11-50 employees</option>
            <option value="51-200">51-200 employees</option>
            <option value="201-500">201-500 employees</option>
            <option value="501-1000">501-1000 employees</option>
            <option value="1000+">1000+ employees</option>
          </select>
        </div>

        {/* Company Location */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Company Location (Headquarters) *
          </label>
          <input
            type="text"
            name="location"
            required
            value={data.location}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
            placeholder="City, Country"
          />
          <p className="text-xs text-gray-500 mt-1">
            e.g., Dubai, United Arab Emirates
          </p>
        </div>

        {/* Website */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Company Website *
          </label>
          <input
            type="url"
            name="website"
            required
            value={data.website}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
            placeholder="https://www.yourcompany.com"
          />
        </div>

        {/* Founded Year */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Year Founded
          </label>
          <select
            name="foundedYear"
            value={data.foundedYear}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
          >
            <option value="">Select year</option>
            {years.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

