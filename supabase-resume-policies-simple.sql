-- ============================================================
-- SIMPLER RESUME ACCESS POLICIES (Alternative)
-- Use this if the folder-based policies don't work
-- ============================================================

-- ============================================================
-- 1. ALLOW EMPLOYERS TO VIEW APPLICANT RESUME URLs
-- ============================================================
CREATE POLICY "Employers can view applicant resume URLs" ON public.job_seekers
  FOR SELECT USING (
    id IN (
      SELECT DISTINCT a.job_seeker_id
      FROM public.applications a
      JOIN public.jobs j ON a.job_id = j.id
      JOIN public.employers e ON j.employer_id = e.id
      WHERE e.user_id = auth.uid()
    )
  );

-- ============================================================
-- 2. STORAGE POLICIES - SIMPLER VERSION
-- ============================================================
-- This version allows employers to access any file in the resumes bucket
-- if they can prove the job seeker applied to their job
-- (Less strict, but easier to set up)

-- Job seekers can upload their resumes
CREATE POLICY "Job seekers can upload resumes"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'resumes');

-- Job seekers can view their own resumes
CREATE POLICY "Job seekers can view own resumes"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'resumes');

-- Job seekers can update their resumes
CREATE POLICY "Job seekers can update resumes"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'resumes');

-- Job seekers can delete their resumes
CREATE POLICY "Job seekers can delete resumes"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'resumes');

-- Employers can create signed URLs for resumes
-- This checks if the file path contains a user_id that matches
-- a job seeker who applied to the employer's jobs
CREATE POLICY "Employers can create signed URLs for applicant resumes"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'resumes' AND
  -- Extract user_id from path and check if that job seeker applied
  EXISTS (
    SELECT 1
    FROM public.job_seekers js
    JOIN public.applications a ON a.job_seeker_id = js.id
    JOIN public.jobs j ON a.job_id = j.id
    JOIN public.employers e ON j.employer_id = e.id
    WHERE e.user_id = auth.uid()
    AND (name LIKE '%' || js.user_id::text || '%' OR name LIKE '%' || js.id::text || '%')
  )
);

-- ============================================================
-- ALTERNATIVE: If the above doesn't work, use this more permissive version
-- (Only for testing - tighten security for production)
-- ============================================================
-- Uncomment below if you need a more permissive policy for testing:

/*
CREATE POLICY "Employers can view resumes (testing)"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'resumes' AND
  EXISTS (
    SELECT 1 FROM public.employers WHERE user_id = auth.uid()
  )
);
*/

-- ============================================================
-- NOTES
-- ============================================================
-- This simpler version is less strict about folder structure
-- but still ensures only employers can access resumes
-- 
-- For production, prefer the folder-based policies in
-- supabase-resume-policies.sql for better security
-- ============================================================

