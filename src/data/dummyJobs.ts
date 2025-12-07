/**
 * DUMMY JOBS DATA
 * Sample jobs for UI development (Phases 6-9)
 * Will be replaced with real database data in Phase 10
 */

export interface Job {
  id: number;
  title: string;
  company: string;
  companyLogo: string;
  location: string;
  country: string;
  jobType: string;
  category: string;
  salaryMin: number;
  salaryMax: number;
  currency: string;
  salaryPeriod: string;
  visaSponsorship: boolean;
  remote: boolean;
  postedDate: string;
  
  // Hijrah-specific
  islamicEnvironmentRating: number;
  prayerFacilities: boolean;
  hijabFriendly: boolean;
  halalFood: boolean;
  
  // Description
  roleDescription: string;
  responsibilities: string;
  requirements: string;
  
  // Application
  applicationEmail: string;
}

export const dummyJobs: Job[] = [
  {
    id: 1,
    title: 'Senior Software Engineer',
    company: 'Tech Solutions Dubai',
    companyLogo: '🏢',
    location: 'Dubai',
    country: 'UAE',
    jobType: 'Full-time',
    category: 'Technology',
    salaryMin: 80000,
    salaryMax: 120000,
    currency: 'AED',
    salaryPeriod: 'yearly',
    visaSponsorship: true,
    remote: false,
    postedDate: '2 days ago',
    islamicEnvironmentRating: 5,
    prayerFacilities: true,
    hijabFriendly: true,
    halalFood: true,
    roleDescription: 'We are seeking an experienced Senior Software Engineer to join our growing team in Dubai. You will work on cutting-edge projects and lead development initiatives.',
    responsibilities: '• Lead software development projects\n• Mentor junior developers\n• Design scalable architectures\n• Collaborate with product teams',
    requirements: '• 5+ years of software development experience\n• Strong knowledge of React, Node.js, and TypeScript\n• Experience with cloud platforms (AWS/Azure)\n• Excellent communication skills',
    applicationEmail: 'careers@techsolutions.ae'
  },
  {
    id: 2,
    title: 'Marketing Manager',
    company: 'Islamic Finance Group',
    companyLogo: '🏦',
    location: 'Kuala Lumpur',
    country: 'Malaysia',
    jobType: 'Full-time',
    category: 'Marketing',
    salaryMin: 60000,
    salaryMax: 85000,
    currency: 'MYR',
    salaryPeriod: 'yearly',
    visaSponsorship: true,
    remote: true,
    postedDate: '1 week ago',
    islamicEnvironmentRating: 5,
    prayerFacilities: true,
    hijabFriendly: true,
    halalFood: true,
    roleDescription: 'Lead our marketing initiatives in the Islamic finance sector. This is a unique opportunity to work in a fully Shariah-compliant environment.',
    responsibilities: '• Develop marketing strategies\n• Manage social media presence\n• Create content for campaigns\n• Analyze market trends',
    requirements: '• 3+ years in marketing\n• Experience in finance sector preferred\n• Strong written and verbal communication\n• Understanding of Islamic finance principles',
    applicationEmail: 'hr@islamicfinance.my'
  },
  {
    id: 3,
    title: 'Civil Engineer',
    company: 'Construction Corp Qatar',
    companyLogo: '🏗️',
    location: 'Doha',
    country: 'Qatar',
    jobType: 'Full-time',
    category: 'Engineering',
    salaryMin: 15000,
    salaryMax: 22000,
    currency: 'QAR',
    salaryPeriod: 'monthly',
    visaSponsorship: true,
    remote: false,
    postedDate: '3 days ago',
    islamicEnvironmentRating: 4,
    prayerFacilities: true,
    hijabFriendly: true,
    halalFood: true,
    roleDescription: 'Join our team working on major infrastructure projects in Qatar. Exciting opportunity for growth and development.',
    responsibilities: '• Oversee construction projects\n• Ensure quality standards\n• Manage project timelines\n• Coordinate with contractors',
    requirements: '• Bachelor\'s degree in Civil Engineering\n• 5+ years of experience\n• PMP certification preferred\n• Knowledge of Qatari building codes',
    applicationEmail: 'jobs@constructionqatar.qa'
  },
  {
    id: 4,
    title: 'Medical Doctor - General Practice',
    company: 'Riyadh Medical Center',
    companyLogo: '🏥',
    location: 'Riyadh',
    country: 'Saudi Arabia',
    jobType: 'Full-time',
    category: 'Healthcare',
    salaryMin: 25000,
    salaryMax: 35000,
    currency: 'SAR',
    salaryPeriod: 'monthly',
    visaSponsorship: true,
    remote: false,
    postedDate: '5 days ago',
    islamicEnvironmentRating: 5,
    prayerFacilities: true,
    hijabFriendly: true,
    halalFood: true,
    roleDescription: 'Seeking a qualified General Practitioner to join our modern medical facility in Riyadh. Excellent benefits package including housing.',
    responsibilities: '• Provide primary healthcare services\n• Diagnose and treat patients\n• Maintain medical records\n• Collaborate with specialists',
    requirements: '• Medical degree (MBBS/MD)\n• Valid medical license\n• 3+ years of GP experience\n• Good Arabic language skills preferred',
    applicationEmail: 'recruitment@riyadhmedical.sa'
  },
  {
    id: 5,
    title: 'English Teacher',
    company: 'International Islamic School',
    companyLogo: '🎓',
    location: 'Istanbul',
    country: 'Turkey',
    jobType: 'Full-time',
    category: 'Education',
    salaryMin: 3000,
    salaryMax: 4500,
    currency: 'USD',
    salaryPeriod: 'monthly',
    visaSponsorship: true,
    remote: false,
    postedDate: '1 day ago',
    islamicEnvironmentRating: 5,
    prayerFacilities: true,
    hijabFriendly: true,
    halalFood: true,
    roleDescription: 'Teach English to students in a nurturing Islamic environment. Beautiful location in Istanbul with excellent cultural opportunities.',
    responsibilities: '• Teach English language courses\n• Develop lesson plans\n• Assess student progress\n• Participate in school activities',
    requirements: '• Bachelor\'s degree in Education or related field\n• TEFL/TESOL certification\n• 2+ years teaching experience\n• Native or near-native English proficiency',
    applicationEmail: 'teachers@iischool.tr'
  },
  {
    id: 6,
    title: 'Data Analyst',
    company: 'E-Commerce Solutions',
    companyLogo: '📊',
    location: 'Jakarta',
    country: 'Indonesia',
    jobType: 'Full-time',
    category: 'Technology',
    salaryMin: 120000000,
    salaryMax: 180000000,
    currency: 'IDR',
    salaryPeriod: 'yearly',
    visaSponsorship: false,
    remote: true,
    postedDate: '4 days ago',
    islamicEnvironmentRating: 4,
    prayerFacilities: true,
    hijabFriendly: true,
    halalFood: true,
    roleDescription: 'Analyze data to drive business decisions in our fast-growing e-commerce company. Remote work with flexible hours.',
    responsibilities: '• Analyze sales and customer data\n• Create reports and dashboards\n• Identify trends and insights\n• Support business intelligence initiatives',
    requirements: '• Bachelor\'s degree in relevant field\n• 2+ years of data analysis experience\n• Proficiency in SQL, Python, and Excel\n• Strong analytical skills',
    applicationEmail: 'careers@ecommerce.id'
  }
];

