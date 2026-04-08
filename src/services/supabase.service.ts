import { supabase } from '../config/supabase.js';
import { Advisor, Student, Interaction } from '../types/index.js';
import logger from '../config/logger.js';
import { SYSTEM_CONFIG } from '../config/constants.js';

export class SupabaseService {
  static async getAllAdvisors(): Promise<Advisor[]> {
    const { data, error } = await supabase
      .from('advisors')
      .select('*');
    
    if (error) {
      logger.error('Failed to fetch advisors', { error });
      throw error;
    }
    return data || [];
  }

  static async getAdvisorBriefingData(advisorId: string): Promise<Student[]> {
    const { data, error } = await supabase
      .from('students')
      .select('*, student_briefings(detailed_case_briefing)')
      .eq('advisor_id', advisorId)
      .eq('status', 'active')
      .order('priority', { ascending: false })
      .limit(SYSTEM_CONFIG.MAX_STUDENTS_PER_BRIEFING);

    if (error) {
      logger.error('Failed to fetch advisor briefing data', { advisorId, error });
      throw error;
    }
    return data || [];
  }

  static async logInteraction(interaction: Interaction): Promise<void> {
    const { error } = await supabase
      .from('interactions')
      .insert([
        { 
          ...interaction, 
          created_at: new Date().toISOString() 
        }
      ]);
    
    if (error) {
      logger.error('Failed to log interaction', { interaction, error });
      throw error;
    }
  }

  static async logAdvisorAction(advisorId: string, studentId: string, type: string, content: string): Promise<void> {
    return this.logInteraction({
      advisor_id: advisorId,
      student_id: studentId,
      type,
      content
    });
  }

  static async resolveStudent(studentId: string): Promise<void> {
    const { error } = await supabase
      .from('students')
      .update({ status: 'resolved' })
      .eq('id', studentId);
    
    if (error) {
      logger.error('Failed to resolve student', { studentId, error });
      throw error;
    }
  }

  static async getAdvisorByEmail(email: string): Promise<Advisor | null> {
    const { data, error } = await supabase
      .from('advisors')
      .select('*')
      .eq('email', email)
      .maybeSingle();
    
    if (error) {
      logger.error('Failed to fetch advisor by email', { email, error });
      throw error;
    }
    return data;
  }
}
