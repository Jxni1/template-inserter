import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../../components/layout';
import { Button, Table, Modal } from '../../components/ui';
import { templateService } from '../../services/templateService';
import { storageService } from '../../services/storageService';
import { assetsService } from '../../services/assetsService';
import { TemplateForm, type TemplateFormData } from './TemplateForm';
import type { WebTemplateWithIndustry, CreateWebTemplateInput } from '../../types';
import './TemplateList.css';

/**
 * Template List Page
 */
export const TemplateList: React.FC = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<WebTemplateWithIndustry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<WebTemplateWithIndustry | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => { loadTemplates(); }, []);

  const loadTemplates = async () => {
    setIsLoading(true);
    setError(null);
    const response = await templateService.getAll();
    if (response.error) {
      setError(response.error);
    } else {
      setTemplates(response.data);
    }
    setIsLoading(false);
  };

  const handleCreate = async (data: TemplateFormData) => {
    setIsSubmitting(true);
    
    const {
      imageFile, imageRemoved, newCssFiles, newJsFiles, newImageFiles, newFontFiles, newVideoFiles,
      removedCssPaths, removedJsPaths, ...templateData
    } = data;
    
    // Create template first
    const response = await templateService.create(templateData);
    if (response.error || !response.data) {
      setError(response.error || 'Failed to create template');
      setIsSubmitting(false);
      return;
    }
    
    const templateId = response.data.id;
    const updates: Partial<CreateWebTemplateInput> = {};
    
    // Upload thumbnail
    if (imageFile) {
      const res = await storageService.uploadTemplateImage(templateId, imageFile);
      if (!res.error && res.data) updates.image = res.data;
    }
    
    // Upload CSS (tracked in DB)
    if (newCssFiles?.length) {
      const res = await assetsService.uploadCssFiles(templateId, newCssFiles);
      if (!res.error && res.data) updates.css_files = res.data;
    }
    
    // Upload JS (tracked in DB)
    if (newJsFiles?.length) {
      const res = await assetsService.uploadJsFiles(templateId, newJsFiles);
      if (!res.error && res.data) updates.js_files = res.data;
    }
    
    // Upload media assets (NOT tracked in DB)
    if (newImageFiles?.length) await assetsService.uploadImageFiles(templateId, newImageFiles);
    if (newFontFiles?.length) await assetsService.uploadFontFiles(templateId, newFontFiles);
    if (newVideoFiles?.length) await assetsService.uploadVideoFiles(templateId, newVideoFiles);
    
    // Update DB with tracked paths
    if (Object.keys(updates).length > 0) {
      await templateService.update(templateId, updates);
    }
    
    setIsSubmitting(false);
    setIsCreateModalOpen(false);
    loadTemplates();
  };

  const handleEdit = async (data: TemplateFormData) => {
    if (!selectedTemplate) return;
    
    setIsSubmitting(true);
    
    const {
      imageFile, imageRemoved, newCssFiles, newJsFiles, newImageFiles, newFontFiles, newVideoFiles,
      removedCssPaths, removedJsPaths, ...templateData
    } = data;
    
    // Handle thumbnail removal
    if (imageRemoved && selectedTemplate.image) {
      await storageService.deleteFile(selectedTemplate.image);
      templateData.image = null;
    }
    
    // Handle thumbnail change
    if (imageFile) {
      const res = await storageService.uploadTemplateImage(selectedTemplate.id, imageFile);
      if (!res.error && res.data) templateData.image = res.data;
    }
    
    // Handle CSS (tracked)
    if (removedCssPaths?.length) {
      await assetsService.deleteFiles(removedCssPaths);
      templateData.css_files = (selectedTemplate.css_files || []).filter(
        (p: string) => !removedCssPaths.includes(p)
      );
    }
    if (newCssFiles?.length) {
      const res = await assetsService.uploadCssFiles(selectedTemplate.id, newCssFiles);
      if (!res.error && res.data) {
        templateData.css_files = [...(templateData.css_files || selectedTemplate.css_files || []), ...res.data];
      }
    }
    
    // Handle JS (tracked)
    if (removedJsPaths?.length) {
      await assetsService.deleteFiles(removedJsPaths);
      templateData.js_files = (selectedTemplate.js_files || []).filter(
        (p: string) => !removedJsPaths.includes(p)
      );
    }
    if (newJsFiles?.length) {
      const res = await assetsService.uploadJsFiles(selectedTemplate.id, newJsFiles);
      if (!res.error && res.data) {
        templateData.js_files = [...(templateData.js_files || selectedTemplate.js_files || []), ...res.data];
      }
    }
    
    // Upload media assets (NOT tracked)
    if (newImageFiles?.length) await assetsService.uploadImageFiles(selectedTemplate.id, newImageFiles);
    if (newFontFiles?.length) await assetsService.uploadFontFiles(selectedTemplate.id, newFontFiles);
    if (newVideoFiles?.length) await assetsService.uploadVideoFiles(selectedTemplate.id, newVideoFiles);
    
    const response = await templateService.update(selectedTemplate.id, templateData);
    setIsSubmitting(false);
    
    if (response.error) {
      setError(response.error);
      return;
    }
    
    setIsEditModalOpen(false);
    setSelectedTemplate(null);
    loadTemplates();
  };

  const handleDelete = async () => {
    if (!selectedTemplate) return;
    
    setIsSubmitting(true);
    await storageService.deleteTemplateImages(selectedTemplate.id);
    await assetsService.deleteTemplateAssets(selectedTemplate.id);
    
    const response = await templateService.delete(selectedTemplate.id);
    setIsSubmitting(false);
    
    if (response.error) {
      setError(response.error);
      return;
    }
    
    setIsDeleteModalOpen(false);
    setSelectedTemplate(null);
    loadTemplates();
  };

  const getImageUrl = (path: string | null) => path ? storageService.getPublicUrl(path) : null;

  const columns = [
    {
      key: 'image',
      header: 'Image',
      width: '80px',
      render: (item: WebTemplateWithIndustry) => (
        <div className="template-thumbnail">
          {item.image ? (
            <img src={getImageUrl(item.image) || ''} alt={item.name} className="template-thumbnail__img" />
          ) : (
            <div className="template-thumbnail__placeholder">📄</div>
          )}
        </div>
      ),
    },
    {
      key: 'name',
      header: 'Template Name',
      render: (item: WebTemplateWithIndustry) => <span>{item.name}</span>,
    },
    {
      key: 'industry',
      header: 'Industry',
      render: (item: WebTemplateWithIndustry) => (
        <span className="badge badge--info">{item.industry?.label || 'N/A'}</span>
      ),
    },
    {
      key: 'assets',
      header: 'Code Assets',
      width: '100px',
      render: (item: WebTemplateWithIndustry) => (
        <span className="template-assets__count">
          {(item.css_files?.length || 0) + (item.js_files?.length || 0)} files
        </span>
      ),
    },
    {
      key: 'is_free',
      header: 'Type',
      width: '100px',
      render: (item: WebTemplateWithIndustry) => (
        <span className={`badge ${item.is_free ? 'badge--success' : 'badge--warning'}`}>
          {item.is_free ? 'Free' : 'Premium'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '200px',
      render: (item: WebTemplateWithIndustry) => (
        <div className="table-actions">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/templates/${item.id}/pages`)}>Pages</Button>
          <Button variant="ghost" size="sm" onClick={() => { setSelectedTemplate(item); setIsEditModalOpen(true); }}>Edit</Button>
          <Button variant="ghost" size="sm" onClick={() => { setSelectedTemplate(item); setIsDeleteModalOpen(true); }}>Delete</Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <Header
        title="Web Templates"
        subtitle={`${templates.length} templates`}
        actions={<Button onClick={() => setIsCreateModalOpen(true)}>+ Add Template</Button>}
      />
      
      <div className="page-content">
        {error && (
          <div className="error-banner mb-4">
            <span>Error: {error}</span>
            <Button variant="ghost" size="sm" onClick={() => setError(null)}>Dismiss</Button>
          </div>
        )}
        
        <Table
          columns={columns}
          data={templates}
          keyExtractor={(item) => item.id}
          isLoading={isLoading}
          emptyMessage="No templates found. Create your first template!"
        />
      </div>

      <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Create New Template" size="lg">
        <TemplateForm onSubmit={handleCreate} onCancel={() => setIsCreateModalOpen(false)} isSubmitting={isSubmitting} />
      </Modal>

      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Template" size="lg">
        {selectedTemplate && (
          <TemplateForm
            initialData={{
              name: selectedTemplate.name,
              industry: selectedTemplate.industry?.id || '',
              is_free: selectedTemplate.is_free,
              image: selectedTemplate.image,
              css_files: selectedTemplate.css_files || [],
              js_files: selectedTemplate.js_files || [],
            }}
            initialImageUrl={getImageUrl(selectedTemplate.image)}
            onSubmit={handleEdit}
            onCancel={() => setIsEditModalOpen(false)}
            isSubmitting={isSubmitting}
          />
        )}
      </Modal>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Template"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsDeleteModalOpen(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete} isLoading={isSubmitting}>Delete</Button>
          </>
        }
      >
        <p>Delete <strong>{selectedTemplate?.name}</strong>? All pages and assets will be removed.</p>
      </Modal>
    </>
  );
};
