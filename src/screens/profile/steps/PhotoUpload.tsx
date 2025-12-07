/**
 * PHOTO UPLOAD STEP - Profile Setup Step 5 (Final)
 * Profile photo upload with preview
 */

import { useState } from 'react';

interface PhotoUploadProps {
  data: any;
  updateData: (data: any) => void;
}

export default function PhotoUpload({ updateData }: PhotoUploadProps) {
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
        updateData({ photoFile: file });
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    setPreview(null);
    updateData({ photoFile: null });
  };

  return (
    <div>
      <h3 className="text-2xl font-bold text-gray-900 mb-2">
        Profile Photo (Optional)
      </h3>
      <p className="text-gray-600 mb-6">
        Add a professional photo to make your profile stand out
      </p>

      <div className="space-y-6">
        
        {/* Photo Preview or Upload */}
        <div className="flex justify-center">
          {!preview ? (
            <div className="text-center">
              <div className="w-40 h-40 mx-auto bg-gray-200 rounded-full flex items-center justify-center mb-4">
                <span className="text-6xl">👤</span>
              </div>
              <label className="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition cursor-pointer">
                Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              <p className="text-xs text-gray-500 mt-3">
                JPG, PNG, or GIF • Max 2MB
              </p>
            </div>
          ) : (
            <div className="text-center">
              <div className="w-40 h-40 mx-auto rounded-full overflow-hidden border-4 border-primary-500 mb-4">
                <img 
                  src={preview} 
                  alt="Profile preview" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-x-3">
                <label className="inline-block bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-300 transition cursor-pointer text-sm">
                  Change Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
                <button
                  onClick={removePhoto}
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
            📸 Photo Guidelines
          </h5>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Use a clear, professional headshot</li>
            <li>• Face the camera directly</li>
            <li>• Good lighting is important</li>
            <li>• Neutral or professional background</li>
            <li>• Dress professionally</li>
          </ul>
        </div>

        {/* Completion Message */}
        <div className="bg-primary-50 border border-primary-200 rounded-lg p-6 text-center">
          <div className="text-4xl mb-3">🎉</div>
          <h4 className="text-lg font-bold text-gray-900 mb-2">
            Almost Done!
          </h4>
          <p className="text-gray-600">
            Click "Complete Profile" to finish setting up your account and start applying to jobs.
          </p>
        </div>

      </div>
    </div>
  );
}

