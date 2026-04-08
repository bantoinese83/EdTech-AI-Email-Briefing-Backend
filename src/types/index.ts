/**
 * Database Domain Types
 */
export interface Advisor {
  id: string;
  full_name: string;
  email: string;
  created_at?: string;
}

export interface Student {
  id: string;
  advisor_id: string;
  full_name: string;
  status: 'active' | 'resolved';
  priority: number;
  created_at?: string;
  student_briefings?: {
    detailed_case_briefing: string;
  }[];
}

export interface Interaction {
  id?: string;
  advisor_id: string;
  student_id: string;
  type: string;
  content: string;
  created_at?: string;
}

/**
 * Service Domain Types
 */
export interface InboundEmailPayload {
  from: string;
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export interface AIInterpretation {
  intent: 'GET_DETAILS' | 'LOG_CALL' | 'MARK_RESOLVED' | 'REQUEST_REFERRALS' | 'OTHER';
  student?: string;
}

/**
 * UI/Config Types
 */
export interface CampusReferral {
  name: string;
  building: string;
  phone: string;
}

export interface SystemHealthStats {
  status: 'healthy' | 'degraded';
  timestamp: string;
  uptime: string;
  version: string;
  database: 'connected' | 'unhealthy' | 'error';
}
