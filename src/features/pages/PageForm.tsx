import React, { useState } from 'react';
import { Button, Input, CodeEditor } from '../../components/ui';
import type { CreateWebTemplatePageInput } from '../../types';
import './PageForm.css';

type PageFormInput = Omit<CreateWebTemplatePageInput, 'web_template_id'>;

interface PageFormProps {
  initialData?: PageFormInput;
  onSubmit: (data: PageFormInput) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

/**
 * Page Form Component
 * 
 * Form for creating and editing template pages with HTML/CSS editors.
 */
export const PageForm: React.FC<PageFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) => {
  const [pageName, setPageName] = useState(initialData?.page_name || '');
  const [htmlContent, setHtmlContent] = useState(initialData?.html_content || '');
  const [styles, setStyles] = useState(initialData?.styles || '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!pageName.trim()) {
      newErrors.page_name = 'Page name is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;
    
    onSubmit({
      page_name: pageName.trim(),
      html_content: htmlContent,
      styles: styles,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="page-form">
      <div className="page-form__header">
        <Input
          label="Page Name"
          value={pageName}
          onChange={(e) => setPageName(e.target.value)}
          placeholder="e.g., home, about, contact"
          error={errors.page_name}
        />
      </div>
      
      <div className="page-form__editors">
        <CodeEditor
          label="HTML Content"
          language="html"
          value={htmlContent}
          onChange={setHtmlContent}
          placeholder="<div class='container'>...</div>"
          rows={12}
        />
        
        <CodeEditor
          label="CSS Styles"
          language="css"
          value={styles}
          onChange={setStyles}
          placeholder=".container { ... }"
          rows={12}
        />
      </div>
      
      <div className="page-form__actions">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          isLoading={isSubmitting}
        >
          {initialData ? 'Save Changes' : 'Create Page'}
        </Button>
      </div>
    </form>
  );
};
