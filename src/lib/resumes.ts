/**
 * RESUME UTILITIES
 * Functions for fetching and accessing job seeker resumes
 */

import { supabase } from './supabase';

/**
 * Get resume URL for a job seeker
 * @param jobSeekerId - The ID of the job seeker
 * @returns The resume URL from the database, or null if not found
 */
export async function getResumeUrl(jobSeekerId: string): Promise<string | null> {
  try {
    const { data, error } = await supabase
      .from('job_seekers')
      .select('resume_url')
      .eq('id', jobSeekerId)
      .single();

    if (error) {
      console.error('Error fetching resume URL:', error);
      return null;
    }

    return data?.resume_url || null;
  } catch (error) {
    console.error('Error in getResumeUrl:', error);
    return null;
  }
}

/**
 * Generate a signed URL for a private resume file
 * Signed URLs are temporary and allow access to private storage files
 * @param resumePath - The path to the resume file in storage (e.g., 'user-id/resume.pdf' or 'resumes/user-id/resume.pdf')
 * @param expiresIn - Expiration time in seconds (default: 3600 = 1 hour)
 * @returns A signed URL that can be used to download/view the resume, or null if error
 */
export async function getSignedResumeUrl(
  resumePath: string,
  expiresIn: number = 3600
): Promise<string | null> {
  try {
    if (!resumePath || resumePath.trim() === '') {
      console.warn('Empty resume path provided');
      return null;
    }

    // The bucket name is always 'resumes'
    const bucketName = 'resumes';
    
    // Extract the file path - remove bucket name if present
    // resumePath can be: 'user-id/resume.pdf' or 'resumes/user-id/resume.pdf'
    let filePath = resumePath.trim();
    
    // If path starts with 'resumes/', remove it
    if (filePath.startsWith('resumes/')) {
      filePath = filePath.substring(8); // Remove 'resumes/' prefix
    }
    
    // Remove leading slash if present
    if (filePath.startsWith('/')) {
      filePath = filePath.substring(1);
    }

    if (!filePath || filePath === '') {
      console.error('Invalid file path after processing:', resumePath);
      return null;
    }

    console.log('Creating signed URL for:', { bucketName, filePath, originalPath: resumePath });

    const { data, error } = await supabase.storage
      .from(bucketName)
      .createSignedUrl(filePath, expiresIn);

    if (error) {
      console.error('Error creating signed URL:', error);
      console.error('Error details:', {
        message: error.message,
        statusCode: (error as any).statusCode,
        error: (error as any).error
      });
      return null;
    }

    if (!data?.signedUrl) {
      console.error('No signed URL returned from Supabase');
      return null;
    }

    console.log('Successfully created signed URL');
    return data.signedUrl;
  } catch (error: any) {
    console.error('Error in getSignedResumeUrl:', error);
    console.error('Error details:', {
      message: error?.message,
      stack: error?.stack
    });
    return null;
  }
}

/**
 * Download resume for a job seeker
 * This function fetches the resume URL and generates a signed URL if needed
 * @param jobSeekerId - The ID of the job seeker
 * @returns A signed URL to download the resume, or null if not found
 * @throws Error with specific message if there's an access issue
 */
export async function downloadResume(jobSeekerId: string): Promise<string | null> {
  try {
    if (!jobSeekerId || jobSeekerId.trim() === '') {
      console.warn('Empty job seeker ID provided');
      return null;
    }

    // Get the resume URL from the database
    const resumeUrl = await getResumeUrl(jobSeekerId);
    
    if (!resumeUrl || resumeUrl.trim() === '') {
      console.warn('No resume URL found in database for job seeker:', jobSeekerId);
      return null;
    }

    console.log('Resume URL from database:', resumeUrl);

    // If the URL is already a full URL (public), return it
    if (resumeUrl.startsWith('http://') || resumeUrl.startsWith('https://')) {
      console.log('Resume is a public URL, returning directly');
      return resumeUrl;
    }

    // Otherwise, it's a storage path - generate a signed URL
    console.log('Generating signed URL for storage path');
    const signedUrl = await getSignedResumeUrl(resumeUrl);
    
    if (!signedUrl) {
      console.error('Failed to generate signed URL for resume path:', resumeUrl);
      throw new Error('Unable to generate download link. The resume file may not exist in storage or there may be a permission issue.');
    }

    return signedUrl;
  } catch (error: any) {
    console.error('Error in downloadResume:', error);
    // Re-throw if it's already an Error with a message
    if (error instanceof Error && error.message) {
      throw error;
    }
    // Otherwise return null for unknown errors
    return null;
  }
}

/**
 * View resume in a new browser tab
 * This is a convenience function that opens the resume URL in a new tab
 * @param jobSeekerId - The ID of the job seeker
 */
export async function viewResume(jobSeekerId: string): Promise<void> {
  const resumeUrl = await downloadResume(jobSeekerId);
  if (resumeUrl) {
    window.open(resumeUrl, '_blank', 'noopener,noreferrer');
  } else {
    throw new Error('Resume not found');
  }
}

/**
 * Get application with job seeker resume information
 * This is a helper function for employers to get all application data including resume
 * @param applicationId - The ID of the application
 * @returns Application data with job seeker info including resume URL
 */
export async function getApplicationWithResume(applicationId: string) {
  try {
    const { data, error } = await supabase
      .from('applications')
      .select(`
        *,
        job_seekers (
          id,
          full_name,
          resume_url,
          current_title,
          years_of_experience,
          skills,
          email:profiles!job_seekers_user_id_fkey(email)
        )
      `)
      .eq('id', applicationId)
      .single();

    if (error) {
      console.error('Error fetching application:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error in getApplicationWithResume:', error);
    return null;
  }
}

/**
 * Get all applications for an employer's jobs
 * This fetches all applications for jobs posted by the current employer
 * @param employerUserId - The user ID of the employer
 * @returns Array of applications with job seeker information
 */
export async function getEmployerApplications(employerUserId: string) {
  try {
    console.log('Fetching applications for employer user:', employerUserId);
    
    // First, get the employer's ID
    const { data: employer, error: employerError } = await supabase
      .from('employers')
      .select('id')
      .eq('user_id', employerUserId)
      .single();

    if (employerError || !employer) {
      console.error('Error fetching employer:', employerError);
      console.error('Employer error details:', {
        message: employerError?.message,
        code: employerError?.code,
        details: employerError?.details,
        hint: employerError?.hint
      });
      return [];
    }

    console.log('Found employer ID:', employer.id);

    // Get all jobs for this employer
    const { data: jobs, error: jobsError } = await supabase
      .from('jobs')
      .select('id')
      .eq('employer_id', employer.id);

    if (jobsError) {
      console.error('Error fetching jobs:', jobsError);
      console.error('Jobs error details:', {
        message: jobsError?.message,
        code: jobsError?.code,
        details: jobsError?.details,
        hint: jobsError?.hint
      });
      return [];
    }

    if (!jobs || jobs.length === 0) {
      console.log('No jobs found for employer');
      return [];
    }

    console.log('Found jobs:', jobs.length, 'jobs');
    const jobIds = jobs.map(job => job.id);
    console.log('Job IDs:', jobIds);

    // Get all applications for these jobs
    // IMPORTANT: resume_url is explicitly selected from job_seekers so employers can view resumes
    // Note: RLS policies must allow employers to view job_seekers data for applicants
    console.log('Fetching applications with job_seekers data including resume_url...');
    const { data: applications, error: applicationsError } = await supabase
      .from('applications')
      .select(`
        *,
        job_seekers (
          id,
          full_name,
          resume_url,
          current_title,
          years_of_experience,
          skills,
          phone,
          current_location,
          user_id
        ),
        jobs (
          id,
          title
        )
      `)
      .in('job_id', jobIds)
      .order('created_at', { ascending: false });
    
    if (applicationsError) {
      console.error('Error fetching applications:', applicationsError);
      console.error('Applications error details:', {
        message: applicationsError?.message,
        code: applicationsError?.code,
        details: applicationsError?.details,
        hint: applicationsError?.hint
      });
      
      // Check if it's an RLS/permission error
      if (applicationsError?.code === '42501' || applicationsError?.message?.includes('permission')) {
        console.error('RLS Policy Error: Employer may not have permission to view applications.');
        console.error('Please run the supabase-resume-policies.sql script in Supabase SQL Editor.');
        console.error('This script adds policies allowing employers to view applicant data.');
      }
      
      return [];
    }

    console.log('Found applications:', applications?.length || 0);

    // If applications exist but job_seekers data is missing, fetch it separately
    // This handles cases where RLS blocks the join but allows direct queries
    if (applications && applications.length > 0) {
      const applicationsNeedingSeekerData = applications.filter((app: any) => 
        !app.job_seekers || !app.job_seekers.id
      );

      if (applicationsNeedingSeekerData.length > 0) {
        console.log(`Fetching job seeker data separately for ${applicationsNeedingSeekerData.length} applications...`);
        
        // Get unique job seeker IDs
        const jobSeekerIds = applicationsNeedingSeekerData
          .map((app: any) => app.job_seeker_id)
          .filter((id: string) => id);

        if (jobSeekerIds.length > 0) {
          // Fetch all job seekers at once (more efficient)
          // This query will work if RLS policy "Employers can view applicant profiles" exists
          const { data: jobSeekersData, error: seekersError } = await supabase
            .from('job_seekers')
            .select('id, full_name, resume_url, current_title, years_of_experience, skills, phone, current_location, user_id')
            .in('id', jobSeekerIds);

          if (!seekersError && jobSeekersData) {
            // Create a map for quick lookup
            const seekerMap = new Map(jobSeekersData.map((seeker: any) => [seeker.id, seeker]));
            
            // Attach job seeker data to applications
            applicationsNeedingSeekerData.forEach((app: any) => {
              if (app.job_seeker_id && seekerMap.has(app.job_seeker_id)) {
                app.job_seekers = seekerMap.get(app.job_seeker_id);
                console.log(`Attached job seeker data to application ${app.id}`);
              }
            });
          } else {
            console.error('Error fetching job seekers separately:', seekersError);
            if (seekersError?.code === '42501' || seekersError?.message?.includes('permission')) {
              console.error('========================================');
              console.error('RLS POLICY ERROR DETECTED');
              console.error('========================================');
              console.error('Employers cannot view job seeker data due to missing RLS policies.');
              console.error('');
              console.error('SOLUTION: Run the following SQL script in Supabase SQL Editor:');
              console.error('File: supabase-resume-policies.sql');
              console.error('');
              console.error('This script adds policies that allow employers to view:');
              console.error('- Applicant names (full_name)');
              console.error('- Applicant contact info (phone, email)');
              console.error('- Applicant skills and experience');
              console.error('- Applicant resume URLs');
              console.error('========================================');
            }
          }
        }
      }

      // Log resume_url for each application to debug
      console.log('Applications with job_seekers data:');
      applications.forEach((app: any, index: number) => {
        const seeker = app.job_seekers;
        console.log(`Application ${index + 1}:`, {
          applicationId: app.id,
          jobSeekerId: seeker?.id || app.job_seeker_id || 'MISSING',
          jobSeekerName: seeker?.full_name || 'MISSING',
          resume_url: seeker?.resume_url || 'MISSING',
          hasResumeUrl: !!seeker?.resume_url,
          hasSeekerData: !!seeker
        });
      });

      // Fetch emails from profiles for all job seekers at once (more efficient)
      const userIds = applications
        .map((app: any) => app.job_seekers?.user_id)
        .filter((id: string) => id);

      if (userIds.length > 0) {
        console.log(`Fetching emails for ${userIds.length} applicants...`);
        const { data: profiles, error: profilesError } = await supabase
          .from('profiles')
          .select('id, email')
          .in('id', userIds);

        if (profilesError) {
          console.error('Error fetching applicant emails:', profilesError);
          if (profilesError.code === '42501' || profilesError.message?.includes('permission')) {
            console.error('========================================');
            console.error('RLS POLICY ERROR: Cannot fetch applicant emails');
            console.error('========================================');
            console.error('The RLS policy "Employers can view applicant emails" may not exist.');
            console.error('Please run the updated fix-employer-view-applicants.sql script');
            console.error('which includes Step 4: Allow employers to view applicant emails');
            console.error('========================================');
          }
        } else if (profiles) {
          // Create a map for quick lookup
          const emailMap = new Map(profiles.map((p: any) => [p.id, p.email]));
          
          // Attach emails to applications
          applications.forEach((app: any) => {
            if (app.job_seekers?.user_id && emailMap.has(app.job_seekers.user_id)) {
              app.job_seekers.email = emailMap.get(app.job_seekers.user_id);
              console.log(`Attached email to application ${app.id}: ${app.job_seekers.email}`);
            } else if (app.job_seekers?.user_id) {
              console.warn(`No email found for user_id: ${app.job_seekers.user_id} in application ${app.id}`);
            }
          });
          
          console.log(`Successfully fetched ${profiles.length} emails`);
        }
      }
    }

    return applications || [];
  } catch (error: any) {
    console.error('Error in getEmployerApplications:', error);
    console.error('Error details:', {
      message: error?.message,
      stack: error?.stack
    });
    return [];
  }
}

