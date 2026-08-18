export type ApplicationStatus = 'pending' | 'in_progress' | 'submitted' | 'failed' | 'manual_action_required';

export interface Job {
  id: string;
  title: string;
  company: string;
  logo: string;
  location: string;
  salary: string;
  schedule: string;
  workplace: string;
  posted: string;
  match: number;
  description: string;
  tags: string[];
  easyApply: boolean;
  status?: ApplicationStatus;
}
