# 📄 RESUME VIEWING SETUP GUIDE

This guide will help you set up the resume viewing functionality so employers can view/download resumes from applicants.

## 📋 Prerequisites

Before starting, make sure you have:
- ✅ Run `supabase-schema.sql` in Supabase SQL Editor
- ✅ Created the `resumes` storage bucket in Supabase Storage
- ✅ Your Supabase project is accessible

---

## 🚀 Step-by-Step Setup

### Step 1: Create the Resumes Storage Bucket

1. Go to your Supabase Dashboard: https://supabase.com/dashboard/project/pkoqkadalpsjyztoxcip
2. Click **Storage** in the left sidebar
3. Click **"New Bucket"** button
4. Configure the bucket:
   - **Name:** `resumes`
   - **Public:** ❌ **NO** (keep it private for security)
   - **File size limit:** `5242880` (5 MB in bytes)
   - **Allowed MIME types:** `application/pdf`
5. Click **"Create bucket"**

---

### Step 2: Run the Resume Access Policies SQL

1. In Supabase Dashboard, go to **SQL Editor**
2. Click **"New Query"**
3. Open the file `supabase-resume-policies.sql` from this project
4. **Copy ALL the SQL code** from that file
5. **Paste it** into the Supabase SQL Editor
6. Click **"Run"** button (or press Ctrl+Enter / Cmd+Enter)
7. Wait for "Success" message

This will create:
- ✅ Policy allowing employers to view applicant resume URLs
- ✅ Policy allowing employers to view applicant profiles
- ✅ Storage policies for job seekers to upload/manage their resumes
- ✅ **KEY POLICY:** Employers can create signed URLs for applicant resumes

---

### Step 3: Verify the Setup

Run these verification queries in SQL Editor:

```sql
-- Check if job_seekers policies exist
SELECT policyname, cmd, qual 
FROM pg_policies 
WHERE tablename = 'job_seekers' 
AND policyname LIKE '%employer%' OR policyname LIKE '%applicant%';

-- Check if storage policies exist
SELECT policyname, cmd 
FROM pg_policies 
WHERE schemaname = 'storage' 
AND tablename = 'objects' 
AND policyname LIKE '%resume%';
```

You should see policies like:
- "Employers can view applicant resume URLs"
- "Employers can view applicant profiles"
- "Employers can create signed URLs for applicant resumes"
- "Job seekers can upload own resumes"
- etc.

---

## 🔍 How It Works

### For Job Seekers:
1. Job seeker uploads resume → Stored in `resumes/{user_id}/resume.pdf`
2. Resume URL saved in `job_seekers.resume_url` field
3. Only the job seeker can upload/update/delete their own resume

### For Employers:
1. Employer views applicants in their dashboard
2. When clicking "Download Resume":
   - System fetches `resume_url` from `job_seekers` table (allowed by RLS policy)
   - System generates a signed URL from Supabase Storage (allowed by storage policy)
   - Signed URL opens in new browser tab
   - URL expires after 1 hour for security

### Security:
- ✅ Resumes are stored in **private** bucket (not publicly accessible)
- ✅ Employers can only access resumes of applicants to **their own jobs**
- ✅ Signed URLs expire after 1 hour
- ✅ Row Level Security (RLS) ensures data isolation

---

## 🧪 Testing the Setup

### Test 1: Job Seeker Uploads Resume
1. Sign up as a Job Seeker
2. Complete profile setup and upload a resume
3. Check Supabase Storage → `resumes` bucket → Should see a folder with user_id
4. Check `job_seekers` table → `resume_url` should be populated

### Test 2: Employer Views Resume
1. Sign up as an Employer
2. Post a job
3. Have a job seeker apply to that job
4. Go to Employer Dashboard → Applicants tab
5. Click "Download Resume" on an applicant
6. Resume should open in a new tab

---

## 🐛 Troubleshooting

### Error: "Policy already exists"
If you get this error, the policy might already be created. You can:
- Skip that policy, OR
- Drop and recreate it:
```sql
DROP POLICY IF EXISTS "Policy Name" ON table_name;
-- Then run the CREATE POLICY again
```

### Error: "Bucket 'resumes' does not exist"
- Make sure you created the `resumes` bucket in Storage UI first
- Check the bucket name is exactly `resumes` (lowercase)

### Error: "Permission denied" when employer tries to view resume
- Verify the storage policy "Employers can create signed URLs for applicant resumes" exists
- Check that the job seeker has actually applied to the employer's job
- Verify the resume_url in job_seekers table matches the storage path

### Resumes not showing up
- Check that `job_seekers.resume_url` is populated
- Verify the path format matches: `resumes/{user_id}/filename.pdf`
- Check browser console for errors

### Signed URL generation fails
- Verify the storage policy allows SELECT on storage.objects
- Check that the file path in `resume_url` matches the actual file in storage
- Ensure the employer is authenticated

---

## 📝 Important Notes

1. **Resume Path Format:**
   - The code expects resumes to be stored as: `resumes/{user_id}/resume.pdf`
   - If you use a different format, update the storage policies accordingly

2. **Signed URL Expiration:**
   - Default expiration is 1 hour (3600 seconds)
   - You can change this in `src/lib/resumes.ts` → `getSignedResumeUrl()` function

3. **File Size:**
   - Maximum file size is 5 MB (as configured in bucket settings)
   - Only PDF files are allowed

4. **Testing:**
   - For testing, you can temporarily make the bucket public, but **keep it private for production**

---

## ✅ Checklist

After completing setup, verify:
- [ ] `resumes` bucket created in Storage
- [ ] All SQL policies from `supabase-resume-policies.sql` executed successfully
- [ ] Job seeker can upload resume
- [ ] Resume appears in `job_seekers.resume_url`
- [ ] Employer can see applicants in dashboard
- [ ] Employer can click "Download Resume" and it opens
- [ ] No errors in browser console
- [ ] No errors in Supabase logs

---

## 🎉 You're Done!

Once all steps are complete, employers will be able to:
- ✅ View applicant resumes in their dashboard
- ✅ Download/view resumes with one click
- ✅ Access resumes securely through signed URLs

The resume viewing feature is now fully functional! 🚀

---

## 📞 Need Help?

If you encounter issues:
1. Check Supabase Dashboard → Logs for errors
2. Check browser console for JavaScript errors
3. Verify all policies exist using the verification queries
4. Make sure the bucket and policies match the expected format

---

**Status:** Ready to use once setup is complete ✅

