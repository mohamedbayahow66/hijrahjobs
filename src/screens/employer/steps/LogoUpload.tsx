/**
 * LOGO UPLOAD STEP - Employer Profile Setup Step 3
 * Company logo upload with preview
 */

import { useState } from 'react';

interface LogoUploadProps {
  data: any;
  updateData: (data: any) => void;
}

export default function LogoUpload({ updateData }: LogoUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check if image
      if (!file.type.startsWith('image/')) {
        alert('Please upload an image file');
        return;
      }

      // Check file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        alert('File size must be less than 2MB');
        return;
      }

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
        updateData({ logoFile: file });
      };
      reader.readAsDataURL(file);
    }
  };

  const removeLogo = () => {
    setPreview(null);
    updateData({ logoFile: null });
  };

  return (
    <div>
      <h3 className="text-2xl font-bold text-gray-900 mb-2">
        Company Logo
      </h3>
      <p className="text-gray-600 mb-6">
        Upload your company logo to build trust with candidates
      </p>

      <div className="space-y-6">
        
        {/* Logo Preview or Upload */}
        <div className="flex justify-center">
          {!preview ? (
            <div className="text-center">
              <div className="w-48 h-48 mx-auto bg-gray-100 rounded-xl flex items-center justify-center mb-4 border-2 border-dashed border-gray-300">
                <span className="text-6xl">🏢</span>
              </div>
              <label className="inline-block bg-gold-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gold-600 transition cursor-pointer">
                Upload Logo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              <p className="text-xs text-gray-500 mt-3">
                JPG, PNG, or SVG • Max 2MB • Square image recommended
              </p>
            </div>
          ) : (
            <div className="text-center">
              <div className="w-48 h-48 mx-auto rounded-xl overflow-hidden border-4 border-gold-500 mb-4 bg-white">
                <img 
                  src={preview} 
                  alt="Company logo preview" 
                  className="w-full h-full object-contain p-2"
                />
              </div>
              <div className="space-x-3">
                <label className="inline-block bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-300 transition cursor-pointer text-sm">
                  Change Logo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
                <button
                  onClick={removeLogo}
                  className="inline-block bg-red-100 text-red-700 px-4 py-2 rounded-lg font-semibold hover:bg-red-200 transition text-sm"
                >
                  Remove
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Tips */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h5 className="font-semibold text-blue-900 mb-2">
            💡 Logo Guidelines
          </h5>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Use your official company logo</li>
            <li>• Square format works best (1:1 ratio)</li>
            <li>• High resolution for clarity</li>
            <li>• Transparent background preferred (PNG)</li>
            <li>• Ensure logo is clearly visible</li>
          </ul>
        </div>

        {/* Optional Note */}
        <div className="text-center">
          <p className="text-sm text-gray-600">
            Logo is optional but highly recommended.{' '}
            <span className="font-semibold">
              Profiles with logos get 3x more applications!
            </span>
          </p>
        </div>

      </div>
    </div>
  );
}

