-- ============================================================
-- RESUME ACCESS POLICIES FOR EMPLOYERS
-- Run this AFTER running supabase-schema.sql
-- ============================================================
-- This SQL enables employers to view resumes of job seekers
-- who have applied to their jobs
-- ============================================================

-- ============================================================
-- 1. ALLOW EMPLOYERS TO VIEW JOB SEEKER RESUME URLs
-- ============================================================
-- This policy allows employers to see the resume_url field
-- for job seekers who have applied to their jobs

CREATE POLICY "Employers can view applicant resume URLs" ON public.job_seekers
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

-- ============================================================
-- 2. ALLOW EMPLOYERS TO VIEW FULL JOB SEEKER DATA FOR APPLICANTS
-- ============================================================
-- This allows employers to see more applicant information
-- (name, skills, experience, etc.) for applicants to their jobs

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

-- Note: If you already have a policy that conflicts, you may need to drop it first:
-- DROP POLICY IF EXISTS "Employers can view applicant profiles" ON public.job_seekers;

-- ============================================================
-- 3. STORAGE POLICIES FOR RESUMES BUCKET
-- ============================================================
-- These policies control access to the resumes storage bucket
-- Note: Run these AFTER creating the 'resumes' bucket in Storage UI
-- ============================================================

-- Allow job seekers to upload their own resumes
CREATE POLICY "Job seekers can upload own resumes"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'resumes' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow job seekers to view their own resumes
CREATE POLICY "Job seekers can view own resumes"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'resumes' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow job seekers to update their own resumes
CREATE POLICY "Job seekers can update own resumes"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'resumes' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow job seekers to delete their own resumes
CREATE POLICY "Job seekers can delete own resumes"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'resumes' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- ============================================================
-- 4. ALLOW EMPLOYERS TO CREATE SIGNED URLs FOR APPLICANT RESUMES
-- ============================================================
-- This is the KEY policy that allows employers to generate
-- signed URLs to view resumes of applicants
-- ============================================================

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

-- ============================================================
-- VERIFICATION QUERIES
-- ============================================================
-- Run these to verify the policies are set up correctly:

-- Check job_seekers policies
-- SELECT * FROM pg_policies WHERE tablename = 'job_seekers';

-- Check storage policies
-- SELECT * FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects';

-- ============================================================
-- NOTES
-- ============================================================
-- 1. The storage policies assume resumes are stored with the user_id as the folder name:
--    resumes/{user_id}/resume.pdf
--
-- 2. If you use a different folder structure, adjust the policy accordingly
--
-- 3. Signed URLs expire after 1 hour (configurable in the code)
--
-- 4. Employers can only access resumes of applicants to their own jobs
--
-- ============================================================
-- COMPLETE
-- ============================================================

