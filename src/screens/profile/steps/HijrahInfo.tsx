/**
 * HIJRAH-SPECIFIC INFO STEP - Profile Setup Step 3
 * Relocation preferences and Islamic workplace priorities
 */

interface HijrahInfoProps {
  data: any;
  updateData: (data: any) => void;
}

const countries = [
  '🇦🇪 United Arab Emirates',
  '🇸🇦 Saudi Arabia',
  '🇲🇾 Malaysia',
  '🇶🇦 Qatar',
  '🇹🇷 Turkey',
  '🇮🇩 Indonesia',
  '🇪🇬 Egypt',
  '🇲🇦 Morocco',
  '🇵🇰 Pakistan',
  '🇧🇩 Bangladesh',
];

export default function HijrahInfo({ data, updateData }: HijrahInfoProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      updateData({ [name]: (e.target as HTMLInputElement).checked });
    } else {
      updateData({ [name]: value });
    }
  };

  const toggleCountry = (country: string) => {
    const current = data.preferredCountries;
    if (current.includes(country)) {
      updateData({ preferredCountries: current.filter((c: string) => c !== country) });
    } else {
      updateData({ preferredCountries: [...current, country] });
    }
  };

  return (
    <div>
      <h3 className="text-2xl font-bold text-gray-900 mb-2">
        Hijrah Preferences
      </h3>
      <p className="text-gray-600 mb-6">
        Help us find the best opportunities for your relocation
      </p>

      <div className="space-y-6">
        
        {/* Willing to Relocate */}
        <div className="bg-primary-50 p-4 rounded-lg">
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              name="willingToRelocate"
              checked={data.willingToRelocate}
              onChange={handleChange}
              className="h-5 w-5 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <span className="ml-3 text-gray-900 font-semibold">
              I am willing to relocate for the right opportunity
            </span>
          </label>
        </div>

        {/* Preferred Countries */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Preferred Countries * (Select at least one)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {countries.map((country) => (
              <button
                key={country}
                type="button"
                onClick={() => toggleCountry(country)}
                className={`p-4 rounded-lg border-2 text-left font-medium transition ${
                  data.preferredCountries.includes(country)
                    ? 'border-primary-500 bg-primary-50 text-primary-900'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                }`}
              >
                {country}
              </button>
            ))}
          </div>
          {data.preferredCountries.length > 0 && (
            <p className="text-xs text-gray-500 mt-2">
              {data.preferredCountries.length} {data.preferredCountries.length === 1 ? 'country' : 'countries'} selected
            </p>
          )}
        </div>

        {/* Visa Required */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Do you require visa sponsorship? *
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => updateData({ visaRequired: true })}
              className={`py-3 px-4 rounded-lg font-semibold transition ${
                data.visaRequired
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Yes, I need sponsorship
            </button>
            <button
              type="button"
              onClick={() => updateData({ visaRequired: false })}
              className={`py-3 px-4 rounded-lg font-semibold transition ${
                !data.visaRequired
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              No, I have work rights
            </button>
          </div>
        </div>

        {/* Family Size */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Family Members Relocating With You
          </label>
          <select
            name="familySize"
            value={data.familySize}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">Select family size</option>
            <option value="0">Just me</option>
            <option value="1-2">1-2 family members</option>
            <option value="3-4">3-4 family members</option>
            <option value="5+">5+ family members</option>
          </select>
        </div>

        {/* Islamic Environment Priority */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            How important is an Islamic workplace environment? *
          </label>
          <div className="space-y-3">
            <input
              type="range"
              name="islamicEnvironmentPriority"
              min="1"
              max="5"
              value={data.islamicEnvironmentPriority}
              onChange={handleChange}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
            />
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Not Important</span>
              <span className="font-bold text-primary-600 text-lg">
                {data.islamicEnvironmentPriority}/5
              </span>
              <span className="text-gray-600">Very Important</span>
            </div>
            <div className="bg-primary-50 p-3 rounded-lg text-sm text-gray-700">
              {data.islamicEnvironmentPriority >= 4 && '✓ We will prioritize jobs with prayer facilities, hijab-friendly policies, and halal food options'}
              {data.islamicEnvironmentPriority === 3 && '✓ We will show jobs with some Islamic accommodations'}
              {data.islamicEnvironmentPriority < 3 && '✓ We will show all jobs, with Islamic environment info where available'}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

