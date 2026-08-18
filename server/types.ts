export type ApplicationStatus = 'pending' | 'in_progress' | 'submitted' | 'failed' | 'manual_action_required';

export interface CandidateProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  resumePath: string;
  workAuthorization: boolean;
  sponsorshipRequired: boolean;
  yearsExperience: number;
  preferences: {
    queries: string[];
    locations: string[];
    remoteOnly: boolean;
    salaryMinimum?: number;
  };
}

export interface JobTarget {
  id?: number;
  indeedJobKey: string;
  title: string;
  company: string;
  url: string;
  status: ApplicationStatus;
  lastError?: string | null;
  currentStep?: string | null;
  attempts?: number;
}
