import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://zxqoswaexljgnybdmkrd.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp4cW9zd2FleGxqZ255YmRta3JkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc1NDMzNDUsImV4cCI6MjA4MzExOTM0NX0.xHdJwA2KScTGXQIhdnih96dL0qybWrRbTWfZAMhwHjo';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  user_id: string;
  email: string;
  role: 'founder' | 'builder' | 'admin';
  status: 'active' | 'banned' | 'pending';
  full_name: string | null;
  bio: string | null;
  timezone: string | null;
  languages: string[] | null;
  links: Record<string, string> | null;
  industries: string[] | null;
  values: string[] | null;
  skills: string[] | null;
  avatar_url: string | null;
  onboarding_completed: boolean;
  created_at: string;
};

export type Idea = {
  id: string;
  founder_user_id: string;
  title: string;
  problem: string | null;
  solution: string | null;
  stage: 'idea' | 'mvp' | 'growth' | 'scale';
  looking_for: string[] | null;
  equity_range: string | null;
  status: 'active' | 'paused' | 'deleted';
  created_at: string;
  founder?: Profile;
  compatibilityScore?: number;
};

export type Match = {
  id: string;
  user_a_id: string;
  user_b_id: string;
  context_type: string | null;
  context_id: string | null;
  status: 'active' | 'archived';
  created_at: string;
  other_user?: Profile;
  last_message?: Message;
};

export type Message = {
  id: string;
  match_id: string;
  sender_id: string;
  body: string;
  status: 'sent' | 'delivered' | 'read';
  created_at: string;
};
