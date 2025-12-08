// Supabase Edge Function: Send Employer Notification Email
// Notifies employer when someone applies to their job

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const LOOPS_API_URL = "https://app.loops.so/api/v1/transactional";

interface NotificationData {
  applicationId: string;
}

serve(async (req) => {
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
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { "Content-Type": "application/json" },
      });
    }

    const { applicationId }: NotificationData = await req.json();

    if (!applicationId) {
      return new Response(JSON.stringify({ error: "applicationId is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    console.log(`Processing employer notification for application ID: ${applicationId}`);

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? Deno.env.get("SUPABASE_PROJECT_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_ANON_KEY");

    if (!supabaseUrl || !supabaseServiceKey) {
      console.error("Missing Supabase environment variables");
      return new Response(JSON.stringify({ error: "Server configuration error" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch application with job and applicant details
    const { data: application, error: fetchError } = await supabase
      .from("applications")
      .select(`
        id,
        jobs!inner (
          id,
          title,
          employer_id,
          employers!inner (
            id,
            company_name,
            user_id
          )
        ),
        job_seekers!inner (
          id,
          full_name,
          user_id
        )
      `)
      .eq("id", applicationId)
      .single();

    if (fetchError || !application) {
      console.error("Error fetching application:", fetchError);
      return new Response(JSON.stringify({ error: "Application not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    const appData = application as any;
    const employerUserId = appData.jobs.employers.user_id;
    const applicantName = appData.job_seekers.full_name;
    const jobTitle = appData.jobs.title;
    const companyName = appData.jobs.employers.company_name;

    // Get employer email
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("email")
      .eq("id", employerUserId)
      .single();

    if (profileError || !profile) {
      console.error("Error fetching employer profile:", profileError);
      return new Response(JSON.stringify({ error: "Employer profile not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    const loopsApiKey = Deno.env.get("LOOPS_API_KEY");
    const fromEmail = Deno.env.get("FROM_EMAIL") || "[email protected]";

    if (!loopsApiKey) {
      console.error("Missing Loops API key");
      return new Response(JSON.stringify({ error: "Email service not configured" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    const employerEmail = profile.email;
    const subject = `New Application: ${applicantName} applied for ${jobTitle}`;
    
    const htmlBody = `
      <p>Hello,</p>
      <p>You have received a new application for the position <strong>${jobTitle}</strong> at <strong>${companyName}</strong>.</p>
      <p><strong>Applicant:</strong> ${applicantName}</p>
      <p>Please log in to your HijrahJobs dashboard to review the application and applicant profile.</p>
      <p>— HijrahJobs</p>
    `;

    const textBody = `Hello,\n\nYou have received a new application for the position ${jobTitle} at ${companyName}.\n\nApplicant: ${applicantName}\n\nPlease log in to your HijrahJobs dashboard to review the application.\n\n— HijrahJobs`;

    // Send email via Loops API
    const loopsResponse = await fetch(LOOPS_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${loopsApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        transactionalId: "employer-notification",
        email: employerEmail,
        dataVariables: {
          applicantName: applicantName,
          jobTitle: jobTitle,
          companyName: companyName,
        },
        subject: subject,
        htmlBody: htmlBody,
        textBody: textBody,
        from: fromEmail,
      }),
    });

    if (!loopsResponse.ok) {
      const errorText = await loopsResponse.text();
      console.error("Loops API error:", loopsResponse.status, errorText);
      return new Response(JSON.stringify({ error: "Failed to send email", details: errorText }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    console.log(`Employer notification sent successfully to ${employerEmail} for application ${applicationId}`);

    return new Response(JSON.stringify({ ok: true, message: "Notification email sent successfully" }), {
      status: 200,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
    });
  } catch (error) {
    console.error("Unexpected error:", error);
    return new Response(JSON.stringify({ error: "Internal server error", message: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});

