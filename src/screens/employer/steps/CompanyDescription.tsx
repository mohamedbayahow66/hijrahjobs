/**
 * COMPANY DESCRIPTION STEP - Employer Profile Setup Step 2
 * Company description, benefits, and Islamic workplace features
 */

import { useState } from 'react';

interface CompanyDescriptionProps {
  data: any;
  updateData: (data: any) => void;
}

const commonBenefits = [
  '🏥 Health Insurance',
  '🏠 Housing Allowance',
  '✈️ Visa Sponsorship',
  '🎓 Education Allowance',
  '✈️ Annual Flight Tickets',
  '🚗 Transportation',
  '📱 Phone Allowance',
  '💼 Professional Development',
  '🏖️ Generous Vacation',
  '💰 Performance Bonus',
  '📚 Training Budget',
  '🏋️ Gym Membership',
];

export default function CompanyDescription({ data, updateData }: CompanyDescriptionProps) {
  const [customBenefit, setCustomBenefit] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    updateData({ [e.target.name]: e.target.value });
  };

  const toggleBenefit = (benefit: string) => {
    const current = data.benefits;
    if (current.includes(benefit)) {
      updateData({ benefits: current.filter((b: string) => b !== benefit) });
    } else {
      updateData({ benefits: [...current, benefit] });
    }
  };

  const addCustomBenefit = () => {
    if (customBenefit.trim() && !data.benefits.includes(customBenefit.trim())) {
      updateData({ benefits: [...data.benefits, customBenefit.trim()] });
      setCustomBenefit('');
    }
  };

  return (
    <div>
      <h3 className="text-2xl font-bold text-gray-900 mb-2">
        Company Description & Benefits
      </h3>
      <p className="text-gray-600 mb-6">
        Help candidates understand your company culture
      </p>

      <div className="space-y-6">
        
        {/* Company Description */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Company Description *
          </label>
          <textarea
            name="description"
            required
            value={data.description}
            onChange={handleChange}
            rows={6}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent resize-none"
            placeholder="Describe your company, mission, values, and what makes it a great place to work..."
          />
          <p className="text-xs text-gray-500 mt-1">
            {data.description.length}/1000 characters
          </p>
        </div>

        {/* Employee Benefits */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Employee Benefits * (Select all that apply)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {commonBenefits.map((benefit) => (
              <button
                key={benefit}
                type="button"
                onClick={() => toggleBenefit(benefit)}
                className={`p-3 rounded-lg border-2 text-left text-sm font-medium transition ${
                  data.benefits.includes(benefit)
                    ? 'border-gold-500 bg-gold-50 text-gold-900'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                }`}
              >
                {benefit}
              </button>
            ))}
          </div>

          {/* Custom Benefit */}
          <div className="mt-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={customBenefit}
                onChange={(e) => setCustomBenefit(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomBenefit())}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent text-sm"
                placeholder="Add custom benefit"
              />
              <button
                type="button"
                onClick={addCustomBenefit}
                className="bg-gold-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-gold-600 transition text-sm"
              >
                Add
              </button>
            </div>
          </div>

          {data.benefits.length > 0 && (
            <p className="text-xs text-gray-500 mt-2">
              {data.benefits.length} {data.benefits.length === 1 ? 'benefit' : 'benefits'} selected
            </p>
          )}
        </div>

        {/* Islamic Workplace Features */}
        <div className="bg-primary-50 p-6 rounded-lg border border-primary-200">
          <h4 className="font-semibold text-gray-900 mb-4">
            🕌 Islamic Workplace Features
          </h4>
          <p className="text-sm text-gray-600 mb-4">
            Help Muslim candidates find the right workplace
          </p>

          <div className="space-y-4">
            {/* Prayer Facilities */}
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={data.prayerFacilities}
                onChange={(e) => updateData({ prayerFacilities: e.target.checked })}
                className="h-5 w-5 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <span className="ml-3 text-gray-900 font-medium">
                Prayer facilities available
              </span>
            </label>

            {/* Hijab Friendly */}
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={data.hijabFriendly}
                onChange={(e) => updateData({ hijabFriendly: e.target.checked })}
                className="h-5 w-5 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <span className="ml-3 text-gray-900 font-medium">
                Hijab-friendly workplace
              </span>
            </label>

            {/* Halal Food */}
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={data.halalFood}
                onChange={(e) => updateData({ halalFood: e.target.checked })}
                className="h-5 w-5 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <span className="ml-3 text-gray-900 font-medium">
                Halal food options available
              </span>
            </label>

            {/* Islamic Environment Rating */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Islamic Environment Rating
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={data.islamicEnvironmentRating}
                onChange={(e) => updateData({ islamicEnvironmentRating: parseInt(e.target.value) })}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
              />
              <div className="flex justify-between text-sm mt-2">
                <span className="text-gray-600">Minimal</span>
                <span className="font-bold text-primary-600 text-lg">
                  {data.islamicEnvironmentRating}/5
                </span>
                <span className="text-gray-600">Very Strong</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

