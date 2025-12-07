// Supabase Edge Function: Send Application Confirmation Email
// This function sends a "Thanks for applying" email to job seekers when they submit an application

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SENDGRID_API_URL = "https://api.sendgrid.com/v3/mail/send";

interface EmailData {
  applicationId: string;
}

interface ApplicationData {
  id: string;
  confirmation_email_sent_at: string | null;
  job_seekers: {
    full_name: string;
    user_id: string;
  };
  profiles: {
    email: string;
  };
  jobs: {
    title: string;
    employer_id: string;
  };
  employers: {
    company_name: string;
  };
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST",
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      },
    });
  }

  try {
    // Only allow POST requests
    if (req.method !== "POST") {
      return new Response(
        JSON.stringify({ error: "Method not allowed" }),
        {
          status: 405,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Parse request body
    const { applicationId }: EmailData = await req.json();

    if (!applicationId) {
      return new Response(
        JSON.stringify({ error: "applicationId is required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    console.log(`Processing email for application ID: ${applicationId}`);

    // Initialize Supabase client with service role key
    // These are automatically available in Supabase Edge Functions
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? Deno.env.get("SUPABASE_PROJECT_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_ANON_KEY");

    if (!supabaseUrl || !supabaseServiceKey) {
      console.error("Missing Supabase environment variables");
      console.error("Available env vars:", Object.keys(Deno.env.toObject()));
      return new Response(
        JSON.stringify({ error: "Server configuration error" }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch application data with all necessary joins
    const { data: application, error: fetchError } = await supabase
      .from("applications")
      .select(`
        id,
        confirmation_email_sent_at,
        job_seekers!inner (
          full_name,
          user_id
        ),
        jobs!inner (
          title,
          employer_id
        )
      `)
      .eq("id", applicationId)
      .single();

    if (fetchError || !application) {
      console.error("Error fetching application:", fetchError);
      return new Response(
        JSON.stringify({ error: "Application not found" }),
        {
          status: 404,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Check idempotency: if email already sent, skip
    if (application.confirmation_email_sent_at) {
      console.log(`Email already sent for application ${applicationId} at ${application.confirmation_email_sent_at}`);
      return new Response(
        JSON.stringify({ 
          ok: true, 
          message: "Email already sent",
          skipped: true 
        }),
        {
          status: 200,
          headers: { 
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
          },
        }
      );
    }

    const appData = application as unknown as ApplicationData;

    // Get applicant email from profiles table
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("email")
      .eq("id", appData.job_seekers.user_id)
      .single();

    if (profileError || !profile) {
      console.error("Error fetching profile:", profileError);
      return new Response(
        JSON.stringify({ error: "Applicant profile not found" }),
        {
          status: 404,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Get company name from employers table
    const { data: employer, error: employerError } = await supabase
      .from("employers")
      .select("company_name")
      .eq("id", appData.jobs.employer_id)
      .single();

    if (employerError || !employer) {
      console.error("Error fetching employer:", employerError);
      return new Response(
        JSON.stringify({ error: "Employer not found" }),
        {
          status: 404,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Extract data for email
    const applicantName = appData.job_seekers.full_name || "Applicant";
    const applicantEmail = profile.email;
    const jobTitle = appData.jobs.title;
    const companyName = employer.company_name;

    // Get SendGrid API key and from email from environment
    const sendgridApiKey = Deno.env.get("SENDGRID_API_KEY");
    const fromEmail = Deno.env.get("FROM_EMAIL");

    if (!sendgridApiKey || !fromEmail) {
      console.error("Missing SendGrid configuration");
      return new Response(
        JSON.stringify({ error: "Email service not configured" }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Prepare email content
    const firstName = applicantName.split(" ")[0] || applicantName;
    const subject = `Thanks for applying — ${jobTitle}`;
    const textBody = `Hi ${firstName},\n\nThank you for applying for ${jobTitle} at ${companyName}. We've received your application and the employer will contact you shortly.\n\n— HijrahJobs`;
    const htmlBody = `<p>Hi ${firstName},</p><p>Thank you for applying for <strong>${jobTitle}</strong> at <strong>${companyName}</strong>. We've received your application and the employer will contact you shortly.</p><p>— HijrahJobs</p>`;

    // Send email via SendGrid API
    const sendgridResponse = await fetch(SENDGRID_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${sendgridApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        personalizations: [
          {
            to: [{ email: applicantEmail }],
          },
        ],
        from: { email: fromEmail },
        subject: subject,
        content: [
          {
            type: "text/plain",
            value: textBody,
          },
          {
            type: "text/html",
            value: htmlBody,
          },
        ],
      }),
    });

    if (!sendgridResponse.ok) {
      const errorText = await sendgridResponse.text();
      console.error("SendGrid API error:", sendgridResponse.status, errorText);
      return new Response(
        JSON.stringify({ 
          error: "Failed to send email",
          details: errorText 
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Update application to mark email as sent (idempotency)
    const { error: updateError } = await supabase
      .from("applications")
      .update({ confirmation_email_sent_at: new Date().toISOString() })
      .eq("id", applicationId);

    if (updateError) {
      console.error("Error updating application:", updateError);
      // Email was sent but we couldn't update the record - log for manual review
      // Still return success since email was sent
    }

    console.log(`Email sent successfully to ${applicantEmail} for application ${applicationId}`);

    return new Response(
      JSON.stringify({ 
        ok: true,
        message: "Email sent successfully" 
      }),
      {
        status: 200,
        headers: { 
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  } catch (error) {
    console.error("Unexpected error:", error);
    return new Response(
      JSON.stringify({ 
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error"
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
});

