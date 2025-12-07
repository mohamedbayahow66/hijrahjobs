-- ============================================================
-- FIX: Allow Employers to View Applicant Information
-- Run this in Supabase SQL Editor
-- ============================================================
-- This script allows employers to see applicant information
-- (name, email, phone, skills, resume) for applicants to their jobs
-- ============================================================

-- Step 1: Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Employers can view applicant resume URLs" ON public.job_seekers;
DROP POLICY IF EXISTS "Employers can view applicant profiles" ON public.job_seekers;

-- Step 2: Create policy to allow employers to view applicant profiles
-- This is the KEY policy that fixes the "Unknown" and "N/A" issue
CREATE POLICY "Employers can view applicant profiles" ON public.job_seekers
  FOR SELECT USING (
    -- Allow if the job seeker has applied to a job posted by this employer
    id IN (
      SELECT DISTINCT a.job_seeker_id
      FROM public.applications a
      JOIN public.jobs j ON a.job_id = j.id
      JOIN public.employers e ON j.employer_id = e.id
      WHERE e.user_id = auth.uid()
    )
  );

-- Step 3: Allow employers to create signed URLs for applicant resumes
-- This allows employers to download/view resumes
DROP POLICY IF EXISTS "Employers can create signed URLs for applicant resumes" ON storage.objects;

CREATE POLICY "Employers can create signed URLs for applicant resumes"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'resumes' AND
  -- Check if the resume belongs to a job seeker who applied to employer's jobs
  (storage.foldername(name))[1] IN (
    SELECT js.user_id::text
    FROM public.job_seekers js
    WHERE js.id IN (
      SELECT DISTINCT a.job_seeker_id
      FROM public.applications a
      JOIN public.jobs j ON a.job_id = j.id
      JOIN public.employers e ON j.employer_id = e.id
      WHERE e.user_id = auth.uid()
    )
  )
);

-- Step 4: Allow employers to view applicant emails from profiles table
-- This fixes the "N/A" email issue
DROP POLICY IF EXISTS "Employers can view applicant emails" ON public.profiles;

CREATE POLICY "Employers can view applicant emails" ON public.profiles
  FOR SELECT USING (
    -- Allow if the profile belongs to a job seeker who has applied to employer's jobs
    id IN (
      SELECT DISTINCT js.user_id
      FROM public.job_seekers js
      WHERE js.id IN (
        SELECT DISTINCT a.job_seeker_id
        FROM public.applications a
        JOIN public.jobs j ON a.job_id = j.id
        JOIN public.employers e ON j.employer_id = e.id
        WHERE e.user_id = auth.uid()
      )
    )
  );

-- ============================================================
-- VERIFICATION
-- ============================================================
-- After running this, check the policies:
-- SELECT polname, polcmd FROM pg_policies WHERE tablename = 'job_seekers';
-- SELECT polname, polcmd FROM pg_policies WHERE tablename = 'profiles';

-- ============================================================
-- COMPLETE
-- ============================================================
-- After running this script:
-- 1. Refresh your employer dashboard
-- 2. Applicant names, emails, phones, skills, and resumes should now be visible
-- ============================================================

