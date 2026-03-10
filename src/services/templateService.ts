import { supabase } from './supabase';
import type {
  WebTemplate,
  WebTemplateWithIndustry,
  CreateWebTemplateInput,
  UpdateWebTemplateInput,
  ApiResponse,
  PaginatedResponse,
} from '../types';

/**
 * Template Service
 * 
 * Handles all web_templates CRUD operations.
 * Follows Single Responsibility Principle.
 */
class TemplateService {
  private readonly tableName = 'web_templates';

  /**
   * Fetches all templates with their industry data
   */
  async getAll(): Promise<PaginatedResponse<WebTemplateWithIndustry>> {
    const { data, error, count } = await supabase
      .from(this.tableName)
      .select(`
        *,
        industry:industry(id, label)
      `, { count: 'exact' })
      .order('created_at', { ascending: false });

    return {
      data: data ?? [],
      count: count ?? 0,
      error: error?.message ?? null,
    };
  }

  /**
   * Fetches a single template by ID with industry data
   */
  async getById(id: string): Promise<ApiResponse<WebTemplateWithIndustry>> {
    const { data, error } = await supabase
      .from(this.tableName)
      .select(`
        *,
        industry:industry(id, label)
      `)
      .eq('id', id)
      .single();

    return {
      data,
      error: error?.message ?? null,
    };
  }

  /**
   * Creates a new template
   */
  async create(input: CreateWebTemplateInput): Promise<ApiResponse<WebTemplate>> {
    const { data, error } = await supabase
      .from(this.tableName)
      .insert(input)
      .select()
      .single();

    return {
      data,
      error: error?.message ?? null,
    };
  }

  /**
   * Updates an existing template
   */
  async update(id: string, input: UpdateWebTemplateInput): Promise<ApiResponse<WebTemplate>> {
    const { data, error } = await supabase
      .from(this.tableName)
      .update(input)
      .eq('id', id)
      .select()
      .single();

    return {
      data,
      error: error?.message ?? null,
    };
  }

  /**
   * Deletes a template by ID
   * Note: This will cascade delete related pages if configured in Supabase
   */
  async delete(id: string): Promise<ApiResponse<null>> {
    const { error } = await supabase
      .from(this.tableName)
      .delete()
      .eq('id', id);

    return {
      data: null,
      error: error?.message ?? null,
    };
  }
}

export const templateService = new TemplateService();
