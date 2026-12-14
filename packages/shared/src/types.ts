/* ============================================================
   SHARED TYPES
   Tipos compartilhados entre web e design system
   ============================================================ */

/* ---- ENUMS ---- */
export type UserRole = 'student' | 'admin';
export type StudentStatus = 'pending' | 'active' | 'suspended' | 'cancelled';
export type ExerciseLevel = 'Iniciante' | 'Intermediário' | 'Avançado';
export type ExerciseCategory = 'Respiração' | 'Vocalizes' | 'Afinação' | 'Ressonância' | 'Apoio' | 'Interpretação' | 'Aquecimento';
export type SubscriptionStatus = 'active' | 'past_due' | 'canceled' | 'incomplete' | 'trialing';
export type ReminderType = 'global' | 'individual';
export type ReminderPriority = 'low' | 'normal' | 'high';
export type VideoProvider = 'cloudflare_stream' | 'youtube' | 'vimeo' | 'supabase';

/* ---- BASE ENTITIES ---- */

export interface BaseEntity {
  id: string;
  created_at: string;
  updated_at: string;
}

export interface UserProfile extends BaseEntity {
  id: string; // UUID from auth.users
  role: UserRole;
  full_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  birth_date: string | null;
}

export interface Student extends BaseEntity {
  id: string; // UUID from auth.users
  profile_id: string;
  status: StudentStatus;
  teacher_notes: string | null;
  goals: string[];
  preferred_schedule: Record<string, any> | null;
  last_login_at: string | null;
  login_count: number;
  approved_at: string | null;
  approved_by: string | null;
}

/* ---- EXERCISES ---- */

export interface ExerciseMaterial extends BaseEntity {
  id: string;
  exercise_id: string;
  name: string;
  file_url: string;
  file_size_bytes: number | null;
  mime_type: string | null;
  sort_order: number;
}

export interface Exercise extends BaseEntity {
  id: string;
  title: string;
  category: ExerciseCategory;
  level: ExerciseLevel;
  description: string;
  reps: number;
  duration_minutes: number;
  video_url: string | null;
  video_provider: VideoProvider | null;
  video_thumbnail_url: string | null;
  audio_url: string | null;
  audio_duration_seconds: number | null;
  tags: string[];
  is_active: boolean;
  sort_order: number;
  created_by: string;
  published_at: string | null;
  materials?: ExerciseMaterial[];
}

export interface ExerciseWithAssignment extends Exercise {
  my_assignment?: ExerciseAssignment;
}

export interface ExerciseAssignment extends BaseEntity {
  id: string;
  student_id: string;
  exercise_id: string;
  assigned_by: string;
  assigned_at: string;
  due_date: string | null;
  is_completed: boolean;
  completed_at: string | null;
  completion_notes: string | null;
  exercise?: Exercise;
  student?: UserProfile;
}

/* ---- PRACTICE LOGS ---- */

export interface PracticeLog extends BaseEntity {
  id: string;
  student_id: string;
  exercise_id: string;
  assignment_id: string | null;
  started_at: string;
  ended_at: string | null;
  duration_seconds: number | null;
  reps_completed: number | null;
  video_watched_seconds: number | null;
  audio_played_seconds: number | null;
  notes: string | null;
  rating: number | null;
  exercise?: Exercise;
}

/* ---- REMINDERS ---- */

export interface Reminder extends BaseEntity {
  id: string;
  title: string;
  message: string;
  type: ReminderType;
  priority: ReminderPriority;
  target_student_id: string | null;
  created_by: string;
  scheduled_for: string;
  sent_at: string | null;
  is_read: boolean;
  read_at: string | null;
  metadata: Record<string, any>;
}

/* ---- SUBSCRIPTIONS ---- */

export interface Subscription extends BaseEntity {
  id: string;
  student_id: string;
  stripe_customer_id: string;
  stripe_subscription_id: string | null;
  stripe_price_id: string | null;
  status: SubscriptionStatus;
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  canceled_at: string | null;
  trial_start: string | null;
  trial_end: string | null;
  metadata: Record<string, any>;
}

/* ---- PROGRESS SUMMARY ---- */

export interface StudentProgress {
  total_exercises: number;
  completed_exercises: number;
  completion_rate: number;
  total_practice_minutes: number;
  total_reps: number;
  average_rating: number;
  streak_days: number;
  category_progress: Record<string, {
    total: number;
    completed: number;
    minutes: number;
  }>;
}

/* ---- API RESPONSES ---- */

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

export interface ApiError {
  error: string;
  message?: string;
  code?: string;
}

export interface ApiSuccess<T> {
  data: T;
  message?: string;
}

/* ---- FORM TYPES ---- */

export interface CreateExerciseInput {
  title: string;
  category: ExerciseCategory;
  level: ExerciseLevel;
  description: string;
  reps: number;
  duration_minutes: number;
  video_url?: string;
  video_provider?: VideoProvider;
  audio_url?: string;
  tags?: string[];
  materials?: Array<{
    name: string;
    url: string;
  }>;
}

export interface UpdateExerciseInput extends Partial<CreateExerciseInput> {
  is_active?: boolean;
}

export interface CreateAssignmentInput {
  student_ids: string[];
  exercise_ids: string[];
  due_date?: string;
}

export interface CreateReminderInput {
  title: string;
  message: string;
  type: ReminderType;
  target_student_id?: string;
  priority?: ReminderPriority;
  scheduled_for?: string;
  metadata?: Record<string, any>;
}

export interface PracticeLogInput {
  exercise_id: string;
  assignment_id?: string;
  duration_seconds?: number;
  reps_completed?: number;
  video_watched_seconds?: number;
  audio_played_seconds?: number;
  notes?: string;
  rating?: number;
}

/* ---- UTILITY TYPES ---- */

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type RequireAtLeastOne<T, Keys extends keyof T = keyof T> =
  Pick<T, Exclude<keyof T, Keys>> &
  { [K in Keys]-?: Required<Pick<T, K>> & Partial<Pick<T, Exclude<Keys, K>>> }[Keys];

export type Nullable<T> = T | null;

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;