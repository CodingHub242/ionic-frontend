export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'worker';
  phone?: string;
  avatar?: string;
  is_active: boolean;
  sites?: Site[];
  created_at: string;
  updated_at: string;
}

export interface Site {
  id: number;
  name: string;
  address: string;
  city: string;
  state?: string;
  zip_code?: string;
  latitude?: number;
  longitude?: number;
  status: 'active' | 'on_hold' | 'completed';
  start_date: string;
  expected_end_date?: string;
  actual_end_date?: string;
  description?: string;
  image?: string;
  users?: User[];
  today_attendance?: number;
  created_at: string;
  updated_at: string;
  today_photos_count?: number;
  today_materials_count?: number;
}

export interface Attendance {
  id: number;
  site_id: number;
  user_id: number;
  checked_by_user_id?: number;
  check_in: string;
  check_out?: string;
  hours_worked?: number;
  check_in_latitude?: number;
  check_in_longitude?: number;
  check_out_latitude?: number;
  check_out_longitude?: number;
  notes?: string;
  date: string;
  user?: User;
  site?: Site;
  checked_by_user?: User;
  created_at: string;
  updated_at: string;
}

export interface Material {
  id: number;
  name: string;
  unit: string;
  category?: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface MaterialLog {
  id: number;
  site_id: number;
  material_id: number;
  user_id: number;
  quantity: number;
  type: 'received' | 'used' | 'returned' | 'wasted';
  notes?: string;
  supplier?: string;
  invoice_number?: string;
  date: string;
  material?: Material;
  user?: User;
  site?: Site;
  created_at: string;
  updated_at: string;
}

export interface ProgressPhoto {
  id: number;
  site_id: number;
  user_id: number;
  file_path: string;
  thumbnail_path?: string;
  caption?: string;
  category?: string;
  latitude?: number;
  longitude?: number;
  date: string;
  url?: string;
  thumbnail_url?: string;
  user?: User;
  site?: Site;
  created_at: string;
  updated_at: string;
}

export interface DailyReport {
  id: number;
  site_id: number;
  generated_by: number;
  date: string;
  ai_summary?: string;
  attendance_summary?: AttendanceSummary;
  materials_summary?: MaterialsSummary[];
  photos_count: number;
  weather_notes?: string;
  additional_notes?: string;
  site?: Site;
  generated_by_user?: User;
  created_at: string;
  updated_at: string;
}

export interface AttendanceSummary {
  total_workers: number;
  total_hours: number;
  workers: {
    name: string;
    check_in?: string;
    check_out?: string;
    hours?: number;
  }[];
}

export interface MaterialsSummary {
  type: string;
  items: {
    material: string;
    quantity: number;
    unit: string;
  }[];
}

export interface WorkerAttendanceStatus {
  user: User;
  attendance?: Attendance;
  status: 'checked_in' | 'checked_out' | 'not_checked_in';
}

export interface TodayAttendanceResponse {
  date: string;
  workers: WorkerAttendanceStatus[];
  summary: {
    total_workers: number;
    checked_in: number;
    checked_out: number;
    not_checked_in: number;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}
