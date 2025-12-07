/**
 * RESUME UPLOAD STEP - Profile Setup Step 4
 * PDF resume upload with fake progress bar (UI only)
 */

import { useState } from 'react';
import { getCurrentUser, uploadResume } from '../../../lib/auth';

interface ResumeUploadProps {
  data: any;
  updateData: (data: any) => void;
}

export default function ResumeUpload({ data, updateData }: ResumeUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Real upload to Supabase Storage
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type (PDF or DOCX)
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      setUploadError('Only PDF and DOCX files are allowed');
      return;
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File size must be less than 5MB');
      return;
    }

    setUploadError(null);
    setUploading(true);

    try {
      const user = await getCurrentUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      // Upload to Supabase Storage
      const uploadedPath = await uploadResume(file, user.id);
      
      // Store file and path in form data
      updateData({ 
        resumeFile: file,
        resumeUrl: uploadedPath 
      });
    } catch (error: any) {
      console.error('Resume upload error:', error);
      setUploadError(error.message || 'Failed to upload resume. Please try again.');
      updateData({ resumeFile: null });
    } finally {
      setUploading(false);
    }
  };

  const removeFile = () => {
    updateData({ resumeFile: null });
    setUploadError(null);
  };

  return (
    <div>
      <h3 className="text-2xl font-bold text-gray-900 mb-2">
        Upload Your Resume
      </h3>
      <p className="text-gray-600 mb-6">
        Upload your resume in PDF format (max 5MB)
      </p>

      <div className="space-y-6">
        
        {/* Error Message */}
        {uploadError && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {uploadError}
          </div>
        )}

        {/* Upload Area */}
        {!data.resumeFile && !uploading && (
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-primary-500 transition">
            <div className="text-5xl mb-4">📄</div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">
              Upload Resume (PDF)
            </h4>
            <p className="text-sm text-gray-600 mb-4">
              Drag and drop or click to browse
            </p>
            <label className="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition cursor-pointer">
              Choose File
              <input
                type="file"
                accept=".pdf,.docx"
                onChange={handleFileChange}
                className="hidden"
                disabled={uploading}
              />
            </label>
            <p className="text-xs text-gray-500 mt-3">
              PDF or DOCX, max 5MB
            </p>
          </div>
        )}

        {/* Uploading Progress */}
        {uploading && (
          <div className="border-2 border-primary-500 rounded-xl p-8 bg-primary-50">
            <div className="text-center">
              <div className="text-4xl mb-2">⏳</div>
              <h4 className="text-lg font-semibold text-gray-900">
                Uploading Resume...
              </h4>
              <p className="text-sm text-gray-600 mt-2">
                Please wait while we upload your resume
              </p>
            </div>
          </div>
        )}

        {/* File Uploaded */}
        {data.resumeFile && !uploading && (
          <div className="border-2 border-primary-500 rounded-xl p-6 bg-primary-50">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="text-4xl">✅</div>
                <div>
                  <h4 className="font-semibold text-gray-900">
                    {data.resumeFile.name}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {(data.resumeFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <button
                onClick={removeFile}
                className="text-red-600 hover:text-red-700 font-semibold"
              >
                Remove
              </button>
            </div>
          </div>
        )}

        {/* Tips */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h5 className="font-semibold text-blue-900 mb-2">
            💡 Resume Tips
          </h5>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Include your contact information</li>
            <li>• List relevant work experience and skills</li>
            <li>• Highlight certifications and education</li>
            <li>• Keep it concise (1-2 pages recommended)</li>
            <li>• Use a professional format</li>
          </ul>
        </div>

        {/* Option to Skip */}
        <div className="text-center">
          <p className="text-sm text-gray-600">
            Don't have a resume ready?{' '}
            <button 
              onClick={() => console.log('Skip resume')}
              className="text-primary-600 hover:text-primary-700 font-semibold"
            >
              You can upload it later
            </button>
          </p>
        </div>

      </div>
    </div>
  );
}

