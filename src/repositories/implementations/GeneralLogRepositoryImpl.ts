import { supabase } from '@/lib/supabase';
import { GeneralLogRepository } from '../interfaces/GeneralLogRepository';
import { GeneralLog } from '@/lib/types/dataModels';

/**
 * Implementation of GeneralLogRepository
 * Handles all database operations related to general audit logging
 */
export class GeneralLogRepositoryImpl implements GeneralLogRepository {
  /**
   * Create a new log entry
   */
  async createLog(functionTopic: string, message: string, createdBy?: string): Promise<GeneralLog> {
    try {
      const { data, error } = await supabase
        .from('general_log')
        .insert({
          function_topic: functionTopic,
          message,
          created_by: createdBy || null,
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) {
        console.error('[GeneralLogRepository] Error creating log:', error);
        throw error;
      }

      return data as GeneralLog;
    } catch (error) {
      console.error('[GeneralLogRepository] Error creating log:', error);
      throw error;
    }
  }

  /**
   * Get logs by function topic
   */
  async getLogsByFunctionTopic(functionTopic: string, limit: number = 100): Promise<GeneralLog[]> {
    try {
      const { data, error } = await supabase
        .from('general_log')
        .select('*')
        .eq('function_topic', functionTopic)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('[GeneralLogRepository] Error retrieving logs by function topic:', error);
        return [];
      }

      return data as GeneralLog[];
    } catch (error) {
      console.error('[GeneralLogRepository] Error retrieving logs by function topic:', error);
      return [];
    }
  }

  /**
   * Get logs by user who created them
   */
  async getLogsByCreatedBy(userId: string, limit: number = 100): Promise<GeneralLog[]> {
    try {
      const { data, error } = await supabase
        .from('general_log')
        .select('*')
        .eq('created_by', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('[GeneralLogRepository] Error retrieving logs by created by:', error);
        return [];
      }

      return data as GeneralLog[];
    } catch (error) {
      console.error('[GeneralLogRepository] Error retrieving logs by created by:', error);
      return [];
    }
  }

  /**
   * Get recent logs (all topics)
   */
  async getRecentLogs(limit: number = 100): Promise<GeneralLog[]> {
    try {
      const { data, error } = await supabase
        .from('general_log')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('[GeneralLogRepository] Error retrieving recent logs:', error);
        return [];
      }

      return data as GeneralLog[];
    } catch (error) {
      console.error('[GeneralLogRepository] Error retrieving recent logs:', error);
      return [];
    }
  }
}

// Singleton export
export const generalLogRepository = new GeneralLogRepositoryImpl();

