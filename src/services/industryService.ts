import { supabase } from './supabase';
import type { Industry, ApiResponse, PaginatedResponse } from '../types';

/**
 * Industry Service
 * 
 * Handles all industry-related database operations.
 * Used primarily for populating dropdown selects.
 */
class IndustryService {
  private readonly tableName = 'industries';

  /**
   * Fetches all industries for dropdown population
   */
  async getAll(): Promise<PaginatedResponse<Industry>> {
    const { data, error, count } = await supabase
      .from(this.tableName)
      .select('*', { count: 'exact' })
      .order('label', { ascending: true });

    return {
      data: data ?? [],
      count: count ?? 0,
      error: error?.message ?? null,
    };
  }

  /**
   * Fetches a single industry by ID
   */
  async getById(id: string): Promise<ApiResponse<Industry>> {
    const { data, error } = await supabase
      .from(this.tableName)
      .select('*')
      .eq('id', id)
      .single();

    return {
      data,
      error: error?.message ?? null,
    };
  }
}

export const industryService = new IndustryService();
