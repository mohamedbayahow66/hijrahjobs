# ⚡ QUICK RESUME SETUP - 3 STEPS

Follow these steps to enable resume viewing for employers:

## Step 1: Create Storage Bucket (2 minutes)

1. Go to Supabase Dashboard → **Storage**
2. Click **"New Bucket"**
3. Settings:
   - Name: `resumes`
   - Public: **NO** (private)
   - File size: 5 MB
   - MIME types: `application/pdf`
4. Click **"Create bucket"**

---

## Step 2: Run SQL Policies (1 minute)

1. Go to Supabase Dashboard → **SQL Editor**
2. Click **"New Query"**
3. Open `supabase-resume-policies.sql` from this project
4. Copy ALL the SQL code
5. Paste into SQL Editor
6. Click **"Run"**

✅ Done! Policies are now active.

---

## Step 3: Test It (Optional)

1. Sign up as Job Seeker → Upload resume
2. Sign up as Employer → Post job
3. Have job seeker apply
4. Employer Dashboard → Click "Download Resume"
5. Resume should open! 🎉

---

## 🐛 If Step 2 Fails

If you get policy errors, try the simpler version:

1. Use `supabase-resume-policies-simple.sql` instead
2. Follow same steps as Step 2

---

## ✅ That's It!

Once Step 1 and 2 are done, the resume viewing feature works automatically.

**Need more details?** See `RESUME-SETUP-GUIDE.md` for full documentation.

