/**
 * Type definitions for Swizz Admin Tools
 */

// ============================================================================
// Database Entity Types
// ============================================================================

export interface Industry {
  id: string;
  label: string;
}

export interface WebTemplate {
  id: string;
  created_at: string;
  name: string;
  industry: string; // References industry.id
  is_free: boolean;
  image: string | null; // Storage path in Template-Images bucket
  css_files: string[]; // Array of paths in Template-Assets bucket
  js_files: string[]; // Array of paths in Template-Assets bucket
  // Note: images, fonts, videos are uploaded to storage but NOT tracked in DB
}

export interface WebTemplateWithIndustry extends Omit<WebTemplate, 'industry'> {
  industry: Industry | null;
}

export interface WebTemplatePage {
  id: string;
  created_at: string;
  html_content: string;
  styles: string;
  web_template_id: string;
  page_name: string;
}

// ============================================================================
// Form/Input Types
// ============================================================================

export interface CreateWebTemplateInput {
  name: string;
  industry: string;
  is_free: boolean;
  image?: string | null;
  css_files?: string[];
  js_files?: string[];
}

export interface UpdateWebTemplateInput extends Partial<CreateWebTemplateInput> {}

export interface CreateWebTemplatePageInput {
  html_content: string;
  styles: string;
  web_template_id: string;
  page_name: string;
}

export interface UpdateWebTemplatePageInput extends Partial<Omit<CreateWebTemplatePageInput, 'web_template_id'>> {}

// ============================================================================
// API Response Types
// ============================================================================

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  error: string | null;
}
