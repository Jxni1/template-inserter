import { supabase } from './supabase';
import type {
  WebTemplatePage,
  CreateWebTemplatePageInput,
  UpdateWebTemplatePageInput,
  ApiResponse,
  PaginatedResponse,
} from '../types';

/**
 * Page Service
 * 
 * Handles all web_templates_pages CRUD operations.
 * Follows Single Responsibility Principle.
 */
class PageService {
  private readonly tableName = 'web_templates_pages';

  /**
   * Fetches all pages for a specific template
   */
  async getByTemplateId(templateId: string): Promise<PaginatedResponse<WebTemplatePage>> {
    const { data, error, count } = await supabase
      .from(this.tableName)
      .select('*', { count: 'exact' })
      .eq('web_template_id', templateId)
      .order('page_name', { ascending: true });

    return {
      data: data ?? [],
      count: count ?? 0,
      error: error?.message ?? null,
    };
  }

  /**
   * Fetches a single page by ID
   */
  async getById(id: string): Promise<ApiResponse<WebTemplatePage>> {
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

  /**
   * Creates a new template page
   */
  async create(input: CreateWebTemplatePageInput): Promise<ApiResponse<WebTemplatePage>> {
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
   * Updates an existing page
   */
  async update(id: string, input: UpdateWebTemplatePageInput): Promise<ApiResponse<WebTemplatePage>> {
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
   * Deletes a page by ID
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

export const pageService = new PageService();
