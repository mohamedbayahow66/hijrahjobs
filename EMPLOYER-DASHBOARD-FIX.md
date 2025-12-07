# Fix Employer Dashboard Applicants Display

## Problem
Employer dashboard was showing 0 applicants even when real applications existed in the database. This was caused by RLS (Row Level Security) policies that used JOINs, which can cause recursion issues and block access.

## Solution Implemented

### 1. SQL Fixes (Run in Supabase SQL Editor)

**File:** `fix-employer-applications-rls.sql`

This script:
- Creates a `SECURITY DEFINER` function `is_employer_of_job()` to check job ownership without RLS recursion
- Updates RLS policies to use this function instead of JOINs
- Fixes both SELECT and UPDATE policies for applications table

**To apply:**
1. Open Supabase Dashboard → SQL Editor
2. Copy and paste the contents of `fix-employer-applications-rls.sql`
3. Click "Run"
4. Verify success message

### 2. Frontend Improvements

**Files Modified:**
- `src/screens/employer/EmployerDashboard.tsx`
- `src/lib/resumes.ts`

**Changes:**
- Added comprehensive error logging to help diagnose issues
- Improved applicant count calculation (fetches all at once instead of per-job)
- Added null checks and error handling
- Better console logging for debugging

## Testing Checklist

After running the SQL script, test the following:

- [ ] **SQL Verification:** Run in Supabase SQL Editor (as employer):
  ```sql
  SELECT * FROM public.applications 
  WHERE public.is_employer_of_job(job_id, auth.uid());
  ```
  Should return application rows for the employer's jobs.

- [ ] **Dashboard Count:** 
  - Login as employer
  - Check dashboard shows correct application count (not 0)
  - Check "Total Applications" stat card

- [ ] **Applicants Tab:**
  - Click "Applicants" tab
  - Verify list shows applicant names, locations, skills
  - Verify resume download works

- [ ] **Security Test:**
  - Login as Employer A
  - Verify can only see applications for Employer A's jobs
  - Login as Employer B
  - Verify cannot see Employer A's applications

- [ ] **Browser Console:**
  - Open browser devtools → Console
  - Check for any error messages
  - Verify logs show "Found applications: X" where X > 0

## Troubleshooting

### If still showing 0 applicants:

1. **Check RLS Policies:**
   ```sql
   SELECT polname, polcmd, polqual 
   FROM pg_policy
   WHERE tablename = 'applications';
   ```
   Should show "Employers can view applications for their jobs" policy.

2. **Check Function Exists:**
   ```sql
   SELECT proname FROM pg_proc 
   WHERE proname = 'is_employer_of_job';
   ```
   Should return the function name.

3. **Check Applications Exist:**
   ```sql
   SELECT COUNT(*) FROM public.applications;
   ```
   Should return > 0 if applications have been submitted.

4. **Check Browser Console:**
   - Look for RLS/permission errors (code 42501)
   - Check network tab for failed API requests
   - Verify JWT token is being sent in Authorization header

5. **Verify Employer-Job Relationship:**
   ```sql
   SELECT j.id, j.title, e.user_id
   FROM public.jobs j
   JOIN public.employers e ON j.employer_id = e.id
   WHERE e.user_id = auth.uid();
   ```
   Should return jobs owned by the logged-in employer.

## Files Changed

1. **SQL Script:** `fix-employer-applications-rls.sql` (NEW)
2. **Frontend:** `src/screens/employer/EmployerDashboard.tsx` (UPDATED)
3. **Frontend:** `src/lib/resumes.ts` (UPDATED)

## Next Steps

1. Run the SQL script in Supabase SQL Editor
2. Test the dashboard
3. If issues persist, check browser console and Supabase logs
4. Verify RLS policies are correctly applied

## Notes

- The SECURITY DEFINER function bypasses RLS for the lookup, preventing recursion
- All queries now use the authenticated user's JWT token
- Error logging has been added to help diagnose future issues
- The frontend code was already correct; the issue was RLS policies blocking access

