# 📧 SendGrid Setup Guide for Application Confirmation Emails

This guide will help you set up SendGrid to send automatic "Thanks for applying" emails to job seekers when they submit applications.

---

## 📋 Prerequisites

- A Supabase project with Edge Functions enabled
- Access to your Supabase project dashboard
- A valid email address for sending emails (e.g., `no-reply@hijrahjobs.com`)

---

## 🚀 Step 1: Create SendGrid Account

1. Go to [https://sendgrid.com](https://sendgrid.com)
2. Click **"Start for free"** or **"Sign Up"**
3. Fill in your account details:
   - Email address
   - Password
   - Company name (optional)
4. Complete email verification
5. Complete account setup wizard

**Note:** SendGrid free tier includes 100 emails/day, which is perfect for testing and small deployments.

---

## 🔑 Step 2: Generate API Key

1. Log in to your SendGrid dashboard
2. Navigate to **Settings** → **API Keys** (in the left sidebar)
3. Click **"Create API Key"** button
4. Give it a name (e.g., "HijrahJobs Edge Function")
5. Select **"Full Access"** or **"Restricted Access"** with **"Mail Send"** permission
6. Click **"Create & View"**
7. **⚠️ IMPORTANT:** Copy the API key immediately - you won't be able to see it again!
   - It will look like: `SG.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`
8. Save this key securely (you'll need it in Step 4)

---

## ✉️ Step 3: Verify Sender Email

You need to verify the email address you'll use to send emails.

### Option A: Single Sender Verification (Recommended for Testing)

1. Go to **Settings** → **Sender Authentication** → **Single Sender Verification**
2. Click **"Create New Sender"**
3. Fill in the form:
   - **From Email Address:** `no-reply@hijrahjobs.com` (or your preferred email)
   - **From Name:** `HijrahJobs`
   - **Reply To:** (same as from email)
   - **Company Address:** Your company address
   - **Company Name:** HijrahJobs
4. Click **"Create"**
5. Check your email inbox for verification email from SendGrid
6. Click the verification link in the email
7. ✅ Your sender is now verified

### Option B: Domain Authentication (Recommended for Production)

1. Go to **Settings** → **Sender Authentication** → **Domain Authentication**
2. Click **"Authenticate Your Domain"**
3. Follow the DNS setup instructions to add records to your domain
4. This allows you to send from any email address on your domain

---

## 🔐 Step 4: Add Secrets to Supabase Edge Functions

1. Go to your Supabase project dashboard: [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Select your project
3. Navigate to **Settings** → **Edge Functions** → **Secrets**
4. Add the following secrets:

   **Secret 1: SENDGRID_API_KEY**
   - Key: `SENDGRID_API_KEY`
   - Value: Your SendGrid API key from Step 2
   - Click **"Add Secret"**

   **Secret 2: FROM_EMAIL**
   - Key: `FROM_EMAIL`
   - Value: Your verified sender email (e.g., `no-reply@hijrahjobs.com`)
   - Click **"Add Secret"**

5. ✅ Both secrets are now stored securely

**Note:** The `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are automatically available to Edge Functions - you don't need to add them manually.

---

## 📦 Step 5: Deploy Edge Function

### Option A: Using Supabase CLI (Recommended)

1. Install Supabase CLI (if not already installed):
   ```bash
   npm install -g supabase
   ```

2. Link your project:
   ```bash
   cd hijrahjobs
   supabase link --project-ref YOUR_PROJECT_REF
   ```
   (Find your project ref in Supabase Dashboard → Settings → General → Reference ID)

3. Deploy the function:
   ```bash
   supabase functions deploy send-application-email
   ```

4. ✅ Function is now deployed!

### Option B: Using Supabase Dashboard

1. Go to **Edge Functions** in your Supabase dashboard
2. Click **"Create a new function"**
3. Name it: `send-application-email`
4. Copy the code from `supabase/functions/send-application-email/index.ts`
5. Paste into the editor
6. Click **"Deploy"**
7. ✅ Function is now deployed!

---

## 🗄️ Step 6: Run Database Migration

Before testing, you need to add the email tracking column to your database:

1. Go to **SQL Editor** in your Supabase dashboard
2. Click **"New Query"**
3. Open the file `add-email-tracking.sql` in this project
4. Copy all the SQL code
5. Paste into the SQL Editor
6. Click **"Run"** (or press Ctrl+Enter / Cmd+Enter)
7. ✅ Database is now ready!

---

## ✅ Step 7: Test the Email Flow

1. **Create a test job seeker account:**
   - Sign up with a real email address you control
   - Complete job seeker profile

2. **Submit an application:**
   - Browse to a job listing
   - Click "Apply Now"
   - Complete the application form
   - Submit the application

3. **Check your email:**
   - You should receive an email with subject: "Thanks for applying — [Job Title]"
   - Check spam folder if not in inbox

4. **Verify in database:**
   - Go to **Table Editor** → **applications**
   - Find your test application
   - Check that `confirmation_email_sent_at` is set to a timestamp

5. **Test idempotency:**
   - Try calling the Edge Function again with the same `applicationId`
   - It should skip sending (check logs)
   - No duplicate email should be sent

---

## 🐛 Troubleshooting

### Email Not Received

1. **Check SendGrid Activity:**
   - Go to SendGrid Dashboard → **Activity**
   - Look for your email send attempt
   - Check for any errors or bounces

2. **Check Edge Function Logs:**
   - Go to Supabase Dashboard → **Edge Functions** → **send-application-email** → **Logs**
   - Look for error messages

3. **Verify Secrets:**
   - Ensure `SENDGRID_API_KEY` and `FROM_EMAIL` are set correctly
   - Check that `FROM_EMAIL` matches your verified sender

4. **Check Spam Folder:**
   - Emails might be filtered as spam initially
   - Mark as "Not Spam" to improve deliverability

### Edge Function Errors

1. **"Application not found":**
   - Verify the `applicationId` is correct
   - Check that the application exists in the database

2. **"Email service not configured":**
   - Verify secrets are set in Supabase Dashboard
   - Check secret names match exactly: `SENDGRID_API_KEY` and `FROM_EMAIL`

3. **"Failed to send email":**
   - Check SendGrid API key is valid
   - Verify sender email is verified in SendGrid
   - Check SendGrid account limits (free tier: 100/day)

### Database Errors

1. **"Column confirmation_email_sent_at does not exist":**
   - Run the migration SQL from `add-email-tracking.sql`

2. **Permission errors:**
   - Ensure Edge Function uses service role key (automatic)
   - Check RLS policies allow service role access

---

## 📊 Monitoring

### SendGrid Dashboard

- **Activity Feed:** See all email sends, bounces, opens, clicks
- **Stats:** Track delivery rates, open rates, click rates
- **Suppressions:** Manage unsubscribes and bounces

### Supabase Edge Function Logs

- Go to **Edge Functions** → **send-application-email** → **Logs**
- View real-time logs of function executions
- Debug errors and track email sending status

---

## 🔒 Security Best Practices

1. **Never commit API keys to git:**
   - API keys are stored in Supabase secrets only
   - Never add them to `.env` files that are committed

2. **Use restricted API keys:**
   - In production, create SendGrid API keys with only "Mail Send" permission
   - Don't use full access keys unless necessary

3. **Rotate keys regularly:**
   - Update SendGrid API key in Supabase secrets periodically
   - Revoke old keys in SendGrid dashboard

4. **Monitor usage:**
   - Set up alerts in SendGrid for unusual activity
   - Monitor Edge Function logs for errors

---

## 📚 Additional Resources

- [SendGrid Documentation](https://docs.sendgrid.com/)
- [SendGrid API Reference](https://docs.sendgrid.com/api-reference)
- [Supabase Edge Functions Docs](https://supabase.com/docs/guides/functions)
- [Supabase Edge Functions Secrets](https://supabase.com/docs/guides/functions/secrets)

---

## ✅ Setup Complete!

Your email notification system is now configured. Every time a job seeker submits an application, they will automatically receive a confirmation email.

**Next Steps:**
- Test with a real application
- Monitor email delivery rates
- Customize email template if needed (edit Edge Function)
- Set up email analytics in SendGrid

---

**Questions or Issues?** Check the troubleshooting section above or review the Edge Function logs in Supabase Dashboard.

