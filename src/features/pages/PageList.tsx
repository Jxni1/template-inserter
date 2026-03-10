import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Header } from '../../components/layout';
import { Button, Table, Modal } from '../../components/ui';
import { pageService } from '../../services/pageService';
import { templateService } from '../../services/templateService';
import { PageForm } from './PageForm';
import type { WebTemplatePage, WebTemplateWithIndustry, CreateWebTemplatePageInput } from '../../types';
import './PageList.css';

type PageFormInput = Omit<CreateWebTemplatePageInput, 'web_template_id'>;

/**
 * Page List Component
 * 
 * Displays all pages for a specific template with CRUD operations.
 */
export const PageList: React.FC = () => {
  const { templateId } = useParams<{ templateId: string }>();
  const navigate = useNavigate();
  
  const [template, setTemplate] = useState<WebTemplateWithIndustry | null>(null);
  const [pages, setPages] = useState<WebTemplatePage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [selectedPage, setSelectedPage] = useState<WebTemplatePage | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (templateId) {
      loadTemplate();
      loadPages();
    }
  }, [templateId]);

  const loadTemplate = async () => {
    if (!templateId) return;
    const response = await templateService.getById(templateId);
    if (!response.error && response.data) {
      setTemplate(response.data);
    }
  };

  const loadPages = async () => {
    if (!templateId) return;
    setIsLoading(true);
    setError(null);
    const response = await pageService.getByTemplateId(templateId);
    if (response.error) {
      setError(response.error);
    } else {
      setPages(response.data);
    }
    setIsLoading(false);
  };

  const handleCreate = async (data: PageFormInput) => {
    if (!templateId) return;
    
    setIsSubmitting(true);
    const response = await pageService.create({
      ...data,
      web_template_id: templateId,
    });
    setIsSubmitting(false);
    
    if (response.error) {
      setError(response.error);
      return;
    }
    
    setIsCreateModalOpen(false);
    loadPages();
  };

  const handleEdit = async (data: PageFormInput) => {
    if (!selectedPage) return;
    
    setIsSubmitting(true);
    const response = await pageService.update(selectedPage.id, data);
    setIsSubmitting(false);
    
    if (response.error) {
      setError(response.error);
      return;
    }
    
    setIsEditModalOpen(false);
    setSelectedPage(null);
    loadPages();
  };

  const handleDelete = async () => {
    if (!selectedPage) return;
    
    setIsSubmitting(true);
    const response = await pageService.delete(selectedPage.id);
    setIsSubmitting(false);
    
    if (response.error) {
      setError(response.error);
      return;
    }
    
    setIsDeleteModalOpen(false);
    setSelectedPage(null);
    loadPages();
  };

  const openEditModal = (page: WebTemplatePage) => {
    setSelectedPage(page);
    setIsEditModalOpen(true);
  };

  const openDeleteModal = (page: WebTemplatePage) => {
    setSelectedPage(page);
    setIsDeleteModalOpen(true);
  };

  const openPreviewModal = (page: WebTemplatePage) => {
    setSelectedPage(page);
    setIsPreviewModalOpen(true);
  };

  const columns = [
    {
      key: 'page_name',
      header: 'Page Name',
      render: (item: WebTemplatePage) => (
        <span className="page-name">{item.page_name}</span>
      ),
    },
    {
      key: 'html_content',
      header: 'HTML',
      width: '100px',
      render: (item: WebTemplatePage) => (
        <span className="content-preview">
          {item.html_content ? `${item.html_content.length} chars` : 'Empty'}
        </span>
      ),
    },
    {
      key: 'styles',
      header: 'CSS',
      width: '100px',
      render: (item: WebTemplatePage) => (
        <span className="content-preview">
          {item.styles ? `${item.styles.length} chars` : 'Empty'}
        </span>
      ),
    },
    {
      key: 'created_at',
      header: 'Created',
      width: '140px',
      render: (item: WebTemplatePage) => (
        <span className="text-muted">
          {new Date(item.created_at).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '220px',
      render: (item: WebTemplatePage) => (
        <div className="table-actions">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => openPreviewModal(item)}
          >
            Preview
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => openEditModal(item)}
          >
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => openDeleteModal(item)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <Header
        title={template ? `${template.name} - Pages` : 'Template Pages'}
        subtitle={`${pages.length} pages`}
        actions={
          <div className="header-actions">
            <Button variant="secondary" onClick={() => navigate('/templates')}>
              ← Back
            </Button>
            <Button onClick={() => setIsCreateModalOpen(true)}>
              + Add Page
            </Button>
          </div>
        }
      />
      
      <div className="page-content">
        {error && (
          <div className="error-banner mb-4">
            <span>Error: {error}</span>
            <Button variant="ghost" size="sm" onClick={() => setError(null)}>
              Dismiss
            </Button>
          </div>
        )}
        
        <Table
          columns={columns}
          data={pages}
          keyExtractor={(item) => item.id}
          isLoading={isLoading}
          emptyMessage="No pages found. Create your first page!"
        />
      </div>

      {/* Create Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Page"
        size="xl"
      >
        <PageForm
          onSubmit={handleCreate}
          onCancel={() => setIsCreateModalOpen(false)}
          isSubmitting={isSubmitting}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Page"
        size="xl"
      >
        {selectedPage && (
          <PageForm
            initialData={{
              page_name: selectedPage.page_name,
              html_content: selectedPage.html_content,
              styles: selectedPage.styles,
            }}
            onSubmit={handleEdit}
            onCancel={() => setIsEditModalOpen(false)}
            isSubmitting={isSubmitting}
          />
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Page"
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsDeleteModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDelete}
              isLoading={isSubmitting}
            >
              Delete
            </Button>
          </>
        }
      >
        <p>
          Are you sure you want to delete <strong>{selectedPage?.page_name}</strong>?
          This action cannot be undone.
        </p>
      </Modal>

      {/* Preview Modal */}
      <Modal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        title={`Preview: ${selectedPage?.page_name}`}
        size="xl"
      >
        {selectedPage && (
          <div className="page-preview">
            <iframe
              title="Page Preview"
              srcDoc={`
                <!DOCTYPE html>
                <html>
                  <head>
                    <style>${selectedPage.styles || ''}</style>
                  </head>
                  <body>${selectedPage.html_content || ''}</body>
                </html>
              `}
              className="page-preview__iframe"
            />
          </div>
        )}
      </Modal>
    </>
  );
};
